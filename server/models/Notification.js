const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: [
        "budget_warning",
        "budget_exceeded",
        "transaction_created",
        "transaction_updated",
        "transaction_deleted",
        "monthly_budget_exceeded",
      ],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    read: { type: Boolean, default: false },
    metadata: {
      budgetId: { type: mongoose.Schema.Types.ObjectId, ref: "Budget" },
      transactionId: { type: mongoose.Schema.Types.ObjectId, ref: "Transaction" },
      category: { type: String, trim: true },
      month: { type: String, match: /^\d{4}-\d{2}$/ },
      percent: { type: Number },
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index(
  { user: 1, type: 1, "metadata.budgetId": 1, "metadata.month": 1 },
  { unique: true, partialFilterExpression: { "metadata.budgetId": { $exists: true } } }
);

module.exports = mongoose.model("Notification", notificationSchema);
