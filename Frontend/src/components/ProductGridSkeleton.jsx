/**
 * Shimmering skeleton grid shown while catalog sections load.
 */
export default function ProductGridSkeleton({ count = 4 }) {
  return (
    <div style={grid}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} style={card}>
          <div className="skeleton-shimmer" style={imgBox} />
          <div className="skeleton-shimmer" style={lineSm} />
          <div className="skeleton-shimmer" style={lineLg} />
          <div className="skeleton-shimmer" style={lineMd} />
          <div className="skeleton-shimmer" style={btnBox} />
        </div>
      ))}
    </div>
  );
}

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(235px, 1fr))",
  gap: 20
};

const card = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 16,
  padding: 16
};

const imgBox = {
  height: 175,
  borderRadius: 12,
  marginBottom: 12
};

const lineSm = {
  height: 12,
  width: "45%",
  borderRadius: 6,
  marginBottom: 10
};

const lineLg = {
  height: 16,
  width: "85%",
  borderRadius: 6,
  marginBottom: 10
};

const lineMd = {
  height: 18,
  width: "55%",
  borderRadius: 6,
  marginBottom: 14
};

const btnBox = {
  height: 38,
  width: "100%",
  borderRadius: 10
};
