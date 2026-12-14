const express = require("express");
const auth = require("../middleware/auth");
const Transaction = require("../models/Transaction");
const {
  notifyTransactionCreated,
  notifyTransactionUpdated,
  notifyTransactionDeleted,
} = require("../utils/notifications");

const router = express.Router();
router.use(auth);

router.get("/", async (req, res) => {
  try {
    const { type, category, search, from, to } = req.query;
    const filter = { user: req.user.id };

    if (type) filter.type = type;
    if (category) filter.category = category;
    if (search) filter.title = { $regex: search, $options: "i" };
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }

    const transactions = await Transaction.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch transactions", error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const transaction = await Transaction.create({ ...req.body, user: req.user.id });
    try { await notifyTransactionCreated(req.user.id, transaction); } catch (e) { console.error("Notification failed:", e.message); }
    res.status(201).json(transaction);
  } catch (error) {
    res.status(400).json({ message: "Could not add transaction", error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const previous = await Transaction.findOne({ _id: req.params.id, user: req.user.id });
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!transaction) return res.status(404).json({ message: "Transaction not found" });
    try { await notifyTransactionUpdated(req.user.id, transaction, previous); } catch (e) { console.error("Notification failed:", e.message); }
    res.json(transaction);
  } catch (error) {
    res.status(400).json({ message: "Could not update transaction", error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!transaction) return res.status(404).json({ message: "Transaction not found" });
    try { await notifyTransactionDeleted(req.user.id, transaction); } catch (e) { console.error("Notification failed:", e.message); }
    res.json({ message: "Transaction deleted" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete transaction", error: error.message });
  }
});

module.exports = router;
