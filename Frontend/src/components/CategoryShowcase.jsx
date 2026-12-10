import { Link } from "react-router-dom";
import { FiAward, FiShield, FiPackage, FiCreditCard, FiArrowRight } from "react-icons/fi";
import Reveal from "./Reveal";
import { triggerClickRipple } from "../utils/clickRipple";

const CATEGORIES = [
  { name: "Gift Box", subtitle: "Family & Party Packs", image: "/images/50 item.png" },
  { name: "Sparklers", subtitle: "Gold & Magic Pops", image: "/images/sparkler.png" },
  { name: "Flower Pots", subtitle: "Colorful Fountains", image: "/images/flowerpot.png" },
  { name: "Rockets", subtitle: "High Sky Bursts", image: "/images/rocket3.png" },
  { name: "Fancy Chakars", subtitle: "Ground Spinners", image: "/images/wire chakkar.png" },
  { name: "Wala", subtitle: "Celebration Garlands", image: "/images/5000 wala.png" }
];

const BENEFITS = [
  { Icon: FiAward, title: "Direct Sivakasi Prices", desc: "Factory-direct rates with festive savings" },
  { Icon: FiShield, title: "100% Certified Safe", desc: "Tested green-cracker assortments" },
  { Icon: FiPackage, title: "Moisture-Proof Packing", desc: "Heavy-duty multi-layer safety boxes" },
  { Icon: FiCreditCard, title: "Easy UPI & COD", desc: "Fast checkout with instant confirmation" }
];

export default function CategoryShowcase() {
  return (
    <>
      <section style={trustGrid}>
        {BENEFITS.map((item, idx) => (
          <Reveal key={item.title} delay={idx * 70}>
            <div style={trustItem}>
              <span style={trustIcon}>
                <item.Icon size={20} color="#92400e" />
              </span>
              <div>
                <div style={trustTitle}>{item.title}</div>
                <div style={trustDesc}>{item.desc}</div>
              </div>
            </div>
          </Reveal>
        ))}
      </section>

      <section style={section}>
        <Reveal>
          <div style={headerRow}>
            <div>
              <p style={eyebrow}>BROWSE COLLECTIONS</p>
              <h2 style={heading}>Shop by Category</h2>
            </div>
            <Link
              to="/products"
              className="ecom-btn-outline"
              style={viewAllLink}
              onClick={triggerClickRipple}
            >
              <span>View All Products</span>
              <FiArrowRight size={14} />
            </Link>
          </div>
        </Reveal>

        <div style={catGrid}>
          {CATEGORIES.map((cat, idx) => (
            <Reveal key={cat.name} delay={idx * 60}>
              <Link
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className="ecom-card ecom-press"
                style={catCard}
                onClick={triggerClickRipple}
              >
                <div style={catImgBox}>
                  <img src={cat.image} alt={cat.name} className="blend-art" style={catImg} />
                </div>
                <div style={catName}>{cat.name}</div>
                <div style={catSub}>{cat.subtitle}</div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}

const trustGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: 14,
  margin: "28px 0"
};

const trustItem = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: 14,
  padding: "16px 18px",
  display: "flex",
  alignItems: "center",
  gap: 14,
  boxShadow: "0 1px 4px rgba(15, 23, 42, 0.03)"
};

const trustIcon = {
  width: 42,
  height: 42,
  borderRadius: 11,
  background: "#fef3c7",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0
};

const trustTitle = {
  fontWeight: 700,
  fontSize: 14,
  color: "#0f172a"
};

const trustDesc = {
  fontSize: 12.5,
  color: "#64748b",
  marginTop: 2
};

const section = {
  padding: "24px 0"
};

const headerRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-end",
  flexWrap: "wrap",
  gap: 12,
  marginBottom: 18
};

const eyebrow = {
  margin: 0,
  fontSize: 11.5,
  fontWeight: 700,
  letterSpacing: "1px",
  color: "var(--accent)"
};

const heading = {
  margin: "4px 0 0",
  fontSize: 26,
  fontWeight: 800,
  color: "#0f172a",
  letterSpacing: "-0.01em"
};

const viewAllLink = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  textDecoration: "none",
  fontSize: 13.5
};

const catGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
  gap: 16
};

const catCard = {
  textDecoration: "none",
  textAlign: "center",
  alignItems: "center",
  padding: 16
};

const catImgBox = {
  width: "100%",
  height: 110,
  background: "#f8fafc",
  borderRadius: 12,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: 10
};

const catImg = {
  width: "80%",
  height: "80%",
  objectFit: "contain"
};

const catName = {
  fontWeight: 700,
  fontSize: 15,
  color: "#0f172a"
};

const catSub = {
  fontSize: 12,
  color: "#64748b",
  marginTop: 3
};
