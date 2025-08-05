import mongoose from 'mongoose';

const tradeSchema = new mongoose.Schema({
  instrument: String,
  price: Number,
  amount: Number,
  buyOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  sellOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.model('Trade', tradeSchema);
