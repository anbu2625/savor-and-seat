import express from 'express';
import Reservation from '../models/Reservation.js';
import authMiddleware, { managerOnly } from '../middlewares/auth.js';

const router = express.Router();
router.use(authMiddleware, managerOnly);
router.get('/reservations', async (_req, res) => {
  const reservations = await Reservation.find().sort({ date: 1, time: 1 }).populate('userId', 'name email');
  res.json(reservations);
});
export default router;
