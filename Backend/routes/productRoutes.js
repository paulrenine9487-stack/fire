const express = require("express");
const { db } = require("../db/database");
const { authMiddleware, adminMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

function formatProduct(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: row.id,
    name: row.name,
    price: Number(row.price),
    category: row.category,
    size: row.size || "medium",
    description: row.description || "",
    image: row.image || "",
    isNewArrival: Boolean(row.is_new_arrival),
    soldCount: Number(row.sold_count || 0),
    createdAt: row.created_at
  };
}

// GET TOP SELLING PRODUCTS (LIMITED TO 5)
router.get("/top-selling", (req, res) => {
  try {
    const rows = db
      .prepare("SELECT * FROM products ORDER BY sold_count DESC, id ASC LIMIT 5")
      .all();
    res.json(rows.map(formatProduct));
  } catch (err) {
    console.error("TOP SELLING ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET NEW ARRIVALS
router.get("/new-arrivals", (req, res) => {
  try {
    const rows = db
      .prepare("SELECT * FROM products WHERE is_new_arrival = 1 ORDER BY id DESC")
      .all();
    res.json(rows.map(formatProduct));
  } catch (err) {
    console.error("NEW ARRIVALS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET ALL PRODUCTS
router.get("/", (req, res) => {
  try {
    const rows = db.prepare("SELECT * FROM products ORDER BY id DESC").all();
    res.json(rows.map(formatProduct));
  } catch (err) {
    console.error("GET ALL PRODUCTS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET SINGLE PRODUCT
router.get("/:id", (req, res) => {
  try {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    const row = db.prepare("SELECT * FROM products WHERE id = ?").get(productId);
    if (!row) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(formatProduct(row));
  } catch (err) {
    console.error("GET PRODUCT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ADD PRODUCT (ADMIN)
router.post("/", authMiddleware, adminMiddleware, (req, res) => {
  try {
    const { name, price, category, size, description, image, isNewArrival } = req.body;

    if (!name || !price) {
      return res.status(400).json({ message: "Name and price required" });
    }

    const result = db
      .prepare(`
        INSERT INTO products (name, price, category, size, description, image, is_new_arrival)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        name.trim(),
        Number(price),
        (category || "General").trim(),
        (size || "medium").toLowerCase(),
        description || "",
        image || "",
        isNewArrival ? 1 : 0
      );

    const created = db
      .prepare("SELECT * FROM products WHERE id = ?")
      .get(Number(result.lastInsertRowid));

    res.status(201).json({
      message: "Product added successfully",
      product: formatProduct(created)
    });
  } catch (err) {
    console.error("ADD PRODUCT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// UPDATE PRODUCT (ADMIN)
router.put("/:id", authMiddleware, adminMiddleware, (req, res) => {
  try {
    const productId = Number(req.params.id);
    const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(productId);

    if (!existing) {
      return res.status(404).json({ message: "Product not found" });
    }

    const { name, price, category, size, description, image, isNewArrival } = req.body;

    db.prepare(`
      UPDATE products
      SET name = ?, price = ?, category = ?, size = ?, description = ?, image = ?, is_new_arrival = ?
      WHERE id = ?
    `).run(
      name !== undefined ? String(name).trim() : existing.name,
      price !== undefined ? Number(price) : existing.price,
      category !== undefined ? String(category).trim() : existing.category,
      size !== undefined ? String(size).toLowerCase() : existing.size,
      description !== undefined ? description : existing.description,
      image !== undefined ? image : existing.image,
      isNewArrival !== undefined ? (isNewArrival ? 1 : 0) : existing.is_new_arrival,
      productId
    );

    const updated = db.prepare("SELECT * FROM products WHERE id = ?").get(productId);
    res.json({
      message: "Product updated successfully",
      product: formatProduct(updated)
    });
  } catch (err) {
    console.error("UPDATE PRODUCT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE PRODUCT (ADMIN)
router.delete("/:id", authMiddleware, adminMiddleware, (req, res) => {
  try {
    const productId = Number(req.params.id);
    const result = db.prepare("DELETE FROM products WHERE id = ?").run(productId);

    if (result.changes === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("DELETE PRODUCT ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
