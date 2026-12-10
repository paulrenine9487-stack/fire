import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/api";

export default function Login() {
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const { loginSuccess } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        alert(data.message || "Login failed");
        return;
      }

      await loginSuccess(data, { redirectTo: redirectParam || null });
    } catch (err) {
      setLoading(false);
      console.error(err);
      alert("Server error");
    }
  };

  return (
    <div style={container}>
      <div style={card}>
        <h2 style={{ marginBottom: 8 }}>Login</h2>
        {redirectParam && (
          <p style={notice}>
            Please login or sign up to continue to your selection.
          </p>
        )}

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={input}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={input}
          />

          <button type="submit" style={btn} disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p style={{ marginTop: 15, fontSize: 14 }}>
          Don’t have an account?{" "}
          <Link
            to={redirectParam ? `/register?redirect=${encodeURIComponent(redirectParam)}` : "/register"}
            style={{ color: "#1976d2", textDecoration: "none", fontWeight: 600 }}
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}

const container = {
  minHeight: "70vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: 20
};

const card = {
  width: 360,
  padding: 30,
  border: "1px solid #ddd",
  borderRadius: 12,
  textAlign: "center",
  background: "#fff",
  boxShadow: "0 8px 24px rgba(0,0,0,0.06)"
};

const notice = {
  fontSize: 13,
  color: "#555",
  marginBottom: 16
};

const input = {
  width: "100%",
  padding: 10,
  marginBottom: 15,
  borderRadius: 6,
  border: "1px solid #ccc",
  outline: "none",
  boxSizing: "border-box"
};

const btn = {
  width: "100%",
  padding: 11,
  background: "#000",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontWeight: 600
};
