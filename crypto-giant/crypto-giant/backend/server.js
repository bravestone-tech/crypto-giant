import express from 'express';
import http from 'http';
import { Server as IOServer } from 'socket.io';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import instrumentRoutes from './routes/instrumentRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import Instrument from './models/Instrument.js';
import { startMarketSimulator } from './utils/matchingEngine.js';

dotenv.config();
const app = express();
const server = http.createServer(app);
const io = new IOServer(server, {
  cors: { origin: '*' }
});

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/instruments', instrumentRoutes);
app.use('/api/orders', orderRoutes);

// socket events
io.on('connection', (socket) => {
  console.log('client connected', socket.id);
  Instrument.find({}).then(instruments => {
    socket.emit('instruments', instruments);
  });
});

app.set('io', io);

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI, { })
  .then(() => {
    console.log('Mongo connected');
    const ensure = async () => {
      const count = await Instrument.countDocuments();
      if (count === 0) {
        await Instrument.create([
          { symbol: 'BTCUSD', name: 'Bitcoin', price: 50000 },
          { symbol: 'ETHUSD', name: 'Ethereum', price: 3500 }
        ]);
        console.log('Seeded instruments');
      }
    };
    ensure();
    startMarketSimulator(io);
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('Mongo connect error', err);
    process.exit(1);
  });
