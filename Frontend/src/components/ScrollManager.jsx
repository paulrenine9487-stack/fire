import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * Smoothly scrolls to top on route changes and provides a floating Back-to-Top button.
 */
export default function ScrollManager() {
  const { pathname } = useLocation();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 360);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!showTop) return null;

  return (
    <button
      type="button"
      className="ecom-press anim-fade-up"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      style={scrollTopBtn}
      aria-label="Scroll to top"
      title="Back to top"
    >
      ↑
    </button>
  );
}

const scrollTopBtn = {
  position: "fixed",
  bottom: 76,
  right: 22,
  zIndex: 999,
  width: 42,
  height: 42,
  borderRadius: "50%",
  border: "1px solid #e5e7eb",
  background: "#111827",
  color: "#fff",
  fontSize: 18,
  fontWeight: 700,
  cursor: "pointer",
  boxShadow: "0 8px 20px rgba(17, 24, 39, 0.25)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
};
