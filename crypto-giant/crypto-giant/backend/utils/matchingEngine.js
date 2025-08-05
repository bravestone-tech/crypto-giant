import Instrument from '../models/Instrument.js';
import Order from '../models/Order.js';
import Trade from '../models/Trade.js';
import User from '../models/User.js';

const orderBooks = {};

const ensureBook = (instrument) => {
  if (!orderBooks[instrument]) {
    orderBooks[instrument] = { buy: [], sell: [] };
  }
};

const sortBook = (book) => {
  book.buy.sort((a,b) => b.price - a.price || a.createdAt - b.createdAt);
  book.sell.sort((a,b) => a.price - b.price || a.createdAt - b.createdAt);
};

export const placeOrder = async (orderData, io) => {
  const order = await Order.create(orderData);
  ensureBook(order.instrument);
  const instr = await Instrument.findOne({ symbol: order.instrument });
  let marketPrice = instr?.price || 0;
  if (order.type === 'market') {
    order.price = marketPrice;
  }

  if (order.type === 'market') {
    await matchMarketOrder(order, io);
  } else {
    const side = order.side;
    orderBooks[order.instrument][side].push(order);
    sortBook(orderBooks[order.instrument]);
    await matchOrders(order.instrument, io);
  }

  io.emit('orderPlaced', order);
  return order;
};

const matchMarketOrder = async (order, io) => {
  ensureBook(order.instrument);
  const book = orderBooks[order.instrument];
  const opposite = order.side === 'buy' ? 'sell' : 'buy';

  let remaining = order.amount;
  while (remaining > 0 && book[opposite].length > 0) {
    const best = book[opposite][0];
    const tradeAmount = Math.min(remaining, best.amount - best.filled);
    const tradePrice = best.price;

    const trade = await Trade.create({
      instrument: order.instrument,
      price: tradePrice,
      amount: tradeAmount,
      buyOrder: order.side === 'buy' ? order._id : best._id,
      sellOrder: order.side === 'sell' ? order._id : best._id
    });

    order.filled += tradeAmount;
    best.filled += tradeAmount;
    remaining -= tradeAmount;

    await settleTrade(order, best, tradeAmount, tradePrice);

    await order.save();
    await best.save();

    if (best.filled >= best.amount) {
      book[opposite].shift();
      best.status = 'filled';
      await best.save();
    } else {
      best.status = 'partially_filled';
      await best.save();
    }

    io.emit('trade', trade);
  }

  if (order.filled >= order.amount) {
    order.status = 'filled';
  } else if (order.filled > 0) {
    order.status = 'partially_filled';
  } else {
    order.status = 'open';
  }
  await order.save();
};

const matchOrders = async (instrument, io) => {
  ensureBook(instrument);
  const book = orderBooks[instrument];
  sortBook(book);
  let changed = true;
  while (changed) {
    changed = false;
    const bestBuy = book.buy[0];
    const bestSell = book.sell[0];
    if (!bestBuy || !bestSell) break;
    if (bestBuy.price >= bestSell.price) {
      changed = true;
      const tradePrice = (bestBuy.price + bestSell.price) / 2;
      const tradeAmount = Math.min(bestBuy.amount - bestBuy.filled, bestSell.amount - bestSell.filled);

      const trade = await Trade.create({
        instrument,
        price: tradePrice,
        amount: tradeAmount,
        buyOrder: bestBuy._id,
        sellOrder: bestSell._id
      });

      bestBuy.filled += tradeAmount;
      bestSell.filled += tradeAmount;

      await settleTrade(bestBuy, bestSell, tradeAmount, tradePrice);

      if (bestBuy.filled >= bestBuy.amount) {
        book.buy.shift();
        bestBuy.status = 'filled';
      } else {
        bestBuy.status = 'partially_filled';
      }
      if (bestSell.filled >= bestSell.amount) {
        book.sell.shift();
        bestSell.status = 'filled';
      } else {
        bestSell.status = 'partially_filled';
      }

      await bestBuy.save();
      await bestSell.save();
      io.emit('trade', trade);
    }
  }
};

const settleTrade = async (orderA, orderB, amount, price) => {
  const buyOrder = orderA.side === 'buy' ? orderA : orderB;
  const sellOrder = orderA.side === 'sell' ? orderA : orderB;

  const buyUser = await User.findById(buyOrder.user);
  const sellUser = await User.findById(sellOrder.user);

  const cost = amount * price;

  buyUser.wallet.USD -= cost;
  if (buyOrder.instrument.startsWith('BTC')) buyUser.wallet.BTC += amount;
  if (buyOrder.instrument.startsWith('ETH')) buyUser.wallet.ETH += amount;
  await buyUser.save();

  sellUser.wallet.USD += cost;
  if (sellOrder.instrument.startsWith('BTC')) sellUser.wallet.BTC -= amount;
  if (sellOrder.instrument.startsWith('ETH')) sellUser.wallet.ETH -= amount;
  await sellUser.save();
};

export const startMarketSimulator = (io) => {
  setInterval(async () => {
    const instruments = await Instrument.find({});
    for (const inst of instruments) {
      const change = (Math.random() - 0.5) * inst.price * 0.002;
      inst.price = Math.max(0.1, inst.price + change);
      await inst.save();
      io.emit('price', { symbol: inst.symbol, price: inst.price });
    }
  }, 2000);
};
