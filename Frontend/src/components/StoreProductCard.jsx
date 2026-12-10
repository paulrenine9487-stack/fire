import { useState } from "react";
import { FiShoppingBag, FiStar, FiEye, FiZap, FiTrendingUp } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useSiteSettings } from "../context/SiteSettingsContext";
import Reveal from "./Reveal";
import { triggerClickRipple } from "../utils/clickRipple";

/**
 * Studio-styled e-commerce product card driven by live Admin appearance settings.
 */
export default function StoreProductCard({ product, badgeText, badgeTone = "red", index = 0 }) {
  const { user, handleProductClick, handleAddToCart } = useAuth();
  const { settings } = useSiteSettings();
  const app = settings.appearance;
  const [adding, setAdding] = useState(false);

  const mrp = Math.round((Number(product.price) || 0) * 1.25);
  const sold = Number(product.soldCount || 0);

  const onAddClick = async (e) => {
    triggerClickRipple(e);
    setAdding(true);
    try {
      await handleAddToCart(e, product);
    } finally {
      setTimeout(() => setAdding(false), 450);
    }
  };

  return (
    <Reveal delay={Math.min(index, 7) * 65}>
      <div
        className="ecom-card"
        style={{
          borderRadius: Number(app.cardRadius) || 20,
          borderColor: app.cardBorderColor || "#e2e8f0",
          boxShadow: "var(--shadow-sm)"
        }}
        onClick={(e) => handleProductClick(e, product)}
      >
        <div style={imgStage}>
          {badgeText && (
            <span
              style={{
                ...badgeBase,
                background:
                  badgeTone === "gold"
                    ? "linear-gradient(135deg, #fef3c7, #fde68a)"
                    : app.accentColor || "#be123c",
                color: badgeTone === "gold" ? "#92400e" : "#ffffff",
                border: badgeTone === "gold" ? "1px solid #fcd34d" : "none"
              }}
            >
              {badgeTone === "gold" ? <FiTrendingUp size={11} /> : <FiZap size={11} />}
              <span>{badgeText}</span>
            </span>
          )}

          <span
            className="ecom-eye-btn"
            title={user ? "View product details" : "Login to view product"}
          >
            <FiEye size={14} />
          </span>

          {product.image ? (
            <img src={product.image} alt={product.name} className="blend-art" style={img} />
          ) : (
            <span style={{ color: "#9ca3af", fontSize: 13 }}>No Image</span>
          )}

          {app.showSizePill !== false && product.size && (
            <span style={sizePill}>{product.size}</span>
          )}

          <span className="ecom-quick-pill">
            <FiEye size={12} />
            <span>{user ? "View Details" : "Login to View"}</span>
          </span>
        </div>

        <div style={infoBody}>
          <div style={metaRow}>
          <span style={categoryTag}>
            <span style={{ ...catDot, background: app.accentColor || "var(--accent)" }} />
            {product.category || "Crackers"}
          </span>
            <span style={ratingText}>
              <FiStar size={12} fill="#f59e0b" color="#f59e0b" />
              <span>4.8{sold > 0 ? ` (${sold})` : ""}</span>
            </span>
          </div>

          <h4 style={title}>{product.name}</h4>

          <div style={priceBox}>
            <div style={priceLeft}>
              <span style={price}>₹{product.price}</span>
              {mrp > product.price && <span style={mrpStyle}>₹{mrp}</span>}
            </div>
            {app.showDiscountBadge !== false && mrp > product.price && (
              <span style={discountTag}>SAVE 20%</span>
            )}
          </div>

          <button
            type="button"
            className="ecom-btn-primary"
            style={addBtn}
            onClick={onAddClick}
            disabled={adding}
          >
            <FiShoppingBag size={14} />
            <span>{adding ? "Adding..." : "Add to Cart"}</span>
          </button>
        </div>
      </div>
    </Reveal>
  );
}

const imgStage = {
  position: "relative",
  height: 184,
  background: "#ffffff",
  border: "1px solid #f1f5f9",
  boxShadow: "inset 0 0 24px rgba(15, 23, 42, 0.03)",
  borderRadius: 14,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 16,
  marginBottom: 14,
  overflow: "hidden"
};

const badgeBase = {
  position: "absolute",
  top: 10,
  left: 10,
  zIndex: 2,
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: "0.5px",
  padding: "4px 9px",
  borderRadius: 999,
  boxShadow: "0 3px 10px rgba(15, 23, 42, 0.1)"
};

const sizePill = {
  position: "absolute",
  bottom: 10,
  left: 10,
  fontSize: 10.5,
  fontWeight: 600,
  textTransform: "capitalize",
  color: "#475569",
  background: "rgba(255, 255, 255, 0.88)",
  border: "1px solid #e2e8f0",
  padding: "2px 8px",
  borderRadius: 999
};

const img = {
  width: "100%",
  height: "100%",
  objectFit: "contain"
};

const infoBody = {
  display: "flex",
  flexDirection: "column",
  flex: 1,
  padding: "0 2px"
};

const metaRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 8,
  marginBottom: 8
};

const categoryTag = {
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  fontSize: 11,
  fontWeight: 600,
  color: "#475569",
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  padding: "3px 9px",
  borderRadius: 999
};

const catDot = {
  width: 6,
  height: 6,
  borderRadius: "50%",
  background: "#be123c"
};

const ratingText = {
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  fontSize: 12,
  fontWeight: 600,
  color: "#475569"
};

const title = {
  margin: "0 0 10px",
  fontSize: 15.5,
  fontWeight: 700,
  color: "#0f172a",
  lineHeight: 1.35,
  minHeight: 42
};

const priceBox = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
  padding: "8px 10px",
  background: "#f8fafc",
  borderRadius: 10,
  marginBottom: 12
};

const priceLeft = {
  display: "flex",
  alignItems: "baseline",
  gap: 7
};

const price = {
  fontSize: 18,
  fontWeight: 800,
  color: "#0f172a"
};

const mrpStyle = {
  fontSize: 12.5,
  color: "#94a3b8",
  textDecoration: "line-through"
};

const discountTag = {
  fontSize: 10.5,
  fontWeight: 800,
  color: "#047857",
  background: "#d1fae5",
  padding: "3px 7px",
  borderRadius: 6,
  letterSpacing: "0.3px"
};

const addBtn = {
  width: "100%",
  marginTop: "auto",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8
};
