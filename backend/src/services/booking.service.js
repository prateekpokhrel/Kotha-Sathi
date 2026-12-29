const Booking = require("../models/Booking");
const Property = require("../models/Property");

const activeStatuses = ["pending", "active"];

const createBooking = async ({
  propertyId,
  bhadawalId,
  bhadawalEmail,
  moveInDate,
  quantity = 1,
  chargesAccepted = false,
  roomOptionId = null,
}) => {
  const property = await Property.findById(propertyId);
  if (!property) {
    const error = new Error("That property no longer exists.");
    error.statusCode = 404;
    throw error;
  }

  const roomOptions =
    property.type === "Room" && Array.isArray(property.roomOptions)
      ? property.roomOptions
      : [];

  let roomOption = null;
  if (roomOptions.length > 0) {
    roomOption = roomOptions.find(
      (option) => String(option._id) === String(roomOptionId)
    );
    if (!roomOption) {
      const error = new Error("Choose a valid room before booking.");
      error.statusCode = 400;
      throw error;
    }

    const roomIsTaken = await Booking.exists({
      property: property._id,
      roomOptionId: roomOption._id,
      status: { $in: activeStatuses },
    });
    if (roomIsTaken) {
      const error = new Error("That room has already been requested.");
      error.statusCode = 409;
      throw error;
    }
  }

  const requestedQuantity =
    roomOptions.length > 0 ? 1 : property.type === "Room" ? Number(quantity) || 1 : 1;

  const reservedQuantity = await Booking.aggregate([
    {
      $match: {
        property: property._id,
        status: { $in: activeStatuses },
      },
    },
    { $group: { _id: null, quantity: { $sum: "$quantity" } } },
  ]);
  const reserved = reservedQuantity[0]?.quantity || 0;
  const totalRooms =
    property.type === "Room" ? Number(property.roomCount) || 1 : 1;
  const available = Math.max(0, totalRooms - reserved);

  if (requestedQuantity < 1 || requestedQuantity > available) {
    const error = new Error(
      `Only ${available} ${available === 1 ? "room" : "rooms"} are available.`
    );
    error.statusCode = 409;
    throw error;
  }

  const extraCharges =
    roomOption?.extraCharges || property.extraCharges || null;
  if (extraCharges && !chargesAccepted) {
    const error = new Error("Accept the extra charges before booking.");
    error.statusCode = 400;
    throw error;
  }

  return Booking.create({
    property: property._id,
    bhadawal: bhadawalId,
    bhadawalEmail,
    moveInDate,
    quantity: requestedQuantity,
    roomOptionId: roomOption?._id || null,
    roomName: roomOption?.name || "",
    price: roomOption?.price || property.price,
    facilities: roomOption?.facilities || [],
    extraCharges,
    chargesAccepted,
    secretMessage: property.secretMessage || "",
    status: "pending",
  });
};

const endBooking = async (bookingId, bhadawalId) => {
  const booking = await Booking.findOne({
    _id: bookingId,
    bhadawal: bhadawalId,
  });

  if (!booking) {
    const error = new Error("Booking not found.");
    error.statusCode = 404;
    throw error;
  }

  booking.status = "ended";
  booking.endedAt = new Date();
  await booking.save();
  return booking;
};

const getBhadawalBookings = (bhadawalId) =>
  Booking.find({ bhadawal: bhadawalId })
    .populate("property")
    .sort({ createdAt: -1 });

const getOwnerBookings = (ownerId) =>
  Booking.find()
    .populate({
      path: "property",
      match: { owner: ownerId },
    })
    .sort({ createdAt: -1 })
    .then((bookings) => bookings.filter((booking) => booking.property));

module.exports = {
  createBooking,
  endBooking,
  getBhadawalBookings,
  getOwnerBookings,
};
