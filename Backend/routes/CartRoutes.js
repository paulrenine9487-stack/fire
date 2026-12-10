const express = require("express");
const { db } = require("../db/database");

const router = express.Router();

function formatCartItem(row) {
  return {
    _id: String(row.id),
    id: row.id,
    userId: row.user_id,
    qty: row.qty,
    productId: {
      _id: String(row.product_id),
      id: row.product_id,
      name: row.name,
      price: Number(row.price),
      image: row.image || "",
      category: row.category || "General",
      size: row.size || "medium"
    }
  };
}

const SELECT_CART_WITH_PRODUCT = `
  SELECT c.id, c.user_id, c.product_id, c.qty,
         p.name, p.price, p.image, p.category, p.size
  FROM cart_items c
  JOIN products p ON c.product_id = p.id
`;

router.get("/test", (req, res) => {
  res.json({ ok: true, message: "Cart route working" });
});

router.get("/:userId", (req, res) => {
  try {
    const userId = Number(req.params.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.json([]);
    }

    const rows = db
      .prepare(`${SELECT_CART_WITH_PRODUCT} WHERE c.user_id = ? ORDER BY c.id DESC`)
      .all(userId);

    res.json(rows.map(formatCartItem));
  } catch (err) {
    console.error("GET CART ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/add", (req, res) => {
  try {
    const userId = Number(req.body.userId);
    const productId = Number(req.body.productId);
    const qtyToAdd = Math.max(1, Number(req.body.qty) || 1);

    if (!Number.isInteger(userId) || !Number.isInteger(productId)) {
      return res.status(400).json({ message: "Missing or invalid fields" });
    }

    const user = db.prepare("SELECT id FROM users WHERE id = ?").get(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found. Please log in again." });
    }

    const product = db.prepare("SELECT id FROM products WHERE id = ?").get(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const existing = db
      .prepare("SELECT id, qty FROM cart_items WHERE user_id = ? AND product_id = ?")
      .get(userId, productId);

    if (existing) {
      db.prepare("UPDATE cart_items SET qty = ? WHERE id = ?").run(
        existing.qty + qtyToAdd,
        existing.id
      );
      return res.json({ message: "Cart quantity updated" });
    }

    db.prepare("INSERT INTO cart_items (user_id, product_id, qty) VALUES (?, ?, ?)").run(
      userId,
      productId,
      qtyToAdd
    );

    res.status(201).json({ message: "Added to cart" });
  } catch (err) {
    console.error("ADD TO CART ERROR:", err);
    res.status(500).json({ message: err.message });
  }
});

router.delete("/:cartId", (req, res) => {
  try {
    const cartId = Number(req.params.cartId);
    const result = db.prepare("DELETE FROM cart_items WHERE id = ?").run(cartId);

    if (result.changes === 0) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    res.json({ message: "Item removed from cart" });
  } catch (err) {
    console.error("DELETE CART ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:cartId", (req, res) => {
  try {
    const cartId = Number(req.params.cartId);
    const { qty } = req.body;

    if (typeof qty !== "number" || Number.isNaN(qty)) {
      return res.status(400).json({ message: "Invalid qty" });
    }

    if (qty <= 0) {
      const removed = db.prepare("DELETE FROM cart_items WHERE id = ?").run(cartId);
      if (removed.changes === 0) {
        return res.status(404).json({ message: "Cart item not found" });
      }
      return res.json({ message: "Item removed from cart" });
    }

    const result = db
      .prepare("UPDATE cart_items SET qty = ? WHERE id = ?")
      .run(qty, cartId);

    if (result.changes === 0) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    const updated = db
      .prepare(`${SELECT_CART_WITH_PRODUCT} WHERE c.id = ?`)
      .get(cartId);

    res.json({ message: "Cart updated", item: formatCartItem(updated) });
  } catch (err) {
    console.error("UPDATE CART ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
