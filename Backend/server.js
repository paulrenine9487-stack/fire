const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

const { assertJwtConfigured } = require("./config/jwt");
const { db } = require("./db/database");
const { seedDatabase } = require("./db/seed");

assertJwtConfigured();

const app = express();
const isProd = process.env.NODE_ENV === "production";

if (isProd) {
  app.set("trust proxy", 1);
}

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'none'"],
        frameAncestors: ["'none'"]
      }
    },
    frameguard: { action: "deny" },
    noSniff: true,
    referrerPolicy: { policy: "no-referrer" },
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);

const configuredOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((u) => u.trim().replace(/\/$/, ""))
  .filter(Boolean);

const defaultProdOrigins =
  isProd && configuredOrigins.length === 0
    ? ["https://fire-delta-lime.vercel.app"]
    : [];

const devOrigins = isProd ? [] : ["http://localhost:5173", "http://localhost:5174"];
const allowedOrigins = Array.from(
  new Set([...configuredOrigins, ...defaultProdOrigins, ...devOrigins])
);

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/$/, "");
    if (allowedOrigins.includes(normalized)) {
      return callback(null, true);
    }
    return callback(new Error("CORS policy: Origin not allowed"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));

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
