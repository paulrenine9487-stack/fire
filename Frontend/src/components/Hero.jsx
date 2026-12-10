import { Link } from "react-router-dom";
import { FiArrowRight, FiArrowDown, FiAward } from "react-icons/fi";
import heroImg from "../assets/hero2.png";
import Counter from "./Counter";
import { triggerClickRipple } from "../utils/clickRipple";
import { useSiteSettings } from "../context/SiteSettingsContext";

export default function Hero() {
  const { settings } = useSiteSettings();
  const app = settings.appearance;

  const scrollToCollections = (e) => {
    triggerClickRipple(e);
    const target = document.getElementById("collections");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      style={{
        ...heroSection,
        background: `linear-gradient(125deg, #ffffff 0%, #fffaf0 52%, ${app.heroBgTint || "#fff1f2"} 100%)`
      }}
    >
      <div style={backdropGlowTop} />
      <div style={backdropGlowBottom} />

      <div className="ecom-hero-flex" style={heroInner}>
        <div style={heroContent}>
          <span className="anim-fade-up" style={{ ...pill, animationDelay: "0ms" }}>
            <FiAward size={13} />
            {app.heroBadge || "DIRECT FROM SIVAKASI • 2026 FESTIVE EDITION"}
          </span>

          <h1 className="anim-fade-up" style={{ ...heroTitle, animationDelay: "90ms" }}>
            {app.heroTitlePrefix || "Celebrate Brighter With"}{" "}
            <span style={{ color: app.accentColor || "#be123c" }}>
              {app.heroTitleHighlight || "Authentic Sivakasi"}
            </span>{" "}
            {app.heroTitleSuffix || "Fireworks"}
          </h1>

          <p className="anim-fade-up" style={{ ...heroSubtitle, animationDelay: "180ms" }}>
            {app.heroSubtitle}
          </p>

          <div
            className="ecom-hero-actions anim-fade-up"
            style={{ ...ctaRow, animationDelay: "260ms" }}
          >
            <Link
              to="/products"
              className="ecom-btn-festive"
              style={primaryCta}
              onClick={triggerClickRipple}
            >
              <span>Shop Collection</span>
              <FiArrowRight size={16} />
            </Link>
            <Link
              to="/new-arrivals"
              className="ecom-btn-outline"
              style={secondaryCta}
              onClick={triggerClickRipple}
            >
              New Arrivals
            </Link>
            <button
              type="button"
              className="ecom-press"
              style={{
                ...exploreScrollBtn,
                color: app.accentColor || "var(--accent)",
                borderColor: app.accentColor || "var(--accent)"
              }}
              onClick={scrollToCollections}
            >
              <span>Explore Categories</span>
              <FiArrowDown size={14} />
            </button>
          </div>

          <div
            className="ecom-hero-stats anim-fade-up"
            style={{ ...statsRow, animationDelay: "340ms" }}
          >
            <div style={statBox}>
              <Counter end={2000} />
              <p style={statLabel}>Catalog Products</p>
            </div>

            <div style={statDivider} />

            <div style={statBox}>
              <Counter end={30000} />
              <p style={statLabel}>Happy Families</p>
            </div>

            <div style={statDivider} />

            <div style={statBox}>
              <Counter end={10} />
              <p style={statLabel}>Years Trusted</p>
            </div>
          </div>
        </div>

        <div className="anim-fade-up" style={{ ...imageStage, animationDelay: "160ms" }}>
          <div className="anim-glow" style={ambientOrb} />
          <img
            src={heroImg}
            alt="Deeksha Crackers Festive Collection"
            className="anim-float blend-art"
            style={heroImage}
          />
        </div>
      </div>
    </section>
  );
}

const heroSection = {
  position: "relative",
  width: "100%",
  overflow: "hidden",
  background: "linear-gradient(125deg, #ffffff 0%, #fffaf0 52%, #fff1f2 100%)",
  color: "#0f172a",
  borderBottom: "1px solid #e5e7eb"
};

const backdropGlowTop = {
  position: "absolute",
  top: -120,
  right: "10%",
  width: 420,
  height: 420,
  borderRadius: "50%",
  background: "radial-gradient(circle, rgba(251, 191, 36, 0.18), transparent 70%)",
  pointerEvents: "none"
};

const backdropGlowBottom = {
  position: "absolute",
  bottom: -140,
  left: "-4%",
  width: 380,
  height: 380,
  borderRadius: "50%",
  background: "radial-gradient(circle, rgba(225, 29, 72, 0.09), transparent 70%)",
  pointerEvents: "none"
};

const heroInner = {
  position: "relative",
  zIndex: 1,
  maxWidth: 1400,
  margin: "0 auto",
  padding: "56px 24px",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 48
};

const heroContent = {
  flex: "1 1 540px",
  maxWidth: 640
};

const pill = {
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  padding: "7px 14px",
  borderRadius: 999,
  background: "#fef3c7",
  border: "1px solid #fde68a",
  color: "#92400e",
  fontSize: 11.5,
  fontWeight: 700,
  letterSpacing: "0.7px",
  marginBottom: 20
};

const heroTitle = {
  fontSize: "clamp(34px, 4.2vw, 52px)",
  fontFamily: "SNProDisplay, Inter, sans-serif",
  fontWeight: 800,
  lineHeight: 1.12,
  letterSpacing: "-0.02em",
  color: "#0f172a",
  margin: "0 0 18px"
};

const heroSubtitle = {
  fontSize: 16.5,
  lineHeight: 1.65,
  color: "#475569",
  margin: "0 0 30px",
  maxWidth: 540
};

const ctaRow = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  flexWrap: "wrap",
  marginBottom: 40
};

const primaryCta = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  textDecoration: "none"
};

const secondaryCta = {
  display: "inline-flex",
  alignItems: "center",
  textDecoration: "none",
  padding: "12px 24px"
};

const exploreScrollBtn = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "12px 18px",
  background: "transparent",
  color: "#be123c",
  border: "1px solid rgba(190, 18, 60, 0.25)",
  borderRadius: 999,
  fontWeight: 600,
  fontSize: 14,
  cursor: "pointer"
};

const statsRow = {
  display: "flex",
  alignItems: "center",
  gap: 28,
  flexWrap: "wrap",
  paddingTop: 22,
  borderTop: "1px solid rgba(15, 23, 42, 0.08)"
};

const statBox = {
  minWidth: 110
};

const statLabel = {
  margin: "4px 0 0",
  fontSize: 13,
  color: "#64748b",
  fontWeight: 500
};

const statDivider = {
  width: 1,
  height: 36,
  background: "#e2e8f0"
};

const imageStage = {
  position: "relative",
  flex: "0 1 460px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
};

const ambientOrb = {
  position: "absolute",
  inset: 20,
  borderRadius: "50%",
  background:
    "radial-gradient(circle, rgba(251, 191, 36, 0.24) 0%, rgba(244, 63, 94, 0.08) 55%, transparent 75%)",
  filter: "blur(24px)",
  pointerEvents: "none"
};

const heroImage = {
  position: "relative",
  zIndex: 1,
  width: "100%",
  maxWidth: 450,
  height: "auto",
  objectFit: "contain"
};
