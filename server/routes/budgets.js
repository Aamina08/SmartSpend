const express = require("express");
const auth = require("../middleware/auth");
const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");
const { checkBudgetThresholds, checkMonthlyBudgetExceeded } = require("../utils/notifications");

const router = express.Router();
router.use(auth);

router.get("/", async (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const [year, monthNumber] = month.split("-").map(Number);
    const start = new Date(year, monthNumber - 1, 1);
    const end = new Date(year, monthNumber, 1);

    const budgets = await Budget.find({ user: req.user.id, month });
    const expenses = await Transaction.find({
      user: req.user.id,
      type: "expense",
      date: { $gte: start, $lt: end }
    });

    const result = budgets.map((budget) => {
      const spent = expenses
        .filter((item) => item.category === budget.category)
        .reduce((sum, item) => sum + item.amount, 0);
      return { ...budget.toObject(), spent, remaining: budget.limit - spent };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch budgets", error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const month = req.body.month || new Date().toISOString().slice(0, 7);
    const budget = await Budget.findOneAndUpdate(
      { user: req.user.id, month, category: req.body.category },
      { limit: req.body.limit },
      { upsert: true, new: true, runValidators: true }
    );
    try {
      await checkBudgetThresholds(req.user.id, month, budget.category);
      await checkMonthlyBudgetExceeded(req.user.id, month);
    } catch (notifyError) {
      console.error("Notification failed:", notifyError.message);
    }
    res.status(201).json(budget);
  } catch (error) {
    res.status(400).json({ message: "Could not save budget", error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!budget) return res.status(404).json({ message: "Budget not found" });
    res.json({ message: "Budget deleted" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete budget", error: error.message });
  }
});

module.exports = router;
