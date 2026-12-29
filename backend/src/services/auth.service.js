const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const createToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

const register = async ({ fullName, email, phone, password, role }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    const error = new Error("An account with this email already exists.");
    error.statusCode = 409;
    throw error;
  }

  const allowedRoles = ["bhadawal", "owner"];
  if (!allowedRoles.includes(role)) {
    const error = new Error("Invalid account role.");
    error.statusCode = 400;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    phone: phone?.trim() || "",
    passwordHash,
    role,
  });

  return {
    token: createToken(user),
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  };
};

const login = async ({ email, password, role }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");

  if (!user) {
    const error = new Error("Incorrect email or password.");
    error.statusCode = 401;
    throw error;
  }

  if (role && user.role !== role) {
    const error = new Error("This account does not have that role.");
    error.statusCode = 403;
    throw error;
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    const error = new Error("Incorrect email or password.");
    error.statusCode = 401;
    throw error;
  }

  return {
    token: createToken(user),
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  };
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId).select("-passwordHash");
  if (!user) {
    const error = new Error("User no longer exists.");
    error.statusCode = 404;
    throw error;
  }
  return user;
};

module.exports = { register, login, getCurrentUser };
