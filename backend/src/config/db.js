const mongoose = require("mongoose");
const dns = require("dns");

// Some local routers/VPNs reject MongoDB Atlas SRV DNS lookups.
// Cloudflare and Google DNS resolve the Atlas cluster addresses reliably.
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;