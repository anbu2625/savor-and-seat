import express from "express";
import Table from "../models/Table.js";
import authMiddleware from "../middlewares/auth.js";

const router = express.Router();

// Get all tables
router.get("/", authMiddleware, async (req, res) => {
  const tables = await Table.find();
  res.json(tables);
});

// Add a table (manager only)
router.post("/", authMiddleware, async (req, res) => {
  if (req.user.role !== "manager") return res.status(403).json({ error: "Forbidden" });
  const table = await Table.create(req.body);
  res.json({ message: "Table added", table });
});

export default router;
