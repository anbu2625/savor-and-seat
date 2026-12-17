import express from "express";
import Payment from "../models/Payment.js";
import authMiddleware from "../middlewares/auth.js";

const router = express.Router();

// Get all payments (manager only)
router.get("/", authMiddleware, async (req, res) => {
  if (req.user.role !== "manager") return res.status(403).json({ error: "Forbidden" });
  const payments = await Payment.find().populate("reservation");
  res.json(payments);
});

// Add payment for reservation
router.post("/", authMiddleware, async (req, res) => {
  const { reservation, amount, method } = req.body;
  const payment = await Payment.create({ reservation, amount, method });
  res.json({ message: "Payment added", payment });
});

export default router;
