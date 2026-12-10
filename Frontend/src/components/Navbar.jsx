import { NavLink, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { FiSearch, FiShoppingBag, FiUser, FiLogOut, FiPhone } from "react-icons/fi";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { API_BASE_URL } from "../config/api";

export default function Navbar() {
  const [search, setSearch] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  const { user, cartCount, logout, handleProductClick, openAuthModal } = useAuth();
  const { settings } = useSiteSettings();
  const { announcementText, phone, goldColor } = settings.appearance;

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/products`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setProducts(data);
      })
      .catch(() => setProducts([]));
  }, []);

  const suggestions = isFocused
    ? search.trim() === ""
      ? products.slice(0, 5)
      : products
          .filter((p) => String(p.name || "").toLowerCase().includes(search.toLowerCase()))
          .slice(0, 6)
    : [];

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    navigate(`/products?search=${encodeURIComponent(search)}`);
    setSearch("");
    setIsFocused(false);
  };

  const handleCartIconClick = (e) => {
    if (!user) {
      e.preventDefault();
      openAuthModal({
        mode: "login",
        message: "Please login or sign up to view your shopping cart.",
        redirectTo: "/cart"
      });
    }
  };

  return (
    <header style={headerWrap}>
      <div style={topBar}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          {announcementText || "Direct Sivakasi Wholesale Prices"} &nbsp;•&nbsp;
          <FiPhone size={12} />
          Order Helpline:
        </span>
        <a
          href={`tel:${String(phone || "+918807406815").replace(/\s+/g, "")}`}
          style={{ ...callLink, color: goldColor || "#fbbf24" }}
        >
          {phone || "+91 8807406815"}
        </a>
      </div>

      <nav style={nav}>
        <div style={navInner}>
          <div style={leftCluster}>
            <Logo />

            <div style={menu}>
              <NavLink to="/" end style={navLink}>Home</NavLink>
              <NavLink to="/products" style={navLink}>Shop All</NavLink>
              <NavLink to="/new-arrivals" style={navLink}>New Arrivals</NavLink>
              {String(user?.role || "").toLowerCase() === "admin" && (
                <NavLink to="/admin" style={navLink}>Admin</NavLink>
              )}
            </div>
          </div>

          <div style={rightBox}>
            <div style={searchWrapper}>
              <form onSubmit={handleSearch} style={searchForm}>
                <FiSearch size={15} color="#6b7280" style={{ flexShrink: 0, marginRight: 8 }} />
                <input
                  type="text"
                  placeholder="Search crackers, gift boxes, rockets..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setTimeout(() => setIsFocused(false), 150)}
                  style={searchInput}
                />
              </form>

              {suggestions.length > 0 && (
                <div className="anim-dropdown" style={suggestionsBox}>
                  {suggestions.map((p) => (
                    <div
                      key={p.id || p._id}
                      style={suggestion}
                      onMouseDown={(e) => {
                        setSearch("");
                        setIsFocused(false);
                        handleProductClick(e, p);
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {p.image && (
                          <img
                            src={p.image}
                            alt={p.name}
                            className="blend-art"
                            style={{ width: 32, height: 32, objectFit: "contain", borderRadius: 6 }}
                          />
                        )}
                        <span style={{ fontWeight: 500 }}>{p.name}</span>
                      </div>
                      <span style={{ fontWeight: 700, color: "#111827" }}>₹{p.price}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={icons}>
              <Link
                to="/cart"
                onClick={handleCartIconClick}
                className="ecom-press"
                style={cartPill}
                title="Shopping Cart"
              >
                <FiShoppingBag size={16} />
                <span style={{ fontSize: 13, fontWeight: 600 }}>Cart</span>
                {user && cartCount > 0 && (
                  <span key={cartCount} className="anim-badge-pop" style={cartBadge}>
                    {cartCount}
                  </span>
                )}
              </Link>

              {user ? (
                <div style={userGroup}>
                  <span style={userLabel}>
                    <FiUser size={13} />
                    {user.name || user.email}
                  </span>
                  <button type="button" onClick={logout} className="ecom-press" style={logoutBtn}>
                    <FiLogOut size={13} />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div style={authButtons}>
                  <Link to="/login" className="ecom-press" style={loginBtn}>Login</Link>
                  <Link to="/register" className="ecom-press" style={signupBtn}>Sign Up</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

const headerWrap = {
  position: "sticky",
  top: 0,
  zIndex: 500,
  boxShadow: "0 1px 12px rgba(15, 23, 42, 0.05)"
};

const topBar = {
  background: "#0f172a",
  color: "#f8fafc",
  textAlign: "center",
  fontSize: 12.5,
  padding: "7px 12px",
  letterSpacing: "0.2px"
};

const callLink = {
  color: "#fbbf24",
  marginLeft: 6,
  textDecoration: "none",
  fontWeight: 700
};

const nav = {
  background: "rgba(255, 255, 255, 0.96)",
  backdropFilter: "blur(12px)",
  borderBottom: "1px solid #e5e7eb"
};

const navInner = {
  maxWidth: 1400,
  margin: "0 auto",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: 16,
  padding: "12px 24px"
};

const leftCluster = {
  display: "flex",
  alignItems: "center",
  gap: 32,
  flexWrap: "wrap"
};

const menu = {
  display: "flex",
  gap: 22,
  fontWeight: 600,
  fontSize: 14.5
};

const navLink = ({ isActive }) => ({
  textDecoration: "none",
  color: isActive ? "var(--accent)" : "#374151",
  borderBottom: isActive ? "2px solid var(--accent)" : "2px solid transparent",
  paddingBottom: 4,
  transition: "color 0.15s ease"
});

const rightBox = {
  display: "flex",
  alignItems: "center",
  gap: 14,
  flexWrap: "wrap"
};

const searchWrapper = {
  position: "relative",
  width: 280
};

const searchForm = {
  display: "flex",
  alignItems: "center",
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: 999,
  padding: "0 14px"
};

const searchInput = {
  width: "100%",
  padding: "9px 0",
  border: "none",
  background: "transparent",
  outline: "none",
  fontSize: 13.5,
  color: "#111827"
};

const suggestionsBox = {
  position: "absolute",
  top: 44,
  left: 0,
  right: 0,
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 12,
  boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
  overflow: "hidden",
  zIndex: 100
};

const suggestion = {
  padding: "10px 14px",
  cursor: "pointer",
  borderBottom: "1px solid #f3f4f6",
  fontSize: 13.5,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 10
};

const icons = {
  display: "flex",
  alignItems: "center",
  gap: 10
};

const cartPill = {
  position: "relative",
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  padding: "8px 14px",
  borderRadius: 999,
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  textDecoration: "none",
  cursor: "pointer",
  color: "#111827"
};

const cartBadge = {
  background: "var(--accent)",
  color: "#fff",
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 700,
  minWidth: 19,
  height: 19,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0 5px"
};

const authButtons = {
  display: "flex",
  alignItems: "center",
  gap: 8
};

const loginBtn = {
  textDecoration: "none",
  color: "var(--primary)",
  border: "1px solid #d1d5db",
  padding: "8px 16px",
  borderRadius: 999,
  fontSize: 13,
  fontWeight: 600,
  background: "#fff"
};

const signupBtn = {
  textDecoration: "none",
  background: "var(--primary)",
  color: "#fff",
  padding: "8px 16px",
  borderRadius: 999,
  fontSize: 13,
  fontWeight: 600
};

const userGroup = {
  display: "flex",
  alignItems: "center",
  gap: 8
};

const userLabel = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  fontSize: 13,
  fontWeight: 600,
  color: "#334155",
  background: "#f1f5f9",
  padding: "7px 12px",
  borderRadius: 999
};

const logoutBtn = {
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  padding: "7px 12px",
  borderRadius: 999,
  border: "1px solid #fecaca",
  background: "#fef2f2",
  color: "#b91c1c",
  cursor: "pointer",
  fontSize: 12.5,
  fontWeight: 600
};
