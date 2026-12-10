import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiShoppingBag, FiTrash2, FiCreditCard, FiShield } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { triggerClickRipple } from "../utils/clickRipple";
import { API_BASE_URL } from "../config/api";

function loadRazorpaySdk() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [rzpTestModal, setRzpTestModal] = useState(null);
  const [testMethod, setTestMethod] = useState("UPI / QR");
  const navigate = useNavigate();
  const { user, refreshCart, showToast } = useAuth();
  const { settings } = useSiteSettings();
  const payment = settings.payment;

  const loadCart = useCallback(async () => {
    try {
      if (!user?.id) {
        setCart([]);
        setLoading(false);
        return;
      }

      const res = await fetch(`${API_BASE_URL}/api/cart/${user.id}`);
      const data = await res.json();
      setCart(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Cart load error:", err);
      setCart([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const removeItem = async (cartId) => {
    try {
      await fetch(`${API_BASE_URL}/api/cart/${cartId}`, {
        method: "DELETE"
      });
      setCart((prev) => prev.filter((item) => item._id !== cartId));
      await refreshCart(user);
    } catch (err) {
      console.error(err);
      alert("Failed to remove item");
    }
  };

  const updateQty = async (cartId, newQty) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/cart/${cartId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qty: newQty })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to update qty");
        return;
      }

      if (data.message && data.message.toLowerCase().includes("removed")) {
        setCart((prev) => prev.filter((item) => item._id !== cartId));
      } else if (data.item) {
        setCart((prev) => prev.map((it) => (it._id === cartId ? data.item : it)));
      } else {
        setCart((prev) =>
          prev.map((it) => (it._id === cartId ? { ...it, qty: newQty } : it))
        );
      }
      await refreshCart(user);
    } catch (err) {
      console.error(err);
      alert("Failed to update quantity");
    }
  };

  const total = cart.reduce(
    (sum, item) => sum + (item.productId?.price || 0) * (item.qty || 1),
    0
  );
  const totalItems = cart.reduce((sum, item) => sum + (item.qty || 1), 0);

  const finalizeOrder = async (paymentMethod, extra = {}) => {
    const res = await fetch(`${API_BASE_URL}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user?.id,
        products: cart,
        total,
        paymentMethod,
        ...extra
      })
    });

    if (!res.ok) {
      alert("Order failed. Try again.");
      return;
    }

    setCart([]);
    await refreshCart(user);
    showToast("✓ Order placed successfully!");
    navigate("/add-review");
  };

  const placeOrder = async (paymentMethod) => {
    if (cart.length === 0) {
      alert("Cart is empty");
      return;
    }

    if (paymentMethod === "UPI") {
      const upiId = payment?.upiId || "8807406815@axisbank";
      const merchantName = payment?.merchantName || "SARATHKUMAR R";
      const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${total}&cu=INR`;
      window.open(upiUrl, "_blank");
    }

    try {
      await finalizeOrder(paymentMethod);
    } catch (err) {
      console.error("Order error:", err);
      alert("Order failed. Try again.");
    }
  };

  const handleRazorpayCheckout = async () => {
    if (cart.length === 0) return;
    setPaying(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/payment/razorpay/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total })
      });
      const orderData = await res.json();

      if (!res.ok) {
        alert(orderData.message || "Could not start Razorpay checkout");
        setPaying(false);
        return;
      }

      if (orderData.mode === "test_simulator") {
        setPaying(false);
        setRzpTestModal(orderData);
        return;
      }

      const loaded = await loadRazorpaySdk();
      if (!loaded) {
        alert("Unable to load Razorpay Checkout SDK. Check network access.");
        setPaying(false);
        return;
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: orderData.merchantName || "Deeksha Crackers",
        description: `Order for ${totalItems} item(s)`,
        order_id: orderData.orderId,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.phone || ""
        },
        theme: {
          color: orderData.themeColor || "#be123c"
        },
        handler: async (response) => {
          const verifyRes = await fetch(`${API_BASE_URL}/api/payment/razorpay/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...response,
              mode: orderData.mode
            })
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok || !verifyData.verified) {
            alert(verifyData.message || "Payment verification failed");
            return;
          }
          await finalizeOrder("Razorpay", {
            paymentId: verifyData.paymentId,
            razorpayOrderId: verifyData.orderId
          });
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
      setPaying(false);
    } catch (err) {
      console.error("Razorpay error:", err);
      setPaying(false);
      alert("Razorpay checkout failed.");
    }
  };

  const confirmTestRazorpay = async () => {
    if (!rzpTestModal) return;
    setPaying(true);
    try {
      const verifyRes = await fetch(`${API_BASE_URL}/api/payment/razorpay/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: rzpTestModal.orderId,
          razorpay_payment_id: `pay_test_${Date.now()}`,
          mode: "test_simulator"
        })
      });
      const verifyData = await verifyRes.json();
      setRzpTestModal(null);
      setPaying(false);
      if (verifyData.verified) {
        await finalizeOrder(`Razorpay (${testMethod})`, {
          paymentId: verifyData.paymentId,
          razorpayOrderId: verifyData.orderId
        });
      }
    } catch {
      setPaying(false);
      alert("Test payment failed");
    }
  };

  return (
    <div style={page}>
      <div style={headerRow}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Shopping Cart</h1>
          <p style={{ margin: "4px 0 0", color: "#6b7280", fontSize: 14 }}>
            {totalItems} item{totalItems === 1 ? "" : "s"} in your festive bag
          </p>
        </div>
        <Link to="/products" style={shopMoreLink}>← Continue Shopping</Link>
      </div>

      {loading && <p>Loading cart...</p>}

      {!loading && cart.length === 0 && (
        <div style={emptyCard}>
          <div style={{ marginBottom: 12, color: "#64748b" }}>
            <FiShoppingBag size={42} />
          </div>
          <h3 style={{ margin: "0 0 8px" }}>Your cart is empty</h3>
          <p style={{ margin: "0 0 18px", color: "#6b7280" }}>
            Explore our Sivakasi gift boxes, sparklers, and rockets to start your order.
          </p>
          <Link to="/products" style={shopBtn}>Browse Crackers</Link>
        </div>
      )}

      {cart.length > 0 && (
        <div className="ecom-two-col" style={checkoutGrid}>
          <div style={itemsCard}>
            {cart.map((item) => (
              <div key={item._id} style={row}>
                <div style={thumbBox}>
                  {item.productId?.image && (
                    <img
                      src={item.productId.image}
                      alt={item.productId.name}
                      className="blend-art"
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11.5, color: "#6b7280", fontWeight: 600 }}>
                    {item.productId?.category}
                  </div>
                  <h4 style={{ margin: "2px 0 4px", fontSize: 16 }}>{item.productId?.name}</h4>
                  <div style={{ fontSize: 14, color: "#374151" }}>₹{item.productId?.price} each</div>
                </div>

                <div style={stepper}>
                  <button
                    className="ecom-press"
                    onClick={() => updateQty(item._id, (item.qty || 1) - 1)}
                    style={qtyBtn}
                    aria-label="decrease"
                  >
                    −
                  </button>
                  <div key={item.qty} className="anim-badge-pop" style={{ minWidth: 32, textAlign: "center", fontWeight: 700 }}>
                    {item.qty || 1}
                  </div>
                  <button
                    className="ecom-press"
                    onClick={() => updateQty(item._id, (item.qty || 1) + 1)}
                    style={qtyBtn}
                    aria-label="increase"
                  >
                    +
                  </button>
                </div>

                <div style={{ minWidth: 80, textAlign: "right", fontWeight: 800, fontSize: 16 }}>
                  ₹{(item.productId?.price || 0) * (item.qty || 1)}
                </div>

                <button onClick={() => removeItem(item._id)} style={removeBtn} title="Remove item">
                  <FiTrash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <aside style={summaryCard}>
            <h3 style={{ margin: "0 0 16px", fontSize: 19, fontWeight: 800 }}>Order Summary</h3>

            <div style={summaryRow}>
              <span>Items ({totalItems})</span>
              <span>₹{total}</span>
            </div>
            <div style={summaryRow}>
              <span>Safety Packing</span>
              <span style={{ color: "#059669", fontWeight: 600 }}>FREE</span>
            </div>
            <div style={summaryRow}>
              <span>Delivery</span>
              <span style={{ color: "#059669", fontWeight: 600 }}>FREE</span>
            </div>

            <div style={totalRow}>
              <span>Grand Total</span>
              <span>₹{total}</span>
            </div>

            {payment?.enableRazorpay !== false && (
              <button
                type="button"
                className="ecom-btn-festive"
                disabled={paying}
                onClick={(e) => {
                  triggerClickRipple(e);
                  handleRazorpayCheckout();
                }}
                style={{
                  ...checkoutBtn,
                  background: `linear-gradient(135deg, ${payment?.razorpayThemeColor || "#be123c"}, #0284c7)`
                }}
              >
                <FiCreditCard size={16} />
                <span>{paying ? "Initializing..." : `Pay ₹${total} with Razorpay`}</span>
              </button>
            )}

            {payment?.enableUpi !== false && (
              <button
                type="button"
                className="ecom-btn-primary"
                onClick={(e) => {
                  triggerClickRipple(e);
                  placeOrder("UPI");
                }}
                style={upiBtn}
              >
                Pay ₹{total} with Direct UPI
              </button>
            )}

            {payment?.enableCod !== false && (
              <button
                type="button"
                className="ecom-btn-outline"
                onClick={(e) => {
                  triggerClickRipple(e);
                  placeOrder("Cash on Delivery");
                }}
                style={codBtn}
              >
                Place Order (Cash on Delivery)
              </button>
            )}
          </aside>
        </div>
      )}

      {/* RAZORPAY TEST MODE SIMULATOR MODAL */}
      {rzpTestModal && (
        <div className="anim-modal-overlay" style={modalOverlay} onClick={() => setRzpTestModal(null)}>
          <div className="anim-modal-box" style={rzpModal} onClick={(e) => e.stopPropagation()}>
            <div style={{ ...rzpHeader, background: rzpTestModal.themeColor || "#be123c" }}>
              <div>
                <div style={{ fontSize: 11, opacity: 0.85, letterSpacing: "0.6px" }}>
                  RAZORPAY TEST CHECKOUT
                </div>
                <div style={{ fontSize: 18, fontWeight: 800 }}>{rzpTestModal.merchantName}</div>
              </div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>₹{total}</div>
            </div>

            <div style={{ padding: 20 }}>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 12 }}>
                Order ID: {rzpTestModal.orderId}
              </div>

              <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 8 }}>
                Select Payment Method
              </div>
              <div style={{ display: "grid", gap: 8, marginBottom: 18 }}>
                {["UPI / QR", "Debit / Credit Card", "Netbanking"].map((m) => (
                  <label key={m} style={methodRow}>
                    <input
                      type="radio"
                      name="rzpMethod"
                      checked={testMethod === m}
                      onChange={() => setTestMethod(m)}
                    />
                    <span>{m}</span>
                  </label>
                ))}
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="button"
                  className="ecom-btn-festive"
                  style={{ flex: 1, borderRadius: 10 }}
                  onClick={confirmTestRazorpay}
                  disabled={paying}
                >
                  {paying ? "Verifying..." : `Pay ₹${total}`}
                </button>
                <button
                  type="button"
                  className="ecom-btn-outline"
                  style={{ borderRadius: 10 }}
                  onClick={() => setRzpTestModal(null)}
                >
                  Cancel
                </button>
              </div>

              <div style={secureNote}>
                <FiShield size={13} />
                <span>Simulated Razorpay Test Mode • Add live keys in Admin &gt; Payment</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const page = { padding: "28px 0 48px", minHeight: "75vh" };

const headerRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 12,
  marginBottom: 24
};

const emptyCard = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 18,
  padding: "48px 24px",
  textAlign: "center"
};

const checkoutGrid = {
  display: "grid",
  gridTemplateColumns: "1fr 360px",
  gap: 24,
  alignItems: "start"
};

const itemsCard = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 16,
  padding: "8px 20px"
};

const row = {
  display: "flex",
  alignItems: "center",
  gap: 16,
  borderBottom: "1px solid #f3f4f6",
  padding: "16px 0",
  flexWrap: "wrap"
};

const thumbBox = {
  width: 76,
  height: 76,
  background: "#f8fafc",
  borderRadius: 12,
  padding: 6,
  flexShrink: 0
};

const stepper = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #d1d5db",
  borderRadius: 8,
  overflow: "hidden"
};

const qtyBtn = {
  width: 32,
  height: 32,
  border: "none",
  background: "#f9fafb",
  cursor: "pointer",
  fontSize: 17,
  fontWeight: 600
};

const removeBtn = {
  background: "#fef2f2",
  border: "1px solid #fecaca",
  color: "#dc2626",
  borderRadius: 8,
  width: 32,
  height: 32,
  cursor: "pointer"
};

const summaryCard = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 16,
  padding: 22
};

const summaryRow = {
  display: "flex",
  justifyContent: "space-between",
  fontSize: 14,
  color: "#4b5563",
  marginBottom: 10
};

const totalRow = {
  display: "flex",
  justifyContent: "space-between",
  fontSize: 19,
  fontWeight: 800,
  color: "#111827",
  borderTop: "1px solid #e5e7eb",
  paddingTop: 14,
  margin: "14px 0 18px"
};

const checkoutBtn = {
  width: "100%",
  borderRadius: 12,
  marginBottom: 10,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8
};

const upiBtn = {
  width: "100%",
  borderRadius: 12,
  marginBottom: 10
};

const codBtn = {
  width: "100%",
  borderRadius: 12,
  padding: "12px 20px"
};

const shopMoreLink = {
  textDecoration: "none",
  color: "#111827",
  fontWeight: 600,
  fontSize: 14
};

const shopBtn = {
  display: "inline-block",
  padding: "11px 24px",
  background: "#111827",
  color: "#fff",
  borderRadius: 999,
  textDecoration: "none",
  fontWeight: 700
};

const modalOverlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(15, 23, 42, 0.55)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 3000,
  padding: 16
};

const rzpModal = {
  width: "100%",
  maxWidth: 380,
  background: "#fff",
  borderRadius: 16,
  overflow: "hidden",
  boxShadow: "0 24px 60px rgba(0,0,0,0.3)"
};

const rzpHeader = {
  color: "#fff",
  padding: "18px 20px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
};

const methodRow = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "10px 12px",
  border: "1px solid #e2e8f0",
  borderRadius: 10,
  fontSize: 14,
  fontWeight: 600,
  cursor: "pointer"
};

const secureNote = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  marginTop: 14,
  fontSize: 11.5,
  color: "#64748b"
};
