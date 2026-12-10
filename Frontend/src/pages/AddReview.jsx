import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/api";

export default function AddReview() {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();

const submitReview = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/api/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user?.id,
        name: user?.name || user?.email || "Customer",
        rating,
        comment
      })
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("Review API error:", text);
      alert("Failed to submit review");
      return;
    }

    // eslint-disable-next-line no-unused-vars
    const data = await res.json();

    alert("Thanks for your review!");
    navigate("/");
  } catch (err) {
    console.error("Review failed:", err);
    alert("Review failed");
  }
};

  return (
    <div style={{ padding: 40 }}>
      <h2>Rate Your Experience</h2>

      <select value={rating} onChange={e => setRating(Number(e.target.value))}>
        {[5,4,3,2,1].map(r => (
          <option key={r} value={r}>{r} Star</option>
        ))}
      </select>

      <br /><br />

      <textarea
        placeholder="Write your review..."
        value={comment}
        onChange={e => setComment(e.target.value)}
        rows={4}
        style={{ width: 300 }}
      />

      <br /><br />

      <button onClick={submitReview}>Submit Review</button>
    </div>
  );
}