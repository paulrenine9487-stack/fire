const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const Order = require("../models/Order");

/* ================= PLACE ORDER ================= */
router.post("/", async (req, res) => {
  try {
    const { userId, products, total, paymentMethod } = req.body;

    const order = new Order({
      userId,
      products,
      total,
      paymentMethod,
      status: "Placed"
    });

    await order.save();

    // ✅ INCREASE SOLD COUNT (CORRECT PLACE)
    if (Array.isArray(products)) {
      for (const item of products) {
        const productId = item.productId?._id || item.productId;

        if (productId) {
          await Product.findByIdAndUpdate(
            productId,
            { $inc: { soldCount: item.qty || 1 } }
          );
        }
      }
    }

    res.json({ message: "Order placed successfully" });

  } catch (err) {
    console.error("ORDER ERROR:", err);
    res.status(500).json({ error: "Order failed" });
  }
});

/* ================= USER ORDERS ================= */
router.get("/user/:id", async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.id });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= ALL ORDERS ================= */
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;