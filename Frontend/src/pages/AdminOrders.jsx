import { useEffect, useState } from "react";
import { API_BASE_URL } from "../config/api";


export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/orders`)
      .then(res => res.json())
      .then(data => setOrders(data));
  }, []);

  return (
    <div style={{ padding: 40 }}>
      <h2>All Orders</h2>

      {orders.map(order => (
        <div key={order._id} style={{ borderBottom: "1px solid #ccc", marginBottom: 15 }}>
          <p><strong>Total:</strong> ₹{order.total}</p>
          <p><strong>Payment:</strong> {order.paymentMethod}</p>
          <p><strong>Status:</strong> {order.status}</p>
        </div>
      ))}
    </div>
  );
}
