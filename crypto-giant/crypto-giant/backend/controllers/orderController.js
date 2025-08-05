import Order from '../models/Order.js';
import { placeOrder } from '../utils/matchingEngine.js';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const authFromHeader = async (req) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) throw new Error('no token');
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  return decoded.id;
};

export const createOrder = async (req, res) => {
  try {
    const userId = await authFromHeader(req);
    const { instrument, side, type, amount, price } = req.body;
    const orderData = { user: userId, instrument, side, type, amount, price };
    const io = req.app.get('io');
    const order = await placeOrder(orderData, io);
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message || 'error' });
  }
};

export const myOrders = async (req, res) => {
  try {
    const userId = await authFromHeader(req);
    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 }).limit(50);
    res.json(orders);
  } catch (err) {
    res.status(400).send('err');
  }
};

export const trades = async (req, res) => {
  try {
    const t = await (await import('../models/Trade.js')).default;
    const trades = await t.find({}).sort({ timestamp: -1 }).limit(100);
    res.json(trades);
  } catch (err) {
    res.status(500).send('err');
  }
};
