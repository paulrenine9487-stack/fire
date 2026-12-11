const jwt = require("jsonwebtoken");
const { getJwtSecret } = require("../config/jwt");

const authMiddleware = (req, res, next) => {
  const authHeader = req.header("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"]
    });
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired" });
    }
    return res.status(401).json({ message: "Invalid token" });
  }
};

const adminMiddleware = (req, res, next) => {
  if (!req.user || String(req.user.role || "").toLowerCase() !== "admin") {
    return res.status(403).json({ message: "Admin only" });
  }
  next();
};

module.exports = { authMiddleware, adminMiddleware };
