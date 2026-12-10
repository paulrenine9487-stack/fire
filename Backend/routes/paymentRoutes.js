const crypto = require("node:crypto");
const express = require("express");
const { db } = require("../db/database");
const { DEFAULT_SETTINGS } = require("../db/defaultSettings");

const router = express.Router();

function getPaymentConfig() {
  const row = db.prepare("SELECT value FROM site_settings WHERE key = 'payment'").get();
  let saved = {};
  if (row) {
    try {
      saved = JSON.parse(row.value);
    } catch {
      saved = {};
    }
  }
  return { ...DEFAULT_SETTINGS.payment, ...saved };
}

/* ================= CREATE RAZORPAY ORDER ================= */
router.post("/razorpay/create-order", async (req, res) => {
  try {
    const payment = getPaymentConfig();

    if (!payment.enableRazorpay) {
      return res.status(400).json({ message: "Razorpay is currently disabled in Admin Payment settings." });
    }

    const amountInRupees = Number(req.body.amount);
    if (!Number.isFinite(amountInRupees) || amountInRupees <= 0) {
      return res.status(400).json({ message: "Invalid order amount" });
    }

    const amountPaise = Math.round(amountInRupees * 100);
    const currency = payment.currency || "INR";
    const keyId = (payment.razorpayKeyId || "").trim();
    const keySecret = (payment.razorpayKeySecret || "").trim();

    // If real Razorpay credentials are configured, create an order via Razorpay REST API
    if (keyId && keySecret && keyId.startsWith("rzp_")) {
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${authHeader}`
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency,
          receipt: `rcpt_${Date.now()}`
        })
      });

      const rzpData = await rzpRes.json();
      if (!rzpRes.ok) {
        return res.status(400).json({
          message: rzpData?.error?.description || "Razorpay rejected the configured API keys."
        });
      }

      return res.json({
        mode: "live_gateway",
        keyId,
        orderId: rzpData.id,
        amount: rzpData.amount,
        currency: rzpData.currency,
        merchantName: payment.merchantName || "Deeksha Crackers",
        themeColor: payment.razorpayThemeColor || "#be123c"
      });
    }

    // Fallback test/sandbox checkout when Razorpay is enabled in test mode without live secret
    if ((payment.razorpayMode || "test") === "test") {
      return res.json({
        mode: "test_simulator",
        keyId: keyId || "rzp_test_sandbox_demo",
        orderId: `order_test_${Date.now()}`,
        amount: amountPaise,
        currency,
        merchantName: payment.merchantName || "Deeksha Crackers",
        themeColor: payment.razorpayThemeColor || "#be123c"
      });
    }

    return res.status(400).json({
      message: "Live Razorpay Key ID and Key Secret are required in Admin > Payment."
    });
  } catch (err) {
    console.error("RAZORPAY CREATE ORDER ERROR:", err);
    res.status(500).json({ message: "Failed to initialize Razorpay payment" });
  }
});

/* ================= VERIFY RAZORPAY SIGNATURE ================= */
router.post("/razorpay/verify", (req, res) => {
  try {
    const payment = getPaymentConfig();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      mode
    } = req.body;

    if (mode === "test_simulator") {
      return res.json({
        verified: true,
        paymentId: razorpay_payment_id || `pay_test_${Date.now()}`,
        orderId: razorpay_order_id
      });
    }

    const keySecret = (payment.razorpayKeySecret || "").trim();
    if (!keySecret || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ verified: false, message: "Missing signature parameters" });
    }

    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return res.status(400).json({ verified: false, message: "Invalid Razorpay signature" });
    }

    res.json({
      verified: true,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id
    });
  } catch (err) {
    console.error("RAZORPAY VERIFY ERROR:", err);
    res.status(500).json({ verified: false, message: "Verification error" });
  }
});

module.exports = router;
