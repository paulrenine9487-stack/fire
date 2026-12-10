import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StoreProductCard from "./StoreProductCard";
import ProductGridSkeleton from "./ProductGridSkeleton";
import Reveal from "./Reveal";
import { API_BASE_URL } from "../config/api";

export default function TopSelling() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopSelling = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/products/top-selling`);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Top selling error:", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTopSelling();
  }, []);

  return (
    <section style={section}>
      <Reveal>
        <div style={headerRow}>
          <div>
            <p style={eyebrow}>CUSTOMER FAVORITES</p>
            <h2 style={heading}>Top Selling Crackers</h2>
          </div>
          <Link to="/products" className="ecom-btn-outline" style={viewAllLink}>
            Browse Catalog →
          </Link>
        </div>
      </Reveal>

      {loading ? (
        <ProductGridSkeleton count={5} />
      ) : (
        <div style={grid}>
          {products.map((product, idx) => (
            <StoreProductCard
              key={product.id || product._id}
              product={product}
              badgeText="BESTSELLER"
              badgeTone="gold"
              index={idx}
            />
          ))}
        </div>
      )}
    </section>
  );
}

const section = { padding: "28px 0" };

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
  color: "var(--gold)"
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
  gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
  gap: 20
};
