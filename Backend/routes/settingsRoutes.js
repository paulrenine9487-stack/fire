const express = require("express");
const { db } = require("../db/database");
const { DEFAULT_SETTINGS } = require("../db/defaultSettings");
const { authMiddleware, adminMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();
const VALID_SECTIONS = new Set(["seo", "payment", "smtp", "appearance"]);

async function readSection(sectionKey) {
  const keyCol = db.client === "mysql" ? "`key`" : "key";
  const row = await db.get(
    `SELECT value FROM site_settings WHERE ${keyCol} = ?`,
    [sectionKey]
  );

  const defaults = DEFAULT_SETTINGS[sectionKey] || {};
  if (!row) return { ...defaults };

  try {
    return { ...defaults, ...JSON.parse(row.value) };
  } catch {
    return { ...defaults };
  }
}

/* ================= PUBLIC STOREFRONT SETTINGS ================= */
router.get("/public", async (req, res) => {
  try {
    const [seo, appearance, payment] = await Promise.all([
      readSection("seo"),
      readSection("appearance"),
      readSection("payment")
    ]);

    res.json({
      seo,
      appearance,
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
router.get("/admin", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [
      productsRow,
      ordersRow,
      usersRow,
      subscribersRow,
      reviewsRow,
      seo,
      payment,
      smtp,
      appearance
    ] = await Promise.all([
      db.get("SELECT COUNT(*) AS count FROM products"),
      db.get("SELECT COUNT(*) AS count, COALESCE(SUM(total), 0) AS revenue FROM orders"),
      db.get("SELECT COUNT(*) AS count FROM users"),
      db.get("SELECT COUNT(*) AS count FROM subscribers"),
      db.get("SELECT COUNT(*) AS count FROM reviews"),
      readSection("seo"),
      readSection("payment"),
      readSection("smtp"),
      readSection("appearance")
    ]);

    res.json({
      settings: { seo, payment, smtp, appearance },
      stats: {
        productsCount: Number(productsRow?.count || 0),
        ordersCount: Number(ordersRow?.count || 0),
        totalRevenue: Number(ordersRow?.revenue || 0),
        usersCount: Number(usersRow?.count || 0),
        subscribersCount: Number(subscribersRow?.count || 0),
        reviewsCount: Number(reviewsRow?.count || 0)
      }
    });
  } catch (err) {
    console.error("ADMIN SETTINGS ERROR:", err);
    res.status(500).json({ message: "Failed to load admin settings" });
  }
});

/* ================= UPDATE SECTION SETTINGS ================= */
router.put("/:section", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { section } = req.params;
    if (!VALID_SECTIONS.has(section)) {
      return res.status(400).json({ message: "Invalid settings section" });
    }

    const current = await readSection(section);
    const updated = { ...current, ...(req.body || {}) };
    const serialized = JSON.stringify(updated);
    const keyCol = db.client === "mysql" ? "`key`" : "key";

    const exists = await db.get(
      `SELECT ${keyCol} AS setting_key FROM site_settings WHERE ${keyCol} = ?`,
      [section]
    );

    if (exists) {
      await db.run(
        `UPDATE site_settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE ${keyCol} = ?`,
        [serialized, section]
      );
    } else {
      await db.run(
        `INSERT INTO site_settings (${keyCol}, value) VALUES (?, ?)`,
        [section, serialized]
      );
    }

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
