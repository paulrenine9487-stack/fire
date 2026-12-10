const express = require("express");
const nodemailer = require("nodemailer");
const { db } = require("../db/database");

const router = express.Router();

function getSmtpConfig() {
  const row = db.prepare("SELECT value FROM site_settings WHERE key = 'smtp'").get();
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

/* ================= SUBSCRIBE ================= */
router.post("/subscribe", (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !String(email).trim()) {
      return res.status(400).json({ message: "Email required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const exists = db
      .prepare("SELECT id FROM subscribers WHERE email = ?")
      .get(normalizedEmail);

    if (exists) {
      return res.json({ message: "Already subscribed" });
    }

    db.prepare("INSERT INTO subscribers (email) VALUES (?)").run(normalizedEmail);

    res.json({ message: "Subscribed successfully" });
  } catch (err) {
    console.error("Subscribe error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= GET SUBSCRIBERS COUNT ================= */
router.get("/subscribers", (req, res) => {
  try {
    const rows = db.prepare("SELECT id, email, created_at FROM subscribers ORDER BY id DESC").all();
    res.json(rows);
  } catch (err) {
    console.error("Get subscribers error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= SEND OFFER (ADMIN) ================= */
router.post("/send-offer", async (req, res) => {
  try {
    const { subject, message } = req.body;
    const subscribers = db.prepare("SELECT email FROM subscribers").all();
    const smtp = getSmtpConfig();

    if (!smtp.user || !smtp.pass) {
      return res.status(400).json({
        message: "SMTP credentials not configured. Please enter SMTP User & Password in Admin > SMTP."
      });
    }

    if (subscribers.length === 0) {
      return res.status(400).json({ message: "No newsletter subscribers yet." });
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

    for (const sub of subscribers) {
      await transporter.sendMail({
        from: `"${smtp.fromName}" <${smtp.user}>`,
        to: sub.email,
        subject: subject || "Latest Diwali Offers",
        html: `<h3>${message}</h3>`
      });
    }

    res.json({ message: `Offers sent to ${subscribers.length} subscriber(s)` });
  } catch (err) {
    console.error("Send offer error:", err);
    res.status(500).json({ message: err.message || "Failed to send emails" });
  }
});

module.exports = router;
