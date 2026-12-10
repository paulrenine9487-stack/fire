import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { FiCheck, FiStar, FiShoppingBag } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { triggerClickRipple } from "../utils/clickRipple";
import { API_BASE_URL } from "../config/api";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshCart, openAuthModal, showToast } = useAuth();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/products/${id}`);
        if (!res.ok) {
          setProduct(null);
        } else {
          const data = await res.json();
          setProduct(data);
        }
      } catch (err) {
        console.error("Product fetch error:", err);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return <h2 style={{ padding: 40 }}>Loading product...</h2>;
  }

  if (!product) {
    return (
      <div style={{ padding: 40 }}>
        <h2>Product not found</h2>
        <Link to="/products">Back to Products</Link>
      </div>
    );
  }

  const mrp = Math.round((Number(product.price) || 0) * 1.25);

  const handleAdd = async (goToCart) => {
    if (!user) {
      openAuthModal({
        mode: "login",
        message: `Please login or sign up to add "${product.name}" to your cart.`,
        pendingCartProduct: product
      });
      return;
    }

    const res = await fetch(`${API_BASE_URL}/api/cart/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.id,
        productId: product.id || product._id,
        qty
      })
    });

    if (!res.ok) {
      const data = await res.json();
      alert(data.message || "Failed to add to cart");
      return;
    }

    await refreshCart(user);
    if (goToCart) {
      navigate("/cart");
    } else {
      showToast(`✓ Added ${qty} × "${product.name}" to cart`);
    }
  };

  return (
    <div style={container}>
      <div style={breadcrumb}>
        <Link to="/" style={crumbLink}>Home</Link>
        <span>/</span>
        <Link to="/products" style={crumbLink}>Products</Link>
        <span>/</span>
        <span style={{ color: "#111827", fontWeight: 600 }}>{product.name}</span>
      </div>

      <div className="ecom-two-col" style={card}>
        <div style={imgBox}>
          {product.isNewArrival && <span style={newTag}>NEW ARRIVAL</span>}
          {product.image ? (
            <img src={product.image} alt={product.name} className="blend-art" style={img} />
          ) : (
            <div>No Image</div>
          )}
        </div>

        <div style={{ flex: 1 }}>
          <div style={badgeRow}>
            <span style={catPill}>{product.category}</span>
            {product.size && <span style={sizePill}>Size: {product.size}</span>}
            <span style={ratingPill}>
              <FiStar size={13} fill="#f59e0b" color="#f59e0b" />
              <span>4.8 ({product.soldCount || 50}+ sold)</span>
            </span>
          </div>

          <h1 style={{ margin: "10px 0 12px", fontSize: 30, fontWeight: 800 }}>
            {product.name}
          </h1>

          <div style={priceRow}>
            <span style={price}>₹{product.price}</span>
            <span style={mrpStyle}>₹{mrp}</span>
            <span style={saveTag}>Save ₹{mrp - product.price} (20% OFF)</span>
          </div>

          <p style={desc}>
            {product.description ||
              "Authentic Sivakasi celebration crackers manufactured under strict quality and safety standards."}
          </p>

          <div style={qtyRow}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>Quantity:</span>
            <div style={stepper}>
              <button
                type="button"
                className="ecom-press"
                style={stepBtn}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span key={qty} className="anim-badge-pop" style={{ minWidth: 28, textAlign: "center", fontWeight: 700 }}>{qty}</span>
              <button
                type="button"
                className="ecom-press"
                style={stepBtn}
                onClick={() => setQty((q) => q + 1)}
              >
                +
              </button>
            </div>
          </div>

          <div style={btnRow}>
            <button
              type="button"
              className="ecom-btn-outline"
              style={addBtn}
              onClick={(e) => {
                triggerClickRipple(e);
                handleAdd(false);
              }}
            >
              <FiShoppingBag size={15} />
              <span>Add to Cart</span>
            </button>
            <button
              type="button"
              className="ecom-btn-festive"
              style={buyBtn}
              onClick={(e) => {
                triggerClickRipple(e);
                handleAdd(true);
              }}
            >
              Buy Now →
            </button>
          </div>

          <div style={perks}>
            <div style={perkItem}><FiCheck size={14} color="#047857" /> Direct Sivakasi Wholesale Pricing</div>
            <div style={perkItem}><FiCheck size={14} color="#047857" /> Moisture-Resistant Safety Packaging</div>
            <div style={perkItem}><FiCheck size={14} color="#047857" /> UPI & Cash on Delivery Available</div>
          </div>
        </div>
      </div>
    </div>
  );
}

const container = {
  padding: "24px 0 48px"
};

const breadcrumb = {
  display: "flex",
  gap: 8,
  alignItems: "center",
  fontSize: 13.5,
  color: "#6b7280",
  marginBottom: 18
};

const crumbLink = {
  textDecoration: "none",
  color: "#6b7280"
};

const card = {
  display: "grid",
  gridTemplateColumns: "minmax(280px, 440px) 1fr",
  gap: 36,
  background: "#fff",
  border: "1px solid #e5e7eb",
  padding: 32,
  borderRadius: 20,
  boxShadow: "var(--shadow-sm)"
};

const imgBox = {
  position: "relative",
  height: 380,
  background: "#f8fafc",
  borderRadius: 16,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 24
};

const newTag = {
  position: "absolute",
  top: 14,
  left: 14,
  background: "#e11d48",
  color: "#fff",
  padding: "4px 10px",
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 800
};

const img = {
  width: "100%",
  height: "100%",
  objectFit: "contain"
};

const badgeRow = {
  display: "flex",
  gap: 8,
  flexWrap: "wrap",
  alignItems: "center"
};

const catPill = {
  background: "#f3f4f6",
  padding: "4px 10px",
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 600
};

const sizePill = {
  ...catPill,
  textTransform: "capitalize"
};

const ratingPill = {
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  fontSize: 12.5,
  fontWeight: 700,
  color: "#475569"
};

const priceRow = {
  display: "flex",
  alignItems: "baseline",
  gap: 12,
  marginBottom: 16
};

const price = {
  fontSize: 30,
  fontWeight: 800,
  color: "#111827"
};

const mrpStyle = {
  fontSize: 17,
  color: "#9ca3af",
  textDecoration: "line-through"
};

const saveTag = {
  fontSize: 13,
  fontWeight: 700,
  color: "#059669",
  background: "#ecfdf5",
  padding: "3px 9px",
  borderRadius: 6
};

const desc = {
  color: "#4b5563",
  lineHeight: 1.65,
  fontSize: 15,
  marginBottom: 22
};

const qtyRow = {
  display: "flex",
  alignItems: "center",
  gap: 14,
  marginBottom: 22
};

const stepper = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #d1d5db",
  borderRadius: 10,
  overflow: "hidden"
};

const stepBtn = {
  width: 36,
  height: 36,
  border: "none",
  background: "#f9fafb",
  cursor: "pointer",
  fontSize: 18,
  fontWeight: 600
};

const btnRow = {
  display: "flex",
  gap: 12,
  flexWrap: "wrap",
  marginBottom: 24
};

const addBtn = {
  flex: "1 1 160px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  padding: "13px 22px",
  borderRadius: 12,
  fontWeight: 700,
  fontSize: 15
};

const buyBtn = {
  flex: "1 1 160px",
  borderRadius: 12
};

const perks = {
  borderTop: "1px solid #e5e7eb",
  paddingTop: 16,
  display: "grid",
  gap: 8,
  fontSize: 13.5,
  color: "#374151"
};

const perkItem = {
  display: "flex",
  alignItems: "center",
  gap: 8
};
