import express from 'express';
import { createOrder, myOrders, trades } from '../controllers/orderController.js';
const router = express.Router();
router.post('/', createOrder);
router.get('/my', myOrders);
router.get('/trades', trades);
export default router;
