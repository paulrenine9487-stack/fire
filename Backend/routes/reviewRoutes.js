const express = require("express");
const { db } = require("../db/database");

const router = express.Router();

/* ================= ADD REVIEW ================= */
router.post("/", async (req, res) => {
  try {
    const { userId, name, rating, comment } = req.body;
    const numericUserId = Number(userId);
    const validUserId = Number.isInteger(numericUserId) && numericUserId > 0 ? numericUserId : null;

    if (!comment || !String(comment).trim()) {
      return res.status(400).json({ message: "Comment is required" });
    }

    await db.run(
      "INSERT INTO reviews (user_id, name, rating, comment) VALUES (?, ?, ?, ?)",
      [
        validUserId,
        (name || "Customer").trim(),
        Math.min(5, Math.max(1, Number(rating) || 5)),
        String(comment).trim()
      ]
    );

    res.status(201).json({ message: "Review added" });
  } catch (err) {
    console.error("REVIEW ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= GET REVIEWS ================= */
router.get("/", async (req, res) => {
  try {
    const rows = await db.all("SELECT * FROM reviews ORDER BY id DESC LIMIT 10");

    res.json(
      rows.map((r) => ({
        _id: String(r.id),
        id: r.id,
        userId: r.user_id,
        name: r.name,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.created_at
      }))
    );
  } catch (err) {
    console.error("GET REVIEWS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
