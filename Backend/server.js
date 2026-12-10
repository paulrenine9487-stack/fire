const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { dbPath } = require("./db/database");
const { seedDatabase } = require("./db/seed");

const app = express();

const allowedOrigins = ["http://localhost:5173", "http://localhost:5174"];
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1) {
        return callback(null, true);
      }
      return callback(new Error("CORS policy: Origin not allowed"));
    }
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
  res.json({ message: "SQL Backend is running", db: dbPath });
});

const PORT = process.env.PORT || 5000;

seedDatabase()
  .then(() => {
    console.log(`SQLite Connected (${dbPath})`);
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to initialize SQLite database:", err);
    process.exit(1);
  });
