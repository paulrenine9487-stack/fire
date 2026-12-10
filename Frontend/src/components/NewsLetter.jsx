import { useState } from "react";
import { FiMail, FiArrowRight } from "react-icons/fi";
import Reveal from "./Reveal";
import { triggerClickRipple } from "../utils/clickRipple";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { API_BASE_URL } from "../config/api";

export default function NewsLetter() {
  const [email, setEmail] = useState("");
  const { settings } = useSiteSettings();
  const app = settings.appearance;

  const subscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = await res.json();
      alert(data.message);
      setEmail("");
    } catch (err) {
      alert("Subscription failed: " + err.message);
    }
  };

  return (
    <Reveal>
      <section
        style={{
          ...section,
          background: app.accentColor || "var(--accent)"
        }}
      >
        <div style={{ maxWidth: 520 }}>
          <p style={eyebrow}>{app.newsletterEyebrow || "FESTIVE ALERTS"}</p>
          <h2 style={title}>{app.newsletterTitle || "Stay Up to Date About Our Latest Diwali Offers"}</h2>
        </div>

        <form onSubmit={subscribe} style={form}>
          <div style={inputWrap}>
            <FiMail size={16} color="#64748b" />
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={input}
            />
          </div>

          <button
            type="submit"
            className="ecom-cta-pill"
            style={btn}
            onClick={triggerClickRipple}
          >
            <span>Subscribe</span>
            <FiArrowRight size={15} />
          </button>
        </form>
      </section>
    </Reveal>
  );
}

const section = {
  margin: "28px 0 44px",
  borderRadius: 20,
  background: "linear-gradient(135deg, #be123c 0%, #e11d48 100%)",
  color: "white",
  padding: "36px 40px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 24,
  boxShadow: "0 16px 36px rgba(190, 18, 60, 0.24)"
};

const eyebrow = {
  margin: "0 0 6px",
  fontSize: 11.5,
  fontWeight: 700,
  letterSpacing: "1px",
  color: "#fde68a"
};

const title = {
  margin: 0,
  fontSize: 24,
  fontWeight: 800,
  lineHeight: 1.25
};

const form = {
  display: "flex",
  gap: 10,
  flexWrap: "wrap",
  flex: "1 1 340px",
  maxWidth: 460
};

const inputWrap = {
  flex: 1,
  minWidth: 220,
  display: "flex",
  alignItems: "center",
  gap: 10,
  background: "#fff",
  borderRadius: 999,
  padding: "0 16px"
};

const input = {
  width: "100%",
  padding: "12px 0",
  border: "none",
  outline: "none",
  fontSize: 14,
  color: "#0f172a",
  background: "transparent"
};

const btn = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "12px 24px",
  borderRadius: 999,
  border: "none",
  background: "#111827",
  color: "#ffffff",
  fontWeight: 700,
  cursor: "pointer"
};
