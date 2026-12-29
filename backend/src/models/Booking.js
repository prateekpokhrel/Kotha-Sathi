const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    bhadawal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bhadawalEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    moveInDate: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      default: 1,
    },
    roomOptionId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    roomName: { type: String, default: "" },
    price: { type: Number, required: true },
    facilities: [{ type: String }],
    extraCharges: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    chargesAccepted: {
      type: Boolean,
      default: false,
    },
    secretMessage: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "active", "ended"],
      default: "pending",
    },
    confirmedAt: Date,
    endedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
