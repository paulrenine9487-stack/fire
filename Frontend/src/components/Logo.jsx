import { Link } from "react-router-dom";
import { useSiteSettings } from "../context/SiteSettingsContext";

export default function Logo() {
  const { settings } = useSiteSettings();
  const { brandName, brandTagline, primaryColor, accentColor } = settings.appearance;

  return (
    <Link to="/" style={logoWrap}>
      <span
        style={{
          ...mark,
          background: `linear-gradient(135deg, ${primaryColor || "#111827"}, ${accentColor || "#be123c"})`
        }}
      >
        {(brandName || "D")[0]}
      </span>
      <div style={textCol}>
        <span style={brandText}>{brandName || "DEEKSHA"}</span>
        <span style={{ ...subText, color: accentColor || "#be123c" }}>
          {brandTagline || "SIVAKASI CRACKERS"}
        </span>
      </div>
    </Link>
  );
}

const logoWrap = {
  display: "inline-flex",
  alignItems: "center",
  gap: 10,
  textDecoration: "none"
};

const mark = {
  width: 34,
  height: 34,
  borderRadius: 10,
  background: "linear-gradient(135deg, #111827, #be123c)",
  color: "#fff",
  fontWeight: 800,
  fontSize: 17,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  letterSpacing: "0.5px"
};

const textCol = {
  display: "flex",
  flexDirection: "column",
  lineHeight: 1.05
};

const brandText = {
  fontSize: 17,
  fontWeight: 800,
  color: "#111827",
  letterSpacing: "0.8px"
};

const subText = {
  fontSize: 9.5,
  fontWeight: 700,
  color: "#be123c",
  letterSpacing: "1.2px",
  marginTop: 2
};
