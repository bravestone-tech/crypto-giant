import React, { useEffect, useState } from 'react';
import io from 'socket.io-client';
import { getInstruments, myOrders, getTrades, placeOrder } from '../api';
import InstrumentCard from './InstrumentCard.jsx';
import OrderForm from './OrderForm.jsx';
import OrderBook from './OrderBook.jsx';

const socket = io('http://localhost:5000');

export default function Dashboard({ token, user, onLogout }) {
  const [instruments, setInstruments] = useState([]);
  const [prices, setPrices] = useState({});
  const [orders, setOrders] = useState([]);
  const [trades, setTrades] = useState([]);

  useEffect(() => {
    getInstruments().then(res => { setInstruments(res.data); res.data.forEach(i => setPrices(p=>({...p,[i.symbol]:i.price})); });
    socket.on('price', data => setPrices(p=>({...p,[data.symbol]:data.price})));
    socket.on('trade', (t)=> setTrades(prev=>[t, ...prev].slice(0,50)));
    socket.on('orderPlaced', (o)=> { });
    fetchMyOrders();
    fetchTrades();
    return () => socket.disconnect();
  }, []);

  const fetchMyOrders = async () => {
    const res = await myOrders(token);
    setOrders(res.data);
  };
  const fetchTrades = async () => {
    const res = await getTrades();
    setTrades(res.data);
  };

  const onPlace = async (order) => {
    try {
      await placeOrder(token, order);
      fetchMyOrders();
      alert('Order submitted (demo)');
    } catch (e) {
      alert('Error: ' + e.response?.data?.message || e.message);
    }
  };

  return (
    <div className="dashboard">
      <header>
        <h2>Crypto-Giant</h2>
        <div>
          <span>{user.name} — USD {user.wallet?.USD?.toFixed(2)}</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </header>

      <main>
        <section className="instruments">
          {instruments.map(inst => (
            <InstrumentCard key={inst.symbol} instrument={inst} price={prices[inst.symbol]} />
          ))}
        </section>

        <section className="trade-pane">
          <OrderForm instruments={instruments} onPlace={onPlace} />
          <OrderBook trades={trades} />
        </section>

        <section className="orders">
          <h3>My Orders</h3>
          <table>
            <thead><tr><th>Instrument</th><th>Side</th><th>Type</th><th>Amount</th><th>Price</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id}><td>{o.instrument}</td><td>{o.side}</td><td>{o.type}</td><td>{o.amount}</td><td>{o.price || '-'}</td><td>{o.status}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}
