import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  instrument: { type: String, required: true },
  side: { type: String, enum: ['buy', 'sell'], required: true },
  type: { type: String, enum: ['market', 'limit'], required: true },
  amount: { type: Number, required: true },
  price: { type: Number },
  filled: { type: Number, default: 0 },
  status: { type: String, enum: ['open','partially_filled','filled','cancelled'], default: 'open' }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
