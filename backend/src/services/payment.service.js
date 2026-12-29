const Booking = require("../models/Booking");
const Payment = require("../models/Payment");

const createPayment = async ({ bookingId, bhadawalId, type, month, amount, slip }) => {
  const booking = await Booking.findOne({
    _id: bookingId,
    bhadawal: bhadawalId,
  });

  if (!booking) {
    const error = new Error("Booking not found.");
    error.statusCode = 404;
    throw error;
  }

  if (!["rent", "deposit"].includes(type)) {
    const error = new Error("Invalid payment type.");
    error.statusCode = 400;
    throw error;
  }

  if (!amount || Number(amount) <= 0) {
    const error = new Error("Enter a valid payment amount.");
    error.statusCode = 400;
    throw error;
  }

  return Payment.create({
    booking: booking._id,
    bhadawal: bhadawalId,
    type,
    month: type === "rent" ? month : null,
    amount: Number(amount),
    slip: slip || "",
    status: "pending",
  });
};

const getPaymentsForBooking = (bookingId) =>
  Payment.find({ booking: bookingId }).sort({ createdAt: -1 });

const getPaymentsForOwner = (ownerId) =>
  Payment.find()
    .populate({
      path: "booking",
      populate: {
        path: "property",
        match: { owner: ownerId },
      },
    })
    .sort({ createdAt: -1 })
    .then((payments) =>
      payments.filter((payment) => payment.booking?.property)
    );

const reviewPayment = async ({
  paymentId,
  ownerId,
  status,
  reason = "",
}) => {
  if (!["confirmed", "rejected"].includes(status)) {
    const error = new Error("Invalid payment status.");
    error.statusCode = 400;
    throw error;
  }

  const payment = await Payment.findById(paymentId).populate({
    path: "booking",
    populate: {
      path: "property",
    },
  });

  if (!payment || String(payment.booking?.property?.owner) !== String(ownerId)) {
    const error = new Error("Payment not found.");
    error.statusCode = 404;
    throw error;
  }

  payment.status = status;
  payment.reason = status === "rejected" ? reason : "";
  payment.reviewedAt = new Date();
  await payment.save();

  if (status === "confirmed" && payment.booking.status === "pending") {
    payment.booking.status = "active";
    payment.booking.confirmedAt = new Date();
    await payment.booking.save();
  }

  return payment;
};

module.exports = {
  createPayment,
  getPaymentsForBooking,
  getPaymentsForOwner,
  reviewPayment,
};
