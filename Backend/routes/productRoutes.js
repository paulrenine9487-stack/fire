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
router.get("/top-selling", async (req, res) => {
  try {
    const rows = await db.all(
      "SELECT * FROM products ORDER BY sold_count DESC, id ASC LIMIT 5"
    );
    res.json(rows.map(formatProduct));
  } catch (err) {
    console.error("TOP SELLING ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET NEW ARRIVALS
router.get("/new-arrivals", async (req, res) => {
  try {
    const rows = await db.all(
      "SELECT * FROM products WHERE is_new_arrival = 1 ORDER BY id DESC"
    );
    res.json(rows.map(formatProduct));
  } catch (err) {
    console.error("NEW ARRIVALS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET ALL PRODUCTS
router.get("/", async (req, res) => {
  try {
    const rows = await db.all("SELECT * FROM products ORDER BY id DESC");
    res.json(rows.map(formatProduct));
  } catch (err) {
    console.error("GET ALL PRODUCTS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET SINGLE PRODUCT
router.get("/:id", async (req, res) => {
  try {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    const row = await db.get("SELECT * FROM products WHERE id = ?", [productId]);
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
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, price, category, size, description, image, isNewArrival } = req.body;

    if (!name || !price) {
      return res.status(400).json({ message: "Name and price required" });
    }

    const result = await db.run(
      `INSERT INTO products (name, price, category, size, description, image, is_new_arrival)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        Number(price),
        (category || "General").trim(),
        (size || "medium").toLowerCase(),
        description || "",
        image || "",
        isNewArrival ? 1 : 0
      ]
    );

    const created = await db.get("SELECT * FROM products WHERE id = ?", [result.insertId]);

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
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const productId = Number(req.params.id);
    const existing = await db.get("SELECT * FROM products WHERE id = ?", [productId]);

    if (!existing) {
      return res.status(404).json({ message: "Product not found" });
    }

    const { name, price, category, size, description, image, isNewArrival } = req.body;

    await db.run(
      `UPDATE products
       SET name = ?, price = ?, category = ?, size = ?, description = ?, image = ?, is_new_arrival = ?
       WHERE id = ?`,
      [
        name !== undefined ? String(name).trim() : existing.name,
        price !== undefined ? Number(price) : existing.price,
        category !== undefined ? String(category).trim() : existing.category,
        size !== undefined ? String(size).toLowerCase() : existing.size,
        description !== undefined ? description : existing.description,
        image !== undefined ? image : existing.image,
        isNewArrival !== undefined ? (isNewArrival ? 1 : 0) : existing.is_new_arrival,
        productId
      ]
    );

    const updated = await db.get("SELECT * FROM products WHERE id = ?", [productId]);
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
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const productId = Number(req.params.id);
    const result = await db.run("DELETE FROM products WHERE id = ?", [productId]);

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
