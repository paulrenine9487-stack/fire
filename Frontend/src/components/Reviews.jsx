import { useEffect, useState } from "react";
import { FiCheckCircle, FiStar } from "react-icons/fi";
import Reveal from "./Reveal";
import { API_BASE_URL } from "../config/api";

export default function Reviews() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    const loadReviews = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/reviews`);
        const data = await res.json();
        setReviews(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Reviews error:", err);
        setReviews([]);
      }
    };

    loadReviews();
  }, []);

  return (
    <section style={section}>
      <Reveal>
        <div style={{ marginBottom: 20 }}>
          <p style={eyebrow}>VERIFIED BUYERS</p>
          <h2 style={heading}>Our Happy Customers</h2>
        </div>
      </Reveal>

      <div style={gridContainer}>
        {reviews.map((r, idx) => {
          const initials = String(r.name || "C")
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
          const starCount = Math.min(5, Math.max(1, Number(r.rating) || 5));

          return (
            <Reveal key={r._id || r.id} delay={idx * 70}>
              <div className="ecom-card" style={reviewCard}>
                <div style={topRow}>
                  <div style={avatar}>{initials}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5, color: "#0f172a" }}>
                      {r.name}
                    </div>
                    <div style={verifiedLine}>
                      <FiCheckCircle size={12} />
                      <span>Verified Buyer</span>
                    </div>
                  </div>
                </div>

                <div style={starsRow}>
                  {Array.from({ length: starCount }).map((_, i) => (
                    <FiStar key={i} size={14} fill="#f59e0b" color="#f59e0b" />
                  ))}
                </div>

                <p style={{ margin: 0, fontSize: 13.5, color: "#475569", lineHeight: 1.6 }}>
                  “{r.comment}”
                </p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

const section = {
  padding: "32px 0"
};

const eyebrow = {
  margin: 0,
  fontSize: 11.5,
  fontWeight: 700,
  letterSpacing: "1px",
  color: "#047857"
};

const heading = {
  margin: "4px 0 0",
  fontSize: 26,
  fontWeight: 800,
  color: "#0f172a"
};

const gridContainer = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
  gap: 18
};

const reviewCard = {
  border: "1px solid #e5e7eb",
  borderRadius: 16,
  padding: 20,
  background: "#fff",
  cursor: "default",
  boxShadow: "var(--shadow-sm)"
};

const topRow = {
  display: "flex",
  alignItems: "center",
  gap: 12
};

const avatar = {
  width: 38,
  height: 38,
  borderRadius: "50%",
  background: "#0f172a",
  color: "#fff",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 700,
  fontSize: 13
};

const verifiedLine = {
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  fontSize: 11.5,
  color: "#047857",
  fontWeight: 600,
  marginTop: 2
};

const starsRow = {
  display: "flex",
  gap: 3,
  margin: "12px 0 8px"
};
