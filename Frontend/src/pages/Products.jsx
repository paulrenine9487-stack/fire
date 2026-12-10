import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Reviews from "../components/Reviews";
import NewsLetter from "../components/NewsLetter";
import StoreProductCard from "../components/StoreProductCard";
import ProductGridSkeleton from "../components/ProductGridSkeleton";
import { triggerClickRipple } from "../utils/clickRipple";
import { API_BASE_URL } from "../config/api";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get("category") || "All";
  const [maxPrice, setMaxPrice] = useState(5000);
  const [size, setSize] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  const searchQuery = (searchParams.get("search") || "").toLowerCase();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/products`);
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.products || [];

        const normalized = list.map((p) => ({
          ...p,
          price: Number(p.price) || 0,
          oldPrice: Number(p.oldPrice) || null,
          size: (p.size || "medium").toLowerCase()
        }));

        setProducts(normalized);
      } catch (err) {
        console.error("Error loading products", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = [
    "All",
    "Wala",
    "Gift Box",
    "Fancy Chakars",
    "Flower Pots",
    "Rockets",
    "Sparklers"
  ];

  const handleCategorySelect = (cat) => {
    const nextParams = new URLSearchParams(searchParams);
    if (cat === "All") {
      nextParams.delete("category");
    } else {
      nextParams.set("category", cat);
    }
    setSearchParams(nextParams);
  };

  const filteredProducts = products
    .filter((p) => {
      const productCategory = (p.category || "").toLowerCase().trim();
      const selectedCategory = category.toLowerCase().trim();
      const productSize = (p.size || "").toLowerCase();

      return (
        (category === "All" || productCategory === selectedCategory) &&
        p.price <= maxPrice &&
        (!size || productSize === size.toLowerCase()) &&
        (!searchQuery || p.name?.toLowerCase().includes(searchQuery))
      );
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "bestselling") return (b.soldCount || 0) - (a.soldCount || 0);
      return 0;
    });

  return (
    <>
      <div className="ecom-two-col" style={page}>
        <aside style={filters}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ margin: 0 }}>Filters</h3>
            <button
              type="button"
              style={resetTextBtn}
              onClick={() => {
                handleCategorySelect("All");
                setMaxPrice(5000);
                setSize("");
                setSortBy("featured");
              }}
            >
              Reset
            </button>
          </div>

          <div style={filterGroup}>
            <h4 style={filterHeading}>Category</h4>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                className="ecom-press"
                onClick={(e) => {
                  triggerClickRipple(e);
                  handleCategorySelect(cat);
                }}
                style={{
                  ...catBtn,
                  background: category === cat ? "#111827" : "transparent",
                  color: category === cat ? "#fff" : "#374151",
                  fontWeight: category === cat ? 700 : 500
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={filterGroup}>
            <h4 style={filterHeading}>Max Price: ₹{maxPrice}</h4>
            <input
              type="range"
              min="100"
              max="5000"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#111827" }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6b7280" }}>
              <span>₹100</span>
              <span>₹5,000</span>
            </div>
          </div>

          <div style={filterGroup}>
            <h4 style={filterHeading}>Pack Size</h4>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {["Small", "Medium", "Large"].map((s) => (
                <button
                  type="button"
                  key={s}
                  className="ecom-press"
                  onClick={(e) => {
                    triggerClickRipple(e);
                    setSize(size === s ? "" : s);
                  }}
                  style={{
                    ...sizeBtn,
                    background: size === s ? "#111827" : "#fff",
                    color: size === s ? "#fff" : "#111827"
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section>
          <div style={catalogHeader}>
            <div>
              <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>
                {category === "All" ? "All Crackers" : category}
              </h2>
              <p style={{ margin: "4px 0 0", fontSize: 13.5, color: "#6b7280" }}>
                Showing {filteredProducts.length} product{filteredProducts.length === 1 ? "" : "s"}
                {searchQuery ? ` for "${searchQuery}"` : ""}
              </p>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={sortSelect}
              aria-label="Sort products"
            >
              <option value="featured">Sort: Featured</option>
              <option value="bestselling">Sort: Best Selling</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : filteredProducts.length === 0 ? (
            <div style={emptyBox}>
              <p style={{ margin: 0, fontWeight: 600 }}>No products match your filters.</p>
              <button
                type="button"
                className="ecom-btn-primary"
                style={{ marginTop: 12 }}
                onClick={() => {
                  handleCategorySelect("All");
                  setMaxPrice(5000);
                  setSize("");
                }}
              >
                Show All Products
              </button>
            </div>
          ) : (
            <div style={grid}>
              {filteredProducts.map((product, idx) => (
                <StoreProductCard
                  key={product.id || product._id}
                  product={product}
                  badgeText={product.isNewArrival ? "NEW" : null}
                  badgeTone="red"
                  index={idx}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <Reviews />
      <NewsLetter />
    </>
  );
}

const page = {
  display: "grid",
  gridTemplateColumns: "260px 1fr",
  gap: 28,
  padding: "28px 0"
};

const filters = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  padding: 20,
  borderRadius: 16,
  height: "fit-content"
};

const resetTextBtn = {
  background: "none",
  border: "none",
  color: "#e11d48",
  fontWeight: 600,
  fontSize: 13,
  cursor: "pointer"
};

const filterGroup = {
  marginBottom: 22,
  paddingTop: 14,
  borderTop: "1px solid #f3f4f6"
};

const filterHeading = {
  margin: "0 0 10px",
  fontSize: 14,
  fontWeight: 700
};

const catBtn = {
  display: "block",
  width: "100%",
  textAlign: "left",
  padding: "8px 12px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  fontSize: 13.5,
  marginBottom: 4
};

const sizeBtn = {
  padding: "6px 14px",
  borderRadius: 999,
  border: "1px solid #d1d5db",
  cursor: "pointer",
  fontSize: 12.5,
  fontWeight: 600
};

const catalogHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 12,
  marginBottom: 20
};

const sortSelect = {
  padding: "9px 14px",
  borderRadius: 10,
  border: "1px solid #d1d5db",
  background: "#fff",
  fontSize: 13.5,
  fontWeight: 600,
  cursor: "pointer"
};

const emptyBox = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 16,
  padding: 40,
  textAlign: "center",
  color: "#6b7280"
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(225px, 1fr))",
  gap: 20
};
