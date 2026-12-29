const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },
    bhadawal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["rent", "deposit"],
      required: true,
    },
    month: {
      type: String,
      default: null,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    slip: {
      type: String,
      default: "",
    },
    reference: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "rejected"],
      default: "pending",
    },
    reason: {
      type: String,
      default: "",
    },
    reviewedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
