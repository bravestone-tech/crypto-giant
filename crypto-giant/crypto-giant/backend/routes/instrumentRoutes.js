import express from 'express';
import { list, add } from '../controllers/instrumentController.js';
const router = express.Router();
router.get('/', list);
router.post('/', add);
export default router;
