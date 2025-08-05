import mongoose from 'mongoose';

const instrumentSchema = new mongoose.Schema({
  symbol: { type: String, required: true, unique: true },
  name: String,
  price: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Instrument', instrumentSchema);
