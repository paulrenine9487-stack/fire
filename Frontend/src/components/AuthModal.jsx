import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/api";

export default function AuthModal() {
  const { authModal, closeAuthModal, loginSuccess } = useAuth();
  const [mode, setMode] = useState(authModal.mode || "login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  if (!authModal.open) return null;

  const activeMode = mode;

  const submitLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!loginForm.email || !loginForm.password) {
      setError("Please enter email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setError(data.message || "Login failed");
        return;
      }

      await loginSuccess(data);
    } catch {
      setLoading(false);
      setError("Server error. Please try again.");
    }
  };

  const submitSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (!signupForm.name || !signupForm.email || !signupForm.password || !signupForm.confirmPassword) {
      setError("Please fill all required fields.");
      return;
    }

    if (signupForm.password !== signupForm.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signupForm)
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setError(data.message || "Registration failed");
        return;
      }

      await loginSuccess(data);
    } catch {
      setLoading(false);
      setError("Server error. Please try again.");
    }
  };

  return (
    <div className="anim-modal-overlay" style={overlay} onClick={closeAuthModal}>
      <div className="anim-modal-box" style={modal} onClick={(e) => e.stopPropagation()}>
        <button style={closeBtn} onClick={closeAuthModal} aria-label="Close">
          ✕
        </button>

        <h2 style={{ margin: "0 0 8px", fontSize: 22 }}>
          {activeMode === "login" ? "Login to Continue" : "Create Your Account"}
        </h2>

        {authModal.message && (
          <p style={subtitle}>{authModal.message}</p>
        )}

        <div style={tabRow}>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            style={activeMode === "login" ? activeTab : tab}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            style={activeMode === "register" ? activeTab : tab}
          >
            Sign Up
          </button>
        </div>

        {error && <div style={errorBox}>{error}</div>}

        {activeMode === "login" ? (
          <form onSubmit={submitLogin}>
            <input
              type="email"
              placeholder="Email"
              value={loginForm.email}
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              style={input}
            />
            <input
              type="password"
              placeholder="Password"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              style={input}
            />
            <button type="submit" style={primaryBtn} disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        ) : (
          <form onSubmit={submitSignup}>
            <input
              type="text"
              placeholder="Full Name"
              value={signupForm.name}
              onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
              style={input}
            />
            <input
              type="email"
              placeholder="Email Address"
              value={signupForm.email}
              onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
              style={input}
            />
            <input
              type="tel"
              placeholder="Mobile Number"
              value={signupForm.phone}
              onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
              style={input}
            />
            <input
              type="password"
              placeholder="Password"
              value={signupForm.password}
              onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
              style={input}
            />
            <input
              type="password"
              placeholder="Confirm Password"
              value={signupForm.confirmPassword}
              onChange={(e) =>
                setSignupForm({ ...signupForm, confirmPassword: e.target.value })
              }
              style={input}
            />
            <button type="submit" style={primaryBtn} disabled={loading}>
              {loading ? "Creating Account..." : "Sign Up & Continue"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0, 0, 0, 0.55)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 2000,
  padding: 16
};

const modal = {
  position: "relative",
  width: "100%",
  maxWidth: 400,
  background: "#fff",
  borderRadius: 14,
  padding: 28,
  boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)",
  boxSizing: "border-box"
};

const closeBtn = {
  position: "absolute",
  top: 14,
  right: 14,
  border: "none",
  background: "#f2f2f2",
  width: 30,
  height: 30,
  borderRadius: "50%",
  cursor: "pointer",
  fontSize: 14
};

const subtitle = {
  fontSize: 14,
  color: "#555",
  margin: "0 0 16px"
};

const tabRow = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 8,
  marginBottom: 16,
  background: "#f4f4f4",
  padding: 4,
  borderRadius: 8
};

const tab = {
  padding: "8px 0",
  border: "none",
  background: "transparent",
  borderRadius: 6,
  cursor: "pointer",
  fontWeight: 600,
  color: "#555"
};

const activeTab = {
  ...tab,
  background: "#000",
  color: "#fff"
};

const errorBox = {
  background: "#fdecea",
  color: "#b71c1c",
  padding: "8px 12px",
  borderRadius: 6,
  fontSize: 13,
  marginBottom: 12
};

const input = {
  width: "100%",
  padding: "10px 12px",
  marginBottom: 12,
  borderRadius: 8,
  border: "1px solid #d0d0d0",
  boxSizing: "border-box",
  fontSize: 14
};

const primaryBtn = {
  width: "100%",
  padding: "11px 0",
  background: "#000",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  cursor: "pointer",
  fontWeight: 600,
  fontSize: 15
};
