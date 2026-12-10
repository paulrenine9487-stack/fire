const express = require("express");
const { db } = require("../db/database");
const { DEFAULT_SETTINGS } = require("../db/defaultSettings");
const { authMiddleware, adminMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();
const VALID_SECTIONS = new Set(["seo", "payment", "smtp", "appearance"]);

function readSection(sectionKey) {
  const row = db
    .prepare("SELECT value FROM site_settings WHERE key = ?")
    .get(sectionKey);

  const defaults = DEFAULT_SETTINGS[sectionKey] || {};
  if (!row) return { ...defaults };

  try {
    return { ...defaults, ...JSON.parse(row.value) };
  } catch {
    return { ...defaults };
  }
}

/* ================= PUBLIC STOREFRONT SETTINGS ================= */
router.get("/public", (req, res) => {
  try {
    const payment = readSection("payment");
    res.json({
      seo: readSection("seo"),
      appearance: readSection("appearance"),
      payment: {
        upiId: payment.upiId,
        merchantName: payment.merchantName,
        enableUpi: Boolean(payment.enableUpi),
        enableCod: Boolean(payment.enableCod),
        enableRazorpay: Boolean(payment.enableRazorpay),
        razorpayMode: payment.razorpayMode || "test",
        razorpayKeyId: payment.razorpayKeyId || "",
        razorpayThemeColor: payment.razorpayThemeColor || "#be123c",
        currency: payment.currency || "INR"
      }
    });
  } catch (err) {
    console.error("PUBLIC SETTINGS ERROR:", err);
    res.status(500).json({ message: "Failed to load site settings" });
  }
});

/* ================= ADMIN ALL SETTINGS & STATS ================= */
router.get("/admin", authMiddleware, adminMiddleware, (req, res) => {
  try {
    const productsCount = db.prepare("SELECT COUNT(*) AS count FROM products").get().count;
    const ordersRow = db
      .prepare("SELECT COUNT(*) AS count, COALESCE(SUM(total), 0) AS revenue FROM orders")
      .get();
    const usersCount = db.prepare("SELECT COUNT(*) AS count FROM users").get().count;
    const subscribersCount = db
      .prepare("SELECT COUNT(*) AS count FROM subscribers")
      .get().count;
    const reviewsCount = db.prepare("SELECT COUNT(*) AS count FROM reviews").get().count;

    res.json({
      settings: {
        seo: readSection("seo"),
        payment: readSection("payment"),
        smtp: readSection("smtp"),
        appearance: readSection("appearance")
      },
      stats: {
        productsCount,
        ordersCount: ordersRow.count,
        totalRevenue: Number(ordersRow.revenue || 0),
        usersCount,
        subscribersCount,
        reviewsCount
      }
    });
  } catch (err) {
    console.error("ADMIN SETTINGS ERROR:", err);
    res.status(500).json({ message: "Failed to load admin settings" });
  }
});

/* ================= UPDATE SECTION SETTINGS ================= */
router.put("/:section", authMiddleware, adminMiddleware, (req, res) => {
  try {
    const { section } = req.params;
    if (!VALID_SECTIONS.has(section)) {
      return res.status(400).json({ message: "Invalid settings section" });
    }

    const current = readSection(section);
    const updated = { ...current, ...(req.body || {}) };

    db.prepare(`
      INSERT INTO site_settings (key, value, updated_at)
      VALUES (?, ?, datetime('now'))
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
    `).run(section, JSON.stringify(updated));

    res.json({
      message: `${section.toUpperCase()} settings saved`,
      section,
      data: updated
    });
  } catch (err) {
    console.error("SAVE SETTINGS ERROR:", err);
    res.status(500).json({ message: "Failed to save settings" });
  }
});

module.exports = router;
