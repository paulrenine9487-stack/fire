import { useEffect, useState } from "react";
import { API_BASE_URL } from "../config/api";
import { useAuth } from "../context/AuthContext";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const { token } = useAuth();

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE_URL}/api/orders`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]));
  }, [token]);

  return (
    <div style={{ padding: 40 }}>
      <h2>All Orders</h2>

      {orders.map((order) => (
        <div key={order._id} style={{ borderBottom: "1px solid #ccc", marginBottom: 15 }}>
          <p><strong>Total:</strong> ₹{order.total}</p>
          <p><strong>Payment:</strong> {order.paymentMethod}</p>
          <p><strong>Status:</strong> {order.status}</p>
        </div>
      ))}
    </div>
  );
}
