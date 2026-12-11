const express = require("express");
const nodemailer = require("nodemailer");
const { db } = require("../db/database");
const { authMiddleware, adminMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatSafeOfferEmailHtml(subject, message) {
  const safeSubject = escapeHtml(subject);
  const safeBody = escapeHtml(message).replace(/\r?\n/g, "<br />");
  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
      <h2 style="margin-bottom: 12px;">${safeSubject}</h2>
      <p style="margin: 0;">${safeBody}</p>
    </div>
  `.trim();
}

async function getSmtpConfig() {
  const keyCol = db.client === "mysql" ? "`key`" : "key";
  const row = await db.get(
    `SELECT value FROM site_settings WHERE ${keyCol} = 'smtp'`
  );
  let saved = {};
  if (row) {
    try {
      saved = JSON.parse(row.value);
    } catch {
      saved = {};
    }
  }
  return {
    host: saved.host || "smtp.gmail.com",
    port: Number(saved.port) || 587,
    secure: Boolean(saved.secure),
    user: saved.user || process.env.MAIL_USER || "",
    pass: saved.pass || process.env.MAIL_PASS || "",
    fromName: saved.fromName || "Deeksha Crackers"
  };
}

/* ================= SUBSCRIBE (PUBLIC) ================= */
router.post("/subscribe", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ message: "Email required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail) || normalizedEmail.length > 254) {
      return res.status(400).json({ message: "Invalid email address" });
    }

    const exists = await db.get("SELECT id FROM subscribers WHERE email = ?", [
      normalizedEmail
    ]);

    if (exists) {
      return res.json({ message: "Already subscribed" });
    }

    await db.run("INSERT INTO subscribers (email) VALUES (?)", [normalizedEmail]);

    res.json({ message: "Subscribed successfully" });
  } catch (err) {
    console.error("Subscribe error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= GET SUBSCRIBERS (ADMIN ONLY) ================= */
router.get("/subscribers", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const rows = await db.all(
      "SELECT id, email, created_at FROM subscribers ORDER BY id DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error("Get subscribers error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= SEND OFFER (ADMIN ONLY) ================= */
router.post("/send-offer", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { subject, message } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ message: "Offer message is required" });
    }
    if (message.trim().length > 5000) {
      return res.status(400).json({ message: "Offer message exceeds 5000 characters" });
    }
    if (subject !== undefined && typeof subject !== "string") {
      return res.status(400).json({ message: "Invalid subject format" });
    }

    const cleanSubject = (subject || "Latest Diwali Offers").replace(/[\r\n]+/g, " ").trim();
    if (cleanSubject.length > 200) {
      return res.status(400).json({ message: "Subject exceeds 200 characters" });
    }

    const subscribers = await db.all("SELECT email FROM subscribers");
    const validRecipients = subscribers
      .map((s) => String(s.email || "").trim().toLowerCase())
      .filter((addr) => EMAIL_REGEX.test(addr));

    if (validRecipients.length === 0) {
      return res.status(400).json({ message: "No valid newsletter subscribers yet." });
    }

    const smtp = await getSmtpConfig();
    if (!smtp.user || !smtp.pass) {
      return res.status(400).json({
        message:
          "SMTP credentials not configured. Please enter SMTP User & Password in Admin > SMTP."
      });
    }

    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: {
        user: smtp.user,
        pass: smtp.pass
      }
    });

    const safeHtml = formatSafeOfferEmailHtml(cleanSubject, message.trim());
    const safeFromName = String(smtp.fromName || "Deeksha Crackers").replace(/["\r\n]/g, "");

    for (const recipient of validRecipients) {
      await transporter.sendMail({
        from: `"${safeFromName}" <${smtp.user}>`,
        to: recipient,
        subject: cleanSubject,
        text: message.trim(),
        html: safeHtml
      });
    }

    res.json({ message: `Offers sent to ${validRecipients.length} subscriber(s)` });
  } catch (err) {
    console.error("Send offer error:", err.message);
    res.status(500).json({ message: "Failed to send emails" });
  }
});

module.exports = router;
module.exports.escapeHtml = escapeHtml;
module.exports.formatSafeOfferEmailHtml = formatSafeOfferEmailHtml;
