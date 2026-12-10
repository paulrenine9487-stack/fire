import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/api";

export default function Register() {
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const { loginSuccess } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      alert("Please fill all required fields");
      return;
    }

    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          confirmPassword: form.confirmPassword
        })
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        alert(data.message || "Registration failed");
        return;
      }

      alert("Account created successfully!");
      await loginSuccess(data, { redirectTo: redirectParam || "/home" });
    } catch (err) {
      setLoading(false);
      console.error(err);
      alert("Registration failed");
    }
  };

  return (
    <div style={container}>
      <div style={card}>
        <h2 style={{ marginBottom: 20 }}>Create Account</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            style={input}
            onChange={handleChange}
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            style={input}
            onChange={handleChange}
          />

          <input
            type="tel"
            name="phone"
            placeholder="Mobile Number"
            style={input}
            onChange={handleChange}
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            style={input}
            onChange={handleChange}
          />

          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            style={input}
            onChange={handleChange}
          />

          <button type="submit" style={btn} disabled={loading}>
            {loading ? "Creating..." : "Sign Up"}
          </button>
        </form>

        <p style={{ marginTop: 15, fontSize: 14 }}>
          Already have an account?{" "}
          <Link
            to={redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : "/login"}
            style={{ color: "#1976d2", textDecoration: "none", fontWeight: 600 }}
          >
            Login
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

const input = {
  width: "100%",
  padding: 10,
  marginBottom: 15,
  borderRadius: 6,
  border: "1px solid #ccc",
  boxSizing: "border-box"
};

const btn = {
  width: "100%",
  padding: 12,
  background: "#000",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontWeight: 600
};
