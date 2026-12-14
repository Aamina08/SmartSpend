const express = require("express");
const auth = require("../middleware/auth");
const Transaction = require("../models/Transaction");

const router = express.Router();
router.use(auth);

router.get("/summary", async (req, res) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const all = await Transaction.find({ user: req.user.id });
    const month = await Transaction.find({
      user: req.user.id,
      date: { $gte: monthStart, $lt: monthEnd }
    });

    const sumByType = (items, type) =>
      items.filter((item) => item.type === type).reduce((sum, item) => sum + item.amount, 0);

    const income = sumByType(all, "income");
    const expenses = sumByType(all, "expense");

    const categoryMap = {};
    month
      .filter((item) => item.type === "expense")
      .forEach((item) => {
        categoryMap[item.category] = (categoryMap[item.category] || 0) + item.amount;
      });

    const categoryBreakdown = Object.entries(categoryMap)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount);

    const monthlyMap = {};
    all.forEach((item) => {
      const date = new Date(item.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      if (!monthlyMap[key]) monthlyMap[key] = { month: key, income: 0, expense: 0 };
      monthlyMap[key][item.type === "income" ? "income" : "expense"] += item.amount;
    });

    res.json({
      income,
      expenses,
      balance: income - expenses,
      monthlyIncome: sumByType(month, "income"),
      monthlyExpenses: sumByType(month, "expense"),
      categoryBreakdown,
      monthlyTrend: Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month)).slice(-6),
      recentTransactions: await Transaction.find({ user: req.user.id }).sort({ date: -1 }).limit(5)
    });
  } catch (error) {
    res.status(500).json({ message: "Could not build dashboard", error: error.message });
  }
});

module.exports = router;
