import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StoreProductCard from "./StoreProductCard";
import ProductGridSkeleton from "./ProductGridSkeleton";
import Reveal from "./Reveal";
import { API_BASE_URL } from "../config/api";

export default function NewArrivalsection() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNewArrivals = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/products/new-arrivals`);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data.slice(0, 4) : []);
      } catch (err) {
        console.error("New arrivals error:", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNewArrivals();
  }, []);

  return (
    <section style={section}>
      <Reveal>
        <div style={headerRow}>
          <div>
            <p style={eyebrow}>FRESH THIS SEASON</p>
            <h2 style={heading}>New Arrivals</h2>
          </div>
          <Link to="/new-arrivals" className="ecom-btn-outline" style={viewAllLink}>
            See All New Arrivals →
          </Link>
        </div>
      </Reveal>

      {loading ? (
        <ProductGridSkeleton count={4} />
      ) : (
        <div style={grid}>
          {products.map((p, idx) => (
            <StoreProductCard
              key={p.id || p._id}
              product={p}
              badgeText="NEW"
              badgeTone="red"
              index={idx}
            />
          ))}
        </div>
      )}
    </section>
  );
}

const section = {
  padding: "28px 0"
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
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: "1px",
  color: "var(--accent)"
};

const heading = {
  margin: "4px 0 0",
  fontSize: 26,
  fontWeight: 800,
  color: "#111827"
};

const viewAllLink = {
  textDecoration: "none",
  fontSize: 13.5
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
  gap: 20
};
