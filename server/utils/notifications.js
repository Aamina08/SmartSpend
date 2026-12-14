const Notification = require("../models/Notification");
const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function monthRange(monthStr) {
  const [year, monthNumber] = monthStr.split("-").map(Number);
  return {
    start: new Date(year, monthNumber - 1, 1),
    end: new Date(year, monthNumber, 1),
  };
}

function transactionMonth(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function createNotification(userId, type, title, message, metadata) {
  const notification = new Notification({
    user: userId,
    type,
    title,
    message,
    read: false,
    metadata,
  });
  return notification.save();
}

async function notifyTransactionCreated(userId, transaction) {
  const month = transactionMonth(transaction.date);
  await createNotification(
    userId,
    "transaction_created",
    "Transaction added",
    `${transaction.title} — ${formatCurrency(transaction.amount)} (${transaction.category})`,
    {
      transactionId: transaction._id,
      category: transaction.category,
      month,
    }
  );
  if (transaction.type === "expense") {
    await checkBudgetThresholds(userId, month, transaction.category);
    await checkMonthlyBudgetExceeded(userId, month);
  }
}

async function notifyTransactionUpdated(userId, transaction, previous) {
  const month = transactionMonth(transaction.date);
  await createNotification(
    userId,
    "transaction_updated",
    "Transaction updated",
    `${transaction.title} — ${formatCurrency(transaction.amount)} (${transaction.category})`,
    {
      transactionId: transaction._id,
      category: transaction.category,
      month,
    }
  );

  const affected = new Map();
  if (previous) {
    affected.set(`${transactionMonth(previous.date)}:${previous.category}`, {
      month: transactionMonth(previous.date),
      category: previous.category,
    });
  }
  affected.set(`${month}:${transaction.category}`, { month, category: transaction.category });

  for (const item of affected.values()) {
    await checkBudgetThresholds(userId, item.month, item.category);
  }
  await checkMonthlyBudgetExceeded(userId, month);
  if (previous && transactionMonth(previous.date) !== month) {
    await checkMonthlyBudgetExceeded(userId, transactionMonth(previous.date));
  }
}

async function notifyTransactionDeleted(userId, transaction) {
  const month = transactionMonth(transaction.date);
  await createNotification(
    userId,
    "transaction_deleted",
    "Transaction deleted",
    `${transaction.title} — ${formatCurrency(transaction.amount)} (${transaction.category})`,
    {
      transactionId: transaction._id,
      category: transaction.category,
      month,
    }
  );
  if (transaction.type === "expense") {
    await checkBudgetThresholds(userId, month, transaction.category);
    await checkMonthlyBudgetExceeded(userId, month);
  }
}

async function checkBudgetThresholds(userId, monthStr, category) {
  const budget = await Budget.findOne({ user: userId, month: monthStr, category });
  if (!budget || !budget.limit || budget.limit <= 0) return;

  const { start, end } = monthRange(monthStr);
  const expenses = await Transaction.find({
    user: userId,
    type: "expense",
    category,
    date: { $gte: start, $lt: end },
  });
  const spent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const percent = Math.round((spent / budget.limit) * 100);

  if (spent >= budget.limit) {
    const existing = await Notification.findOne({
      user: userId,
      type: "budget_exceeded",
      "metadata.budgetId": budget._id,
      "metadata.month": monthStr,
    });
    if (!existing) {
      await createNotification(
        userId,
        "budget_exceeded",
        `${category} budget exceeded`,
        `You spent ${formatCurrency(spent)} of ${formatCurrency(budget.limit)} (${percent}%) in ${category} for ${monthStr}.`,
        { budgetId: budget._id, category, month: monthStr, percent }
      );
    }
  } else if (spent >= budget.limit * 0.8) {
    const existing = await Notification.findOne({
      user: userId,
      type: "budget_warning",
      "metadata.budgetId": budget._id,
      "metadata.month": monthStr,
    });
    if (!existing) {
      await createNotification(
        userId,
        "budget_warning",
        `${category} budget at ${percent}%`,
        `You have spent ${formatCurrency(spent)} of ${formatCurrency(budget.limit)} (${percent}%) in ${category} for ${monthStr}.`,
        { budgetId: budget._id, category, month: monthStr, percent }
      );
    }
  }
}

async function checkMonthlyBudgetExceeded(userId, monthStr) {
  const budgets = await Budget.find({ user: userId, month: monthStr });
  if (!budgets.length) return;

  const totalLimit = budgets.reduce((sum, budget) => sum + budget.limit, 0);
  if (totalLimit <= 0) return;

  const { start, end } = monthRange(monthStr);
  const expenses = await Transaction.find({
    user: userId,
    type: "expense",
    date: { $gte: start, $lt: end },
  });
  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);

  if (totalSpent <= totalLimit) return;

  const existing = await Notification.findOne({
    user: userId,
    type: "monthly_budget_exceeded",
    "metadata.month": monthStr,
  });
  if (existing) return;

  const percent = Math.round((totalSpent / totalLimit) * 100);
  await createNotification(
    userId,
    "monthly_budget_exceeded",
    "Monthly budget exceeded",
    `Monthly spending ${formatCurrency(totalSpent)} exceeded your total budget ${formatCurrency(totalLimit)} (${percent}%) for ${monthStr}.`,
    { month: monthStr, percent }
  );
}

module.exports = {
  createNotification,
  notifyTransactionCreated,
  notifyTransactionUpdated,
  notifyTransactionDeleted,
  checkBudgetThresholds,
  checkMonthlyBudgetExceeded,
};
