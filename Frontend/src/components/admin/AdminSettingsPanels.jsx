import { useEffect, useState } from "react";
import {
  FiSave,
  FiSend,
  FiRotateCcw,
  FiCheckCircle,
  FiAlertCircle,
  FiCreditCard,
  FiType,
  FiDroplet,
  FiLayout
} from "react-icons/fi";
import { DEFAULT_PUBLIC_SETTINGS } from "../../context/SiteSettingsContext";
import { analyzeSeo } from "../../utils/seoAnalyzer";
import { API_BASE_URL } from "../../config/api";

const THEME_PRESETS = [
  {
    name: "Festive Rose",
    primaryColor: "#111827",
    accentColor: "#be123c",
    goldColor: "#f59e0b",
    pageBgColor: "#fafafa",
    heroBgTint: "#fff1f2",
    cardBorderColor: "#e2e8f0"
  },
  {
    name: "Royal Gold",
    primaryColor: "#1c1917",
    accentColor: "#b45309",
    goldColor: "#eab308",
    pageBgColor: "#fafaf9",
    heroBgTint: "#fef3c7",
    cardBorderColor: "#e7e5e4"
  },
  {
    name: "Emerald Spark",
    primaryColor: "#064e3b",
    accentColor: "#059669",
    goldColor: "#f59e0b",
    pageBgColor: "#f8fafc",
    heroBgTint: "#ecfdf5",
    cardBorderColor: "#d1fae5"
  },
  {
    name: "Midnight Indigo",
    primaryColor: "#0f172a",
    accentColor: "#4f46e5",
    goldColor: "#f59e0b",
    pageBgColor: "#f8fafc",
    heroBgTint: "#eef2ff",
    cardBorderColor: "#e0e7ff"
  }
];

export function AdminSeoPanel({ initialSeo, products = [], onSave, saving }) {
  const [seo, setSeo] = useState(initialSeo);
  useEffect(() => {
    setSeo(initialSeo);
  }, [initialSeo]);
  const analysis = analyzeSeo(seo, products);

  const circumference = 2 * Math.PI * 42;
  const strokeDashoffset = circumference - (analysis.score / 100) * circumference;

  return (
    <div style={twoColGrid}>
      <form
        style={card}
        onSubmit={(e) => {
          e.preventDefault();
          onSave("seo", seo);
        }}
      >
        <h3 style={cardTitle}>SEO & Search Metadata</h3>

        <label style={label}>
          Site Meta Title ({String(seo.siteTitle || "").length}/60 recommended)
        </label>
        <input
          style={input}
          value={seo.siteTitle || ""}
          onChange={(e) => setSeo({ ...seo, siteTitle: e.target.value })}
        />

        <label style={label}>
          Meta Description ({String(seo.metaDescription || "").length}/160 recommended)
        </label>
        <textarea
          style={{ ...input, minHeight: 86 }}
          value={seo.metaDescription || ""}
          onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })}
        />

        <label style={label}>Target Keywords (comma separated)</label>
        <input
          style={input}
          value={seo.metaKeywords || ""}
          onChange={(e) => setSeo({ ...seo, metaKeywords: e.target.value })}
        />

        <div style={twoInputs}>
          <div>
            <label style={label}>Canonical Store URL</label>
            <input
              style={input}
              value={seo.canonicalUrl || ""}
              onChange={(e) => setSeo({ ...seo, canonicalUrl: e.target.value })}
              placeholder="https://deekshacrackers.com/"
            />
          </div>
          <div>
            <label style={label}>Open Graph Share Image</label>
            <input
              style={input}
              value={seo.ogImage || ""}
              onChange={(e) => setSeo({ ...seo, ogImage: e.target.value })}
            />
          </div>
        </div>

        <label style={{ ...checkLabel, marginBottom: 16 }}>
          <input
            type="checkbox"
            checked={seo.robotsIndex !== false}
            onChange={(e) => setSeo({ ...seo, robotsIndex: e.target.checked })}
          />
          <span>Allow Search Engines to Index Storefront (index, follow)</span>
        </label>

        <button type="submit" style={saveBtn} disabled={saving}>
          <FiSave size={15} />
          <span>{saving ? "Saving..." : "Save & Apply SEO"}</span>
        </button>
      </form>

      <div style={{ display: "grid", gap: 20 }}>
        {/* SEO SCORE CARD */}
        <div style={card}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 16 }}>
            <svg width="104" height="104" viewBox="0 0 104 104" style={{ flexShrink: 0 }}>
              <circle
                cx="52"
                cy="52"
                r="42"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="9"
              />
              <circle
                cx="52"
                cy="52"
                r="42"
                fill="none"
                stroke={analysis.color}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transform="rotate(-90 52 52)"
                style={{ transition: "stroke-dashoffset 0.45s ease, stroke 0.3s ease" }}
              />
              <text
                x="52"
                y="50"
                textAnchor="middle"
                fontSize="22"
                fontWeight="800"
                fill="#0f172a"
              >
                {analysis.score}
              </text>
              <text
                x="52"
                y="67"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={analysis.color}
              >
                {analysis.grade}
              </text>
            </svg>

            <div>
              <h3 style={{ margin: "0 0 4px", fontSize: 18 }}>Live SEO Score</h3>
              <p style={{ margin: 0, fontSize: 13, color: "#64748b", lineHeight: 1.5 }}>
                Updates dynamically as you optimize metadata and product catalog descriptions.
              </p>
            </div>
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            {analysis.checks.map((chk) => (
              <div key={chk.id} style={auditRow}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {chk.passed ? (
                    <FiCheckCircle size={15} color="#059669" />
                  ) : (
                    <FiAlertCircle size={15} color="#d97706" />
                  )}
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>
                      {chk.label}
                    </div>
                    <div style={{ fontSize: 11.5, color: "#64748b" }}>{chk.detail}</div>
                  </div>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: chk.passed ? "#059669" : "#d97706" }}>
                  {chk.points}/{chk.max}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* SEARCH SNIPPET PREVIEW */}
        <div style={card}>
          <h3 style={cardTitle}>Google Search Preview</h3>
          <div style={serpBox}>
            <div style={{ fontSize: 12, color: "#15803d" }}>
              {seo.canonicalUrl || "https://deekshacrackers.com/"}
            </div>
            <div style={{ fontSize: 17, color: "#1d4ed8", fontWeight: 600, margin: "4px 0" }}>
              {seo.siteTitle || "Deeksha Crackers"}
            </div>
            <div style={{ fontSize: 13, color: "#475569", lineHeight: 1.5 }}>
              {seo.metaDescription || "Add a meta description to preview search snippets."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminPaymentPanel({ initialPayment, onSave, saving }) {
  const [payment, setPayment] = useState(initialPayment);
  useEffect(() => {
    setPayment(initialPayment);
  }, [initialPayment]);

  const hasLiveKeys =
    Boolean(payment.razorpayKeyId?.trim().startsWith("rzp_")) &&
    Boolean(payment.razorpayKeySecret?.trim());

  const rzpStatusLabel = !payment.enableRazorpay
    ? { text: "Disabled", bg: "#f1f5f9", color: "#475569" }
    : hasLiveKeys
    ? { text: `${payment.razorpayMode === "live" ? "Live" : "Test"} API Keys Ready`, bg: "#d1fae5", color: "#047857" }
    : { text: "Test Simulator Mode", bg: "#fef3c7", color: "#92400e" };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave("payment", payment);
      }}
      style={{ display: "grid", gap: 22 }}
    >
      <div style={twoColGrid}>
        {/* RAZORPAY CARD */}
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={rzpBadgeIcon}>
                <FiCreditCard size={18} color="#fff" />
              </span>
              <div>
                <h3 style={{ margin: 0, fontSize: 17 }}>Razorpay Gateway</h3>
                <div style={{ fontSize: 12, color: "#64748b" }}>Cards, UPI, Netbanking & Wallets</div>
              </div>
            </div>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                padding: "4px 10px",
                borderRadius: 999,
                background: rzpStatusLabel.bg,
                color: rzpStatusLabel.color
              }}
            >
              {rzpStatusLabel.text}
            </span>
          </div>

          <div style={toggleRow}>
            <label style={checkLabel}>
              <input
                type="checkbox"
                checked={Boolean(payment.enableRazorpay)}
                onChange={(e) => setPayment({ ...payment, enableRazorpay: e.target.checked })}
              />
              <span>Enable Razorpay at Checkout</span>
            </label>
          </div>

          <div style={twoInputs}>
            <div>
              <label style={label}>Environment Mode</label>
              <select
                style={input}
                value={payment.razorpayMode || "test"}
                onChange={(e) => setPayment({ ...payment, razorpayMode: e.target.value })}
              >
                <option value="test">Test / Sandbox Mode</option>
                <option value="live">Live Production Mode</option>
              </select>
            </div>
            <div>
              <label style={label}>Currency</label>
              <select
                style={input}
                value={payment.currency || "INR"}
                onChange={(e) => setPayment({ ...payment, currency: e.target.value })}
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
          </div>

          <label style={label}>Razorpay Key ID</label>
          <input
            style={input}
            value={payment.razorpayKeyId || ""}
            onChange={(e) => setPayment({ ...payment, razorpayKeyId: e.target.value })}
            placeholder="rzp_test_xxxxxxxxxxxx"
          />

          <label style={label}>Razorpay Key Secret (Stored Encrypted/Private on Server)</label>
          <input
            style={input}
            type="password"
            value={payment.razorpayKeySecret || ""}
            onChange={(e) => setPayment({ ...payment, razorpayKeySecret: e.target.value })}
            placeholder="Enter Key Secret for live signature verification"
          />

          <div style={colorField}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>
              Razorpay Modal Theme Color
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
              <input
                type="color"
                value={payment.razorpayThemeColor || "#be123c"}
                onChange={(e) => setPayment({ ...payment, razorpayThemeColor: e.target.value })}
                style={colorPicker}
              />
              <input
                style={{ ...input, marginBottom: 0, maxWidth: 160 }}
                value={payment.razorpayThemeColor || "#be123c"}
                onChange={(e) => setPayment({ ...payment, razorpayThemeColor: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* DIRECT UPI & COD CARD */}
        <div style={card}>
          <h3 style={cardTitle}>Direct UPI & Cash on Delivery</h3>

          <div style={{ display: "grid", gap: 10, marginBottom: 18 }}>
            <label style={checkLabel}>
              <input
                type="checkbox"
                checked={Boolean(payment.enableUpi)}
                onChange={(e) => setPayment({ ...payment, enableUpi: e.target.checked })}
              />
              <span>Enable Direct UPI Deep Link</span>
            </label>

            <label style={checkLabel}>
              <input
                type="checkbox"
                checked={Boolean(payment.enableCod)}
                onChange={(e) => setPayment({ ...payment, enableCod: e.target.checked })}
              />
              <span>Enable Cash on Delivery (COD)</span>
            </label>
          </div>

          <label style={label}>Merchant UPI ID</label>
          <input
            style={input}
            value={payment.upiId || ""}
            onChange={(e) => setPayment({ ...payment, upiId: e.target.value })}
            placeholder="example@axisbank"
          />

          <label style={label}>Merchant / Store Payee Name</label>
          <input
            style={input}
            value={payment.merchantName || ""}
            onChange={(e) => setPayment({ ...payment, merchantName: e.target.value })}
          />

          <div style={infoCallout}>
            <strong>Dynamic Checkout Sync:</strong> Toggling Razorpay, UPI, or COD here
            immediately updates payment buttons in the customer Cart page. In Test Mode without
            live API keys, checkout uses an interactive Razorpay test payment simulator.
          </div>
        </div>
      </div>

      <div>
        <button type="submit" style={saveBtn} disabled={saving}>
          <FiSave size={15} />
          <span>{saving ? "Saving..." : "Save Payment Configuration"}</span>
        </button>
      </div>
    </form>
  );
}

export function AdminSmtpPanel({ initialSmtp, token, onSave, saving }) {
  const [smtp, setSmtp] = useState(initialSmtp);
  useEffect(() => {
    setSmtp(initialSmtp);
  }, [initialSmtp]);
  const [offer, setOffer] = useState({ subject: "", message: "" });
  const [sending, setSending] = useState(false);

  const sendCampaign = async (e) => {
    e.preventDefault();
    if (!offer.subject || !offer.message) {
      alert("Enter both subject and message");
      return;
    }
    setSending(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/newsletter/send-offer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(offer)
      });
      const data = await res.json();
      alert(data.message || "Campaign finished");
      if (res.ok) setOffer({ subject: "", message: "" });
    } catch {
      alert("Failed to send offer email");
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={twoColGrid}>
      <form
        style={card}
        onSubmit={(e) => {
          e.preventDefault();
          onSave("smtp", smtp);
        }}
      >
        <h3 style={cardTitle}>SMTP Mail Server Configuration</h3>

        <div style={twoInputs}>
          <div>
            <label style={label}>SMTP Host</label>
            <input
              style={input}
              value={smtp.host || ""}
              onChange={(e) => setSmtp({ ...smtp, host: e.target.value })}
              placeholder="smtp.gmail.com"
            />
          </div>
          <div>
            <label style={label}>SMTP Port</label>
            <input
              style={input}
              type="number"
              value={smtp.port || 587}
              onChange={(e) => setSmtp({ ...smtp, port: Number(e.target.value) })}
            />
          </div>
        </div>

        <label style={label}>Sender Display Name</label>
        <input
          style={input}
          value={smtp.fromName || ""}
          onChange={(e) => setSmtp({ ...smtp, fromName: e.target.value })}
        />

        <label style={label}>SMTP Username / Email</label>
        <input
          style={input}
          type="email"
          value={smtp.user || ""}
          onChange={(e) => setSmtp({ ...smtp, user: e.target.value })}
          placeholder="yourstore@gmail.com"
        />

        <label style={label}>SMTP App Password</label>
        <input
          style={input}
          type="password"
          value={smtp.pass || ""}
          onChange={(e) => setSmtp({ ...smtp, pass: e.target.value })}
          placeholder="••••••••••••"
        />

        <label style={{ ...checkLabel, marginBottom: 16 }}>
          <input
            type="checkbox"
            checked={Boolean(smtp.secure)}
            onChange={(e) => setSmtp({ ...smtp, secure: e.target.checked })}
          />
          <span>Use SSL/TLS (Port 465)</span>
        </label>

        <button type="submit" style={saveBtn} disabled={saving}>
          <FiSave size={15} />
          <span>{saving ? "Saving..." : "Save SMTP Settings"}</span>
        </button>
      </form>

      <form style={card} onSubmit={sendCampaign}>
        <h3 style={cardTitle}>Send Festive Offer Email</h3>
        <p style={{ margin: "0 0 14px", fontSize: 13, color: "#64748b" }}>
          Broadcasts to all newsletter subscribers using the saved SQL SMTP credentials.
        </p>

        <label style={label}>Email Subject</label>
        <input
          style={input}
          value={offer.subject}
          onChange={(e) => setOffer({ ...offer, subject: e.target.value })}
          placeholder="Diwali Flash Sale — 20% Off All Gift Boxes!"
        />

        <label style={label}>Offer Message</label>
        <textarea
          style={{ ...input, minHeight: 120 }}
          value={offer.message}
          onChange={(e) => setOffer({ ...offer, message: e.target.value })}
          placeholder="Write your festive announcement..."
        />

        <button type="submit" style={saveBtn} disabled={sending}>
          <FiSend size={15} />
          <span>{sending ? "Sending..." : "Send to Subscribers"}</span>
        </button>
      </form>
    </div>
  );
}

export function AdminAppearancePanel({ initialAppearance, onSave, saving }) {
  const [app, setApp] = useState(initialAppearance);
  const [subTab, setSubTab] = useState("text");

  useEffect(() => {
    setApp(initialAppearance);
  }, [initialAppearance]);

  const resetDefaults = () => {
    setApp({ ...DEFAULT_PUBLIC_SETTINGS.appearance });
  };

  const applyPreset = (preset) => {
    setApp((prev) => ({
      ...prev,
      primaryColor: preset.primaryColor,
      accentColor: preset.accentColor,
      goldColor: preset.goldColor,
      pageBgColor: preset.pageBgColor,
      heroBgTint: preset.heroBgTint,
      cardBorderColor: preset.cardBorderColor
    }));
  };

  return (
    <div style={twoColGrid}>
      <form
        style={card}
        onSubmit={(e) => {
          e.preventDefault();
          onSave("appearance", app);
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 18 }}>Storefront Customization</h3>
            <p style={{ margin: "3px 0 0", fontSize: 12.5, color: "#64748b" }}>
              Dynamically customize store text, UI theme colors, and product card styles
            </p>
          </div>
          <button type="button" onClick={resetDefaults} style={resetBtn}>
            <FiRotateCcw size={13} />
            <span>Reset Defaults</span>
          </button>
        </div>

        {/* PROFESSIONAL E-COMMERCE SETTINGS SUB-TABS */}
        <div style={subTabBar}>
          <button
            type="button"
            onClick={() => setSubTab("text")}
            style={subTab === "text" ? subTabBtnActive : subTabBtn}
          >
            <FiType size={14} />
            <span>Site Text & Copy</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("colors")}
            style={subTab === "colors" ? subTabBtnActive : subTabBtn}
          >
            <FiDroplet size={14} />
            <span>UI Theme Colors</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("cards")}
            style={subTab === "cards" ? subTabBtnActive : subTabBtn}
          >
            <FiLayout size={14} />
            <span>Product Cards</span>
          </button>
        </div>

        {subTab === "text" && (
          <div>
            <div style={twoInputs}>
              <div>
                <label style={label}>Brand Name</label>
                <input
                  style={input}
                  value={app.brandName || ""}
                  onChange={(e) => setApp({ ...app, brandName: e.target.value })}
                />
              </div>
              <div>
                <label style={label}>Brand Tagline</label>
                <input
                  style={input}
                  value={app.brandTagline || ""}
                  onChange={(e) => setApp({ ...app, brandTagline: e.target.value })}
                />
              </div>
            </div>

            <div style={twoInputs}>
              <div>
                <label style={label}>Announcement Bar Text</label>
                <input
                  style={input}
                  value={app.announcementText || ""}
                  onChange={(e) => setApp({ ...app, announcementText: e.target.value })}
                />
              </div>
              <div>
                <label style={label}>Order Helpline Phone</label>
                <input
                  style={input}
                  value={app.phone || ""}
                  onChange={(e) => setApp({ ...app, phone: e.target.value })}
                />
              </div>
            </div>

            <label style={label}>Hero Pill Badge</label>
            <input
              style={input}
              value={app.heroBadge || ""}
              onChange={(e) => setApp({ ...app, heroBadge: e.target.value })}
            />

            <div style={threeInputs}>
              <div>
                <label style={label}>Hero Title Start</label>
                <input
                  style={input}
                  value={app.heroTitlePrefix || ""}
                  onChange={(e) => setApp({ ...app, heroTitlePrefix: e.target.value })}
                />
              </div>
              <div>
                <label style={label}>Hero Highlight</label>
                <input
                  style={input}
                  value={app.heroTitleHighlight || ""}
                  onChange={(e) => setApp({ ...app, heroTitleHighlight: e.target.value })}
                />
              </div>
              <div>
                <label style={label}>Hero Title End</label>
                <input
                  style={input}
                  value={app.heroTitleSuffix || ""}
                  onChange={(e) => setApp({ ...app, heroTitleSuffix: e.target.value })}
                />
              </div>
            </div>

            <label style={label}>Hero Subtitle</label>
            <textarea
              style={{ ...input, minHeight: 70 }}
              value={app.heroSubtitle || ""}
              onChange={(e) => setApp({ ...app, heroSubtitle: e.target.value })}
            />

            <div style={twoInputs}>
              <div>
                <label style={label}>Newsletter Eyebrow</label>
                <input
                  style={input}
                  value={app.newsletterEyebrow || ""}
                  onChange={(e) => setApp({ ...app, newsletterEyebrow: e.target.value })}
                />
              </div>
              <div>
                <label style={label}>Newsletter Heading</label>
                <input
                  style={input}
                  value={app.newsletterTitle || ""}
                  onChange={(e) => setApp({ ...app, newsletterTitle: e.target.value })}
                />
              </div>
            </div>

            <label style={label}>Footer Store Address</label>
            <input
              style={input}
              value={app.footerAddress || ""}
              onChange={(e) => setApp({ ...app, footerAddress: e.target.value })}
            />
          </div>
        )}

        {subTab === "colors" && (
          <div>
            <label style={label}>Quick E-Commerce Theme Presets</label>
            <div style={presetRow}>
              {THEME_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  style={presetChip}
                >
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      background: preset.accentColor
                    }}
                  />
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>

            <div style={colorGrid}>
              {[
                { key: "accentColor", label: "Brand Accent / Pink" },
                { key: "primaryColor", label: "Primary Button" },
                { key: "goldColor", label: "Gold Highlight" },
                { key: "pageBgColor", label: "Page Background" },
                { key: "heroBgTint", label: "Hero Section Tint" },
                { key: "cardBorderColor", label: "Card Border" }
              ].map(({ key, label: colorLabel }) => (
                <div key={key} style={colorField}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>{colorLabel}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                    <input
                      type="color"
                      value={app[key] || "#000000"}
                      onChange={(e) => setApp({ ...app, [key]: e.target.value })}
                      style={colorPicker}
                    />
                    <input
                      style={{ ...input, marginBottom: 0, padding: "6px 8px", fontSize: 12 }}
                      value={app[key] || ""}
                      onChange={(e) => setApp({ ...app, [key]: e.target.value })}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {subTab === "cards" && (
          <div>
            <div style={twoInputs}>
              <div>
                <label style={label}>Card Corner Radius: {app.cardRadius || 20}px</label>
                <input
                  type="range"
                  min="8"
                  max="28"
                  value={Number(app.cardRadius) || 20}
                  onChange={(e) => setApp({ ...app, cardRadius: Number(e.target.value) })}
                  style={{ width: "100%", marginBottom: 14 }}
                />
              </div>
              <div>
                <label style={label}>Card Shadow Depth</label>
                <select
                  style={input}
                  value={app.cardShadow || "medium"}
                  onChange={(e) => setApp({ ...app, cardShadow: e.target.value })}
                >
                  <option value="subtle">Subtle</option>
                  <option value="medium">Medium</option>
                  <option value="elevated">Elevated</option>
                </select>
              </div>
            </div>

            <div style={toggleRow}>
              <label style={checkLabel}>
                <input
                  type="checkbox"
                  checked={Boolean(app.showDiscountBadge)}
                  onChange={(e) => setApp({ ...app, showDiscountBadge: e.target.checked })}
                />
                <span>Show SAVE 20% Discount Badge</span>
              </label>
              <label style={checkLabel}>
                <input
                  type="checkbox"
                  checked={Boolean(app.showSizePill)}
                  onChange={(e) => setApp({ ...app, showSizePill: e.target.checked })}
                />
                <span>Show Pack Size Pill on Cards</span>
              </label>
            </div>
          </div>
        )}

        <div style={{ marginTop: 18 }}>
          <button type="submit" style={saveBtn} disabled={saving}>
            <FiSave size={15} />
            <span>{saving ? "Updating..." : "Update & Apply to Storefront"}</span>
          </button>
        </div>
      </form>

      {/* LIVE STOREFRONT MINI-PREVIEW */}
      <div style={card}>
        <h3 style={cardTitle}>Live Storefront Preview</h3>
        <div
          style={{
            background: app.pageBgColor || "#fafafa",
            borderRadius: 14,
            border: "1px solid #e2e8f0",
            overflow: "hidden"
          }}
        >
          {/* Mini Top Bar & Header */}
          <div style={{ background: "#0f172a", color: "#fff", fontSize: 10, padding: "5px 10px", textAlign: "center" }}>
            {app.announcementText} • <span style={{ color: app.goldColor }}>{app.phone}</span>
          </div>
          <div style={{ background: "#fff", padding: "8px 12px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong style={{ fontSize: 12 }}>{app.brandName}</strong>
            <span style={{ fontSize: 10, color: app.accentColor, fontWeight: 700 }}>{app.brandTagline}</span>
          </div>

          {/* Mini Hero */}
          <div
            style={{
              padding: "14px 16px",
              background: `linear-gradient(125deg, #ffffff 0%, #fffaf0 52%, ${app.heroBgTint || "#fff1f2"} 100%)`,
              borderBottom: "1px solid #e2e8f0"
            }}
          >
            <div style={{ fontSize: 9, fontWeight: 700, color: "#92400e", marginBottom: 4 }}>
              {app.heroBadge}
            </div>
            <div style={{ fontSize: 14, fontWeight: 800, lineHeight: 1.2, color: "#0f172a" }}>
              {app.heroTitlePrefix}{" "}
              <span style={{ color: app.accentColor }}>{app.heroTitleHighlight}</span>{" "}
              {app.heroTitleSuffix}
            </div>
          </div>

          {/* Mini Card */}
          <div style={{ padding: 16 }}>
            <div
              style={{
                background: "#fff",
                border: `1px solid ${app.cardBorderColor || "#e2e8f0"}`,
                borderRadius: Number(app.cardRadius) || 20,
                padding: 14,
                maxWidth: 250,
                margin: "0 auto",
                boxShadow:
                  app.cardShadow === "elevated"
                    ? "0 14px 32px rgba(15, 23, 42, 0.14)"
                    : app.cardShadow === "subtle"
                    ? "0 1px 4px rgba(15, 23, 42, 0.05)"
                    : "0 6px 18px rgba(15, 23, 42, 0.08)"
              }}
            >
              <div style={previewStage}>
                <span
                  style={{
                    position: "absolute",
                    top: 8,
                    left: 8,
                    background: app.accentColor || "#be123c",
                    color: "#fff",
                    fontSize: 10,
                    fontWeight: 800,
                    padding: "3px 8px",
                    borderRadius: 999
                  }}
                >
                  NEW
                </span>
                {app.showSizePill && <span style={previewSize}>Medium</span>}
                <img
                  src="/images/flowerpot.png"
                  alt="Preview"
                  className="blend-art"
                  style={{ width: "75%", height: "75%", objectFit: "contain" }}
                />
              </div>

              <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 8 }}>
                Golden Flower Pot Deluxe
              </div>

              <div style={previewPriceRow}>
                <span style={{ fontWeight: 800, fontSize: 16.5 }}>₹320</span>
                {app.showDiscountBadge && <span style={previewDiscount}>SAVE 20%</span>}
              </div>

              <button
                type="button"
                style={{
                  width: "100%",
                  padding: "9px 14px",
                  borderRadius: 10,
                  border: "none",
                  background: app.primaryColor || "#111827",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: 13
                }}
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const twoColGrid = {
  display: "grid",
  gridTemplateColumns: "minmax(340px, 1.45fr) minmax(280px, 0.95fr)",
  gap: 24,
  alignItems: "start"
};

const card = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 16,
  padding: 24,
  boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)"
};

const cardTitle = {
  margin: "0 0 18px",
  fontSize: 18,
  fontWeight: 700,
  color: "#0f172a"
};

const subTabBar = {
  display: "flex",
  gap: 8,
  flexWrap: "wrap",
  background: "#f1f5f9",
  padding: 5,
  borderRadius: 12,
  marginBottom: 20
};

const subTabBtn = {
  flex: "1 1 130px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 7,
  padding: "9px 12px",
  border: "none",
  borderRadius: 9,
  background: "transparent",
  color: "#475569",
  fontWeight: 600,
  fontSize: 13,
  cursor: "pointer"
};

const subTabBtnActive = {
  ...subTabBtn,
  background: "#ffffff",
  color: "#0f172a",
  boxShadow: "0 2px 6px rgba(15, 23, 42, 0.08)"
};

const presetRow = {
  display: "flex",
  gap: 8,
  flexWrap: "wrap",
  marginBottom: 16
};

const presetChip = {
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  padding: "7px 12px",
  borderRadius: 999,
  border: "1px solid #cbd5e1",
  background: "#fff",
  fontSize: 12.5,
  fontWeight: 600,
  cursor: "pointer"
};

const label = {
  display: "block",
  fontSize: 12.5,
  fontWeight: 600,
  color: "#475569",
  marginBottom: 5
};

const input = {
  width: "100%",
  padding: "9px 12px",
  marginBottom: 14,
  borderRadius: 10,
  border: "1px solid #cbd5e1",
  fontSize: 13.5,
  boxSizing: "border-box",
  outline: "none"
};

const twoInputs = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 12
};

const threeInputs = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr",
  gap: 10
};

const toggleRow = {
  display: "flex",
  gap: 20,
  flexWrap: "wrap",
  marginBottom: 16
};

const checkLabel = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  fontSize: 13.5,
  fontWeight: 600,
  color: "#1e293b",
  cursor: "pointer"
};

const colorGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
  gap: 12,
  marginBottom: 14
};

const colorField = {
  background: "#f8fafc",
  padding: 10,
  borderRadius: 10,
  border: "1px solid #e2e8f0"
};

const colorPicker = {
  width: 32,
  height: 30,
  border: "none",
  background: "transparent",
  cursor: "pointer",
  padding: 0
};

const saveBtn = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  padding: "11px 20px",
  borderRadius: 10,
  border: "none",
  background: "#be123c",
  color: "#fff",
  fontWeight: 700,
  fontSize: 14,
  cursor: "pointer"
};

const resetBtn = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "6px 12px",
  borderRadius: 8,
  border: "1px solid #cbd5e1",
  background: "#fff",
  color: "#475569",
  fontSize: 12.5,
  fontWeight: 600,
  cursor: "pointer"
};

const auditRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 12,
  padding: "9px 12px",
  borderRadius: 10,
  background: "#f8fafc",
  border: "1px solid #f1f5f9"
};

const serpBox = {
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: 12,
  padding: 16
};

const rzpBadgeIcon = {
  width: 38,
  height: 38,
  borderRadius: 10,
  background: "#0284c7",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center"
};

const infoCallout = {
  marginTop: 8,
  padding: 12,
  borderRadius: 10,
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  fontSize: 12.5,
  color: "#475569",
  lineHeight: 1.55
};

const previewStage = {
  position: "relative",
  height: 140,
  background: "#ffffff",
  border: "1px solid #f1f5f9",
  borderRadius: 12,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: 10
};

const previewSize = {
  position: "absolute",
  bottom: 8,
  left: 8,
  fontSize: 10,
  background: "#fff",
  border: "1px solid #e2e8f0",
  padding: "2px 7px",
  borderRadius: 999
};

const previewPriceRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 10
};

const previewDiscount = {
  fontSize: 10,
  fontWeight: 800,
  color: "#047857",
  background: "#d1fae5",
  padding: "2px 6px",
  borderRadius: 6
};
