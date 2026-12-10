const express = require("express");
const { db } = require("../db/database");

const router = express.Router();

function attachOrderItems(orders) {
  const getItems = db.prepare(
    "SELECT id, product_id AS productId, name, price, qty FROM order_items WHERE order_id = ?"
  );

  return orders.map((o) => ({
    _id: String(o.id),
    id: o.id,
    userId: o.user_id,
    total: Number(o.total),
    paymentMethod: o.payment_method,
    paymentId: o.payment_id || "",
    razorpayOrderId: o.razorpay_order_id || "",
    status: o.status,
    createdAt: o.created_at,
    products: getItems.all(o.id)
  }));
}

/* ================= PLACE ORDER ================= */
router.post("/", (req, res) => {
  try {
    const { userId, products, total, paymentMethod, paymentId, razorpayOrderId } = req.body;
    const numericUserId = Number(userId);
    const validUserId = Number.isInteger(numericUserId) && numericUserId > 0 ? numericUserId : null;

    db.exec("BEGIN");
    try {
      const orderResult = db
        .prepare(
          "INSERT INTO orders (user_id, total, payment_method, payment_id, razorpay_order_id, status) VALUES (?, ?, ?, ?, ?, ?)"
        )
        .run(
          validUserId,
          Number(total) || 0,
          paymentMethod || "UPI",
          paymentId || "",
          razorpayOrderId || "",
          "Placed"
        );

      const orderId = Number(orderResult.lastInsertRowid);

      const insertOrderItem = db.prepare(
        "INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)"
      );
      const incrementSoldCount = db.prepare(
        "UPDATE products SET sold_count = sold_count + ? WHERE id = ?"
      );

      if (Array.isArray(products)) {
        for (const item of products) {
          const rawProductId = item.productId?._id || item.productId?.id || item.productId;
          const productId = Number(rawProductId);
          const validProductId = Number.isInteger(productId) && productId > 0 ? productId : null;
          const itemName = item.productId?.name || item.name || "Cracker Item";
          const itemPrice = Number(item.productId?.price ?? item.price ?? 0);
          const itemQty = Math.max(1, Number(item.qty) || 1);

          insertOrderItem.run(orderId, validProductId, itemName, itemPrice, itemQty);

          if (validProductId) {
            incrementSoldCount.run(itemQty, validProductId);
          }
        }
      }

      if (validUserId) {
        db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(validUserId);
      }

      db.exec("COMMIT");
      res.status(201).json({ message: "Order placed successfully", orderId });
    } catch (innerErr) {
      db.exec("ROLLBACK");
      throw innerErr;
    }
  } catch (err) {
    console.error("ORDER ERROR:", err);
    res.status(500).json({ error: "Order failed" });
  }
});

/* ================= USER ORDERS ================= */
router.get("/user/:id", (req, res) => {
  try {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.json([]);
    }

    const orders = db
      .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC")
      .all(userId);
    res.json(attachOrderItems(orders));
  } catch (err) {
    console.error("USER ORDERS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= ALL ORDERS ================= */
router.get("/", (req, res) => {
  try {
    const orders = db.prepare("SELECT * FROM orders ORDER BY id DESC").all();
    res.json(attachOrderItems(orders));
  } catch (err) {
    console.error("ALL ORDERS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= UPDATE ORDER STATUS ================= */
router.put("/:id/status", (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const result = db
      .prepare("UPDATE orders SET status = ? WHERE id = ?")
      .run(String(status).trim(), orderId);

    if (result.changes === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ message: "Order status updated", status });
  } catch (err) {
    console.error("UPDATE ORDER STATUS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
