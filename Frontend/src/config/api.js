const DEFAULT_API_URL = import.meta.env.PROD
  ? "https://fire-backend-njvf.onrender.com"
  : "http://localhost:5000";

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || DEFAULT_API_URL
).replace(/\/$/, "");
