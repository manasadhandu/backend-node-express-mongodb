const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protect middleware: verifies token and user
const protect = async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;
  if (!token) return res.status(401).json({ error: "Malformed token" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "supersecretkey");
    const user = await User.findById(decoded.id);

    if (!user || user.currentToken !== token) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }

    req.user = user; // attach full user object (not just decoded)
    next();
  } catch (err) {
    return res.status(403).json({ error: "Invalid token" });
  }
};

// Admin only middleware
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ error: "Access denied. Admins only." });
  }
};

module.exports = { protect, adminOnly };
