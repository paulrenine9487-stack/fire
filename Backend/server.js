const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { db } = require("./db/database");
const { seedDatabase } = require("./db/seed");

const app = express();
const isProd = process.env.NODE_ENV === "production";

if (isProd) {
  app.set("trust proxy", 1);
}

const configuredOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((u) => u.trim().replace(/\/$/, ""))
  .filter(Boolean);

const devOrigins = isProd ? [] : ["http://localhost:5173", "http://localhost:5174"];
const allowedOrigins = Array.from(new Set([...configuredOrigins, ...devOrigins]));

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, "");
      if (allowedOrigins.includes(normalized) || (!isProd && allowedOrigins.length === 0)) {
        return callback(null, true);
      }
      return callback(new Error("CORS policy: Origin not allowed"));
    },
    credentials: true
  })
);

app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/cart", require("./routes/CartRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/reviews", require("./routes/reviewRoutes"));
app.use("/api/newsletter", require("./routes/newsletterRoutes"));
app.use("/api/settings", require("./routes/settingsRoutes"));
app.use("/api/payment", require("./routes/paymentRoutes"));

app.get("/", (req, res) => {
  res.json({
    message: "SQL Backend is running",
    env: process.env.NODE_ENV || "development",
    dbClient: db.client
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    env: process.env.NODE_ENV || "development",
    dbClient: db.client
  });
});

const PORT = process.env.PORT || 5000;

seedDatabase()
  .then(() => {
    console.log(`SQL Connected [${db.client}] (${db.location})`);
    app.listen(PORT, () => console.log(`Server running on port ${PORT} (${process.env.NODE_ENV || "development"})`));
  })
  .catch((err) => {
    console.error("Failed to initialize SQL database:", err);
    process.exit(1);
  });
