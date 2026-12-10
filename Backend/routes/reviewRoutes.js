const express = require("express");
const { db } = require("../db/database");

const router = express.Router();

/* ================= ADD REVIEW ================= */
router.post("/", (req, res) => {
  try {
    const { userId, name, rating, comment } = req.body;
    const numericUserId = Number(userId);
    const validUserId = Number.isInteger(numericUserId) && numericUserId > 0 ? numericUserId : null;

    if (!comment || !String(comment).trim()) {
      return res.status(400).json({ message: "Comment is required" });
    }

    db.prepare(
      "INSERT INTO reviews (user_id, name, rating, comment) VALUES (?, ?, ?, ?)"
    ).run(
      validUserId,
      (name || "Customer").trim(),
      Math.min(5, Math.max(1, Number(rating) || 5)),
      String(comment).trim()
    );

    res.status(201).json({ message: "Review added" });
  } catch (err) {
    console.error("REVIEW ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= GET REVIEWS ================= */
router.get("/", (req, res) => {
  try {
    const rows = db
      .prepare("SELECT * FROM reviews ORDER BY id DESC LIMIT 10")
      .all();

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
