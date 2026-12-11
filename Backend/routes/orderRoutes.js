const express = require("express");
const { db } = require("../db/database");
const { authMiddleware, adminMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();
const ALLOWED_ORDER_STATUSES = new Set([
  "Placed",
  "Packed",
  "Shipped",
  "Delivered",
  "Cancelled"
]);

async function attachOrderItems(orders) {
  const results = [];
  for (const o of orders) {
    const items = await db.all(
      "SELECT id, product_id, name, price, qty FROM order_items WHERE order_id = ?",
      [o.id]
    );
    results.push({
      _id: String(o.id),
      id: o.id,
      userId: o.user_id,
      total: Number(o.total),
      paymentMethod: o.payment_method,
      paymentId: o.payment_id || "",
      razorpayOrderId: o.razorpay_order_id || "",
      status: o.status,
      createdAt: o.created_at,
      products: items.map((it) => ({
        id: it.id,
        productId: it.product_id,
        name: it.name,
        price: Number(it.price),
        qty: it.qty
      }))
    });
  }
  return results;
}

/* ================= PLACE ORDER ================= */
router.post("/", async (req, res) => {
  try {
    const { userId, products, total, paymentMethod, paymentId, razorpayOrderId } = req.body;
    const numericUserId = Number(userId);
    const validUserId = Number.isInteger(numericUserId) && numericUserId > 0 ? numericUserId : null;

    const orderId = await db.transaction(async (tx) => {
      const orderResult = await tx.run(
        `INSERT INTO orders (user_id, total, payment_method, payment_id, razorpay_order_id, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          validUserId,
          Number(total) || 0,
          paymentMethod || "UPI",
          paymentId || "",
          razorpayOrderId || "",
          "Placed"
        ]
      );

      const newOrderId = orderResult.insertId;

      if (Array.isArray(products)) {
        for (const item of products) {
          const rawProductId = item.productId?._id || item.productId?.id || item.productId;
          const productId = Number(rawProductId);
          const validProductId = Number.isInteger(productId) && productId > 0 ? productId : null;
          const itemName = item.productId?.name || item.name || "Cracker Item";
          const itemPrice = Number(item.productId?.price ?? item.price ?? 0);
          const itemQty = Math.max(1, Number(item.qty) || 1);

          await tx.run(
            "INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)",
            [newOrderId, validProductId, itemName, itemPrice, itemQty]
          );

          if (validProductId) {
            await tx.run(
              "UPDATE products SET sold_count = sold_count + ? WHERE id = ?",
              [itemQty, validProductId]
            );
          }
        }
      }

      if (validUserId) {
        await tx.run("DELETE FROM cart_items WHERE user_id = ?", [validUserId]);
      }

      return newOrderId;
    });

    res.status(201).json({ message: "Order placed successfully", orderId });
  } catch (err) {
    console.error("ORDER ERROR:", err);
    res.status(500).json({ error: "Order failed" });
  }
});

/* ================= USER ORDERS ================= */
router.get("/user/:id", async (req, res) => {
  try {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.json([]);
    }

    const orders = await db.all(
      "SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC",
      [userId]
    );
    res.json(await attachOrderItems(orders));
  } catch (err) {
    console.error("USER ORDERS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= ALL ORDERS (ADMIN ONLY) ================= */
router.get("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const orders = await db.all("SELECT * FROM orders ORDER BY id DESC");
    res.json(await attachOrderItems(orders));
  } catch (err) {
    console.error("ALL ORDERS ERROR:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= UPDATE ORDER STATUS (ADMIN ONLY) ================= */
router.put("/:id/status", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Invalid order ID" });
    }

    const { status } = req.body;
    const normalizedStatus = typeof status === "string" ? status.trim() : "";
    if (!ALLOWED_ORDER_STATUSES.has(normalizedStatus)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const result = await db.run("UPDATE orders SET status = ? WHERE id = ?", [
      normalizedStatus,
      orderId
    ]);

    if (result.changes === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ message: "Order status updated", status: normalizedStatus });
  } catch (err) {
    console.error("UPDATE ORDER STATUS ERROR:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
