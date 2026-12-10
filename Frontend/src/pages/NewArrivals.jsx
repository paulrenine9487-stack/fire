import React, { useEffect, useState } from "react";
import Reviews from "../components/Reviews";
import NewsLetter from "../components/NewsLetter";
import StoreProductCard from "../components/StoreProductCard";
import ProductGridSkeleton from "../components/ProductGridSkeleton";
import { API_BASE_URL } from "../config/api";

export default function NewArrivals() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNewArrivals = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/products/new-arrivals`);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("New arrivals fetch error:", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNewArrivals();
  }, []);

  if (loading) {
    return <h2 style={{ padding: 40 }}>Loading new arrivals...</h2>;
  }

  return (
    <div style={page}>
      <div style={banner}>
        <p style={eyebrow}>2026 FESTIVE DROPS</p>
        <h1 style={{ margin: "4px 0 8px", fontSize: 30, fontWeight: 800 }}>New Arrivals</h1>
        <p style={{ margin: 0, color: "#6b7280", fontSize: 15 }}>
          Latest celebration packs, fountains, and multi-shot fireworks straight from Sivakasi.
        </p>
      </div>

      {loading ? (
        <ProductGridSkeleton count={6} />
      ) : products.length === 0 ? (
        <p>No new arrival products available</p>
      ) : (
        <div style={grid}>
          {products.map((product, idx) => (
            <StoreProductCard
              key={product.id || product._id}
              product={product}
              badgeText="NEW"
              badgeTone="red"
              index={idx}
            />
          ))}
        </div>
      )}

      <Reviews />
      <NewsLetter />
    </div>
  );
}

const page = {
  padding: "28px 0",
  minHeight: "80vh"
};

const banner = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 16,
  padding: "24px 28px",
  marginBottom: 24
};

const eyebrow = {
  margin: 0,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: "1px",
  color: "#e11d48"
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(235px, 1fr))",
  gap: 20,
  marginBottom: 32
};
