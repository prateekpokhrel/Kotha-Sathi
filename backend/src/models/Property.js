const mongoose = require("mongoose");

const roomOptionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
    facilities: [{ type: String }],
    extraCharges: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  { _id: true }
);

const propertySchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    ownerEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    title: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    price: { type: Number, required: true },
    type: {
      type: String,
      enum: ["Room", "Apartment", "House", "Flat"],
      required: true,
    },
    beds: { type: Number, default: 1 },
    baths: { type: Number, default: 1 },
    area: { type: Number, default: 0 },
    floor: { type: String, default: "" },
    furnishing: { type: String, default: "" },
    availableFrom: { type: String, default: "" },
    description: { type: String, default: "" },
    rules: [{ type: String }],
    facilities: [{ type: String }],
    gallery: [{ type: String }],
    roomCount: { type: Number, default: 1 },
    roomOptions: [roomOptionSchema],
    extraCharges: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    advance: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    secretMessage: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["draft", "pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Property", propertySchema);
