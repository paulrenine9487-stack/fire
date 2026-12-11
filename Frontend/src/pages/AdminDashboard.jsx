import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiGrid,
  FiPlusCircle,
  FiPackage,
  FiShoppingCart,
  FiGlobe,
  FiCreditCard,
  FiMail,
  FiSliders,
  FiExternalLink,
  FiLogOut
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { analyzeSeo } from "../utils/seoAnalyzer";
import { API_BASE_URL } from "../config/api";
import AdminProductsPanel from "../components/admin/AdminProductsPanel";
import {
  AdminSeoPanel,
  AdminPaymentPanel,
  AdminSmtpPanel,
  AdminAppearancePanel
} from "../components/admin/AdminSettingsPanels";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", Icon: FiGrid },
  { id: "add-product", label: "Add Product", Icon: FiPlusCircle },
  { id: "products", label: "Products", Icon: FiPackage },
  { id: "orders", label: "Orders", Icon: FiShoppingCart },
  { id: "seo", label: "SEO", Icon: FiGlobe },
  { id: "payment", label: "Payment", Icon: FiCreditCard },
  { id: "smtp", label: "SMTP", Icon: FiMail },
  { id: "settings", label: "Settings", Icon: FiSliders }
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, token, logout } = useAuth();
  const { settings, reloadSettings, applySectionUpdate } = useSiteSettings();
  const [saveBanner, setSaveBanner] = useState("");

  const [activeTab, setActiveTab] = useState("overview");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    productsCount: 0,
    ordersCount: 0,
    totalRevenue: 0,
    usersCount: 0,
    subscribersCount: 0,
    reviewsCount: 0
  });
  const [adminSettings, setAdminSettings] = useState(null);
  const [savingSection, setSavingSection] = useState(false);

  useEffect(() => {
    if (!user || String(user?.role || "").toLowerCase() !== "admin") {
      navigate("/login");
    }
  }, [navigate, user]);

  const loadProducts = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/products`);
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setProducts([]);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        setOrders([]);
        return;
      }
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      setOrders([]);
    }
  }, [token]);

  const loadAdminBundle = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/settings/admin`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.settings) setAdminSettings(data.settings);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      console.error("Failed loading admin settings:", err);
    }
  }, [token]);

  useEffect(() => {
    loadProducts();
    loadOrders();
    loadAdminBundle();
  }, [loadProducts, loadOrders, loadAdminBundle]);

  const saveSettingsSection = async (section, payload) => {
    setSavingSection(true);
    setSaveBanner("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/settings/${section}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to save settings");
        return;
      }

      setAdminSettings((prev) => ({
        ...(prev || {}),
        [section]: data.data
      }));

      if (section !== "smtp") {
        applySectionUpdate(section, data.data);
      }
      await reloadSettings();
      setSaveBanner(data.message || "Settings updated and applied to storefront!");
    } catch {
      alert("Server error saving settings");
    } finally {
      setSavingSection(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => ((o.id || o._id) === orderId ? { ...o, status } : o))
        );
      } else {
        const data = await res.json();
        alert(data.message || "Failed to update status");
      }
    } catch {
      alert("Failed to update status");
    }
  };

  const currentTabTitle = NAV_ITEMS.find((t) => t.id === activeTab)?.label || "Overview";

  return (
    <div style={shell}>
      {/* LEFT SIDEBAR */}
      <aside style={sidebar}>
        <div style={brandBlock}>
          <div style={brandMark}>D</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: "#fff" }}>
              {settings.appearance.brandName || "DEEKSHA"}
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>Admin Console</div>
          </div>
        </div>

        <nav style={navList}>
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                style={active ? navItemActive : navItem}
              >
                <item.Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={sidebarFooter}>
          <Link to="/" style={storeLink}>
            <FiExternalLink size={15} />
            <span>View Storefront</span>
          </Link>
          <button type="button" onClick={logout} style={logoutBtn}>
            <FiLogOut size={15} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div style={mainWrap}>
        <header style={topHeader}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: "#0f172a" }}>
              {currentTabTitle}
            </h1>
            <p style={{ margin: "3px 0 0", fontSize: 13, color: "#64748b" }}>
              Signed in as {user?.email}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("add-product")}
            style={quickAddBtn}
          >
            <FiPlusCircle size={15} />
            <span>New Product</span>
          </button>
        </header>

        <div style={contentArea}>
          {saveBanner && (
            <div style={updateToastBanner}>
              <span>✓ {saveBanner}</span>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <Link to="/" style={viewStoreInlineBtn}>
                  View Updated Storefront →
                </Link>
                <button
                  type="button"
                  onClick={() => setSaveBanner("")}
                  style={dismissBannerBtn}
                >
                  ✕
                </button>
              </div>
            </div>
          )}
          {activeTab === "overview" && (
            <>
              <div style={kpiGrid}>
                {[
                  { label: "Total Products", value: products.length || stats.productsCount },
                  { label: "Total Orders", value: orders.length || stats.ordersCount },
                  { label: "Revenue", value: `₹${stats.totalRevenue.toLocaleString()}` },
                  {
                    label: "SEO Score",
                    value: `${analyzeSeo(adminSettings?.seo || settings.seo, products).score}/100`
                  },
                  { label: "Subscribers", value: stats.subscribersCount },
                  { label: "Customers", value: stats.usersCount }
                ].map((k) => (
                  <div key={k.label} style={kpiCard}>
                    <div style={kpiLabel}>{k.label}</div>
                    <div style={kpiValue}>{k.value}</div>
                  </div>
                ))}
              </div>

              <div style={card}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
                  <h3 style={{ margin: 0, fontSize: 17 }}>Recent Orders</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    style={linkBtn}
                  >
                    Manage All Orders →
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p style={{ color: "#64748b", fontSize: 14 }}>No orders placed yet.</p>
                ) : (
                  orders.slice(0, 5).map((o) => (
                    <div key={o.id || o._id} style={orderRow}>
                      <div>
                        <strong>Order #{o.id || o._id}</strong>
                        <div style={{ fontSize: 12.5, color: "#64748b" }}>
                          {o.paymentMethod} • {o.products?.length || 0} item(s)
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontWeight: 700 }}>₹{o.total}</div>
                        <span style={statusChip}>{o.status}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {(activeTab === "add-product" || activeTab === "products") && (
            <AdminProductsPanel
              mode={activeTab}
              products={products}
              token={token}
              onProductsChanged={async () => {
                await loadProducts();
                await loadAdminBundle();
              }}
              onSwitchTab={setActiveTab}
            />
          )}

          {activeTab === "orders" && (
            <div style={card}>
              <h3 style={{ margin: "0 0 16px", fontSize: 18 }}>
                Customer Orders ({orders.length})
              </h3>
              {orders.length === 0 ? (
                <p style={{ color: "#64748b" }}>No orders placed yet.</p>
              ) : (
                orders.map((o) => (
                  <div key={o.id || o._id} style={orderRow}>
                    <div>
                      <strong>Order #{o.id || o._id}</strong>
                      <div style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>
                        {o.products?.map((item, idx) => (
                          <span key={idx} style={{ marginRight: 10 }}>
                            {item.name} × {item.qty}
                          </span>
                        ))}
                      </div>
                      <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                        Payment: {o.paymentMethod} • Total: ₹{o.total}
                        {o.paymentId ? ` • Txn: ${o.paymentId}` : ""}
                      </div>
                    </div>

                    <select
                      value={o.status || "Placed"}
                      onChange={(e) => updateOrderStatus(o.id || o._id, e.target.value)}
                      style={statusSelect}
                    >
                      {["Placed", "Packed", "Shipped", "Delivered", "Cancelled"].map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "seo" && adminSettings?.seo && (
            <AdminSeoPanel
              initialSeo={adminSettings.seo}
              products={products}
              onSave={saveSettingsSection}
              saving={savingSection}
            />
          )}

          {activeTab === "payment" && adminSettings?.payment && (
            <AdminPaymentPanel
              initialPayment={adminSettings.payment}
              onSave={saveSettingsSection}
              saving={savingSection}
            />
          )}

          {activeTab === "smtp" && adminSettings?.smtp && (
            <AdminSmtpPanel
              initialSmtp={adminSettings.smtp}
              token={token}
              onSave={saveSettingsSection}
              saving={savingSection}
            />
          )}

          {activeTab === "settings" && adminSettings?.appearance && (
            <AdminAppearancePanel
              initialAppearance={adminSettings.appearance}
              onSave={saveSettingsSection}
              saving={savingSection}
            />
          )}
        </div>
      </div>
    </div>
  );
}

const shell = {
  minHeight: "100vh",
  display: "flex",
  background: "#f8fafc"
};

const sidebar = {
  width: 255,
  background: "#0f172a",
  color: "#e2e8f0",
  display: "flex",
  flexDirection: "column",
  padding: "22px 16px",
  flexShrink: 0,
  position: "sticky",
  top: 0,
  height: "100vh"
};

const brandBlock = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "4px 8px 20px",
  borderBottom: "1px solid rgba(255,255,255,0.08)",
  marginBottom: 16
};

const brandMark = {
  width: 36,
  height: 36,
  borderRadius: 10,
  background: "linear-gradient(135deg, #be123c, #f59e0b)",
  color: "#fff",
  fontWeight: 800,
  fontSize: 17,
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
};

const navList = {
  display: "flex",
  flexDirection: "column",
  gap: 4,
  flex: 1
};

const navItem = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "11px 14px",
  borderRadius: 10,
  border: "none",
  background: "transparent",
  color: "#cbd5e1",
  fontSize: 14,
  fontWeight: 500,
  cursor: "pointer",
  textAlign: "left"
};

const navItemActive = {
  ...navItem,
  background: "linear-gradient(135deg, #be123c, #e11d48)",
  color: "#ffffff",
  fontWeight: 700,
  boxShadow: "0 6px 16px rgba(190, 18, 60, 0.35)"
};

const sidebarFooter = {
  borderTop: "1px solid rgba(255,255,255,0.08)",
  paddingTop: 14,
  display: "flex",
  flexDirection: "column",
  gap: 8
};

const storeLink = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "9px 12px",
  borderRadius: 10,
  background: "rgba(255,255,255,0.06)",
  color: "#f8fafc",
  textDecoration: "none",
  fontSize: 13.5,
  fontWeight: 600
};

const logoutBtn = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "9px 12px",
  borderRadius: 10,
  border: "1px solid rgba(248,113,113,0.3)",
  background: "rgba(239,68,68,0.12)",
  color: "#fca5a5",
  fontSize: 13.5,
  fontWeight: 600,
  cursor: "pointer"
};

const mainWrap = {
  flex: 1,
  minWidth: 0,
  display: "flex",
  flexDirection: "column"
};

const topHeader = {
  background: "#ffffff",
  borderBottom: "1px solid #e2e8f0",
  padding: "18px 32px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 12
};

const quickAddBtn = {
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  padding: "10px 18px",
  borderRadius: 10,
  border: "none",
  background: "#111827",
  color: "#fff",
  fontWeight: 600,
  fontSize: 13.5,
  cursor: "pointer"
};

const contentArea = {
  padding: "26px 32px 48px"
};

const kpiGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
  gap: 16,
  marginBottom: 24
};

const kpiCard = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 14,
  padding: "18px 20px",
  boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)"
};

const kpiLabel = {
  fontSize: 12.5,
  fontWeight: 600,
  color: "#64748b",
  marginBottom: 6
};

const kpiValue = {
  fontSize: 26,
  fontWeight: 800,
  color: "#0f172a"
};

const card = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 16,
  padding: 24,
  boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)"
};

const linkBtn = {
  border: "none",
  background: "none",
  color: "#be123c",
  fontWeight: 700,
  fontSize: 13,
  cursor: "pointer"
};

const orderRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "14px 0",
  borderBottom: "1px solid #f1f5f9",
  gap: 12,
  flexWrap: "wrap"
};

const statusChip = {
  display: "inline-block",
  marginTop: 4,
  fontSize: 11,
  fontWeight: 700,
  background: "#f1f5f9",
  color: "#334155",
  padding: "3px 9px",
  borderRadius: 999
};

const statusSelect = {
  padding: "7px 12px",
  borderRadius: 8,
  border: "1px solid #cbd5e1",
  fontWeight: 600,
  fontSize: 13,
  background: "#fff"
};

const updateToastBanner = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 12,
  background: "#ecfdf5",
  border: "1px solid #a7f3d0",
  color: "#065f46",
  padding: "12px 16px",
  borderRadius: 12,
  fontSize: 14,
  fontWeight: 600,
  marginBottom: 20
};

const viewStoreInlineBtn = {
  textDecoration: "none",
  background: "#059669",
  color: "#fff",
  padding: "6px 14px",
  borderRadius: 8,
  fontSize: 13,
  fontWeight: 700
};

const dismissBannerBtn = {
  border: "none",
  background: "transparent",
  color: "#065f46",
  cursor: "pointer",
  fontSize: 15,
  fontWeight: 700
};
