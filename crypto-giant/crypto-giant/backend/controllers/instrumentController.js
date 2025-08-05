import Instrument from '../models/Instrument.js';

export const list = async (req, res) => {
  const instruments = await Instrument.find({});
  res.json(instruments);
};

export const add = async (req, res) => {
  if (req.body.secret !== process.env.ADMIN_SECRET) return res.status(401).send('unauthorized');
  const inst = await Instrument.create(req.body);
  res.json(inst);
};
