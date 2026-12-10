import { Link } from "react-router-dom";
import { FiMail } from "react-icons/fi";
import { useSiteSettings } from "../context/SiteSettingsContext";

export default function Footer() {
  const { settings } = useSiteSettings();
  const app = settings.appearance;

  return (
    <footer style={footer}>
      <div style={inner}>
        <div style={grid}>
          <div>
            <h3 style={brandTitle}>{app.brandName || "DEEKSHA"} CRACKERS</h3>
            <p style={mutedText}>
              {app.footerDescription ||
                "Direct Sivakasi wholesale and retail store for certified green fireworks, festive gift boxes, sparklers, and aerial celebration packs."}
            </p>
            <p style={{ marginTop: 12 }}>
              <a
                href="mailto:deekshacrackers2019@gmail.com?subject=Customer%20Enquiry&body=Hello%20Deeksha%20Crackers,"
                style={contactLink}
              >
                <FiMail size={14} />
                <span>deekshacrackers2019@gmail.com</span>
              </a>
            </p>
          </div>

          <div>
            <h4 style={title}>SHOP</h4>
            <p><Link to="/products" style={footerLink}>All Products</Link></p>
            <p><Link to="/new-arrivals" style={footerLink}>New Arrivals</Link></p>
            <p><Link to="/products?category=Gift%20Box" style={footerLink}>Gift Boxes</Link></p>
            <p><Link to="/products?category=Sparklers" style={footerLink}>Sparklers</Link></p>
          </div>

          <div>
            <h4 style={title}>ACCOUNT</h4>
            <p><Link to="/login" style={footerLink}>Customer Login</Link></p>
            <p><Link to="/register" style={footerLink}>Create Account</Link></p>
            <p><Link to="/cart" style={footerLink}>Shopping Cart</Link></p>
          </div>

          <div>
            <h4 style={title}>STORE LOCATION</h4>
            <p style={mutedText}>
              {app.footerAddress || "Deeksha Crackers – Madathupatti, Sivakasi, Tamil Nadu"}
            </p>

            <div
              style={mapLink}
              onClick={() =>
                window.open(
                  "https://www.google.com/maps/search/?api=1&query=Madathupatti+Sivakasi+Tamil+Nadu",
                  "_blank"
                )
              }
            >
              <iframe
                title="Deeksha Crackers Location"
                src="https://www.google.com/maps?q=Madathupatti,Sivakasi,Tamil+Nadu&output=embed"
                style={map}
                loading="lazy"
              />
            </div>
          </div>
        </div>

        <p style={copyright}>
          © 2026 Deeksha Crackers. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

const footer = {
  background: "#ffffff",
  color: "#374151",
  padding: "44px 24px 24px",
  borderTop: "1px solid #e5e7eb"
};

const inner = {
  maxWidth: 1400,
  margin: "0 auto"
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
  gap: 30
};

const brandTitle = {
  margin: "0 0 12px",
  fontSize: 18,
  fontWeight: 800,
  color: "#111827"
};

const title = {
  margin: "0 0 12px",
  fontSize: 13.5,
  fontWeight: 800,
  letterSpacing: "0.7px",
  color: "#111827"
};

const mutedText = {
  fontSize: 13.5,
  lineHeight: 1.6,
  color: "#6b7280",
  margin: 0
};

const footerLink = {
  textDecoration: "none",
  color: "#4b5563",
  fontSize: 14
};

const map = {
  width: "100%",
  height: 120,
  border: 0,
  borderRadius: 10,
  marginTop: 10
};

const mapLink = {
  cursor: "pointer"
};

const contactLink = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  color: "#1d4ed8",
  textDecoration: "none",
  fontWeight: 600,
  fontSize: 14
};

const copyright = {
  marginTop: 30,
  paddingTop: 18,
  borderTop: "1px solid #f3f4f6",
  textAlign: "center",
  fontSize: 13,
  color: "#9ca3af"
};
