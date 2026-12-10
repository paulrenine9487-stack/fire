import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import AuthModal from "./components/AuthModal";
import ScrollManager from "./components/ScrollManager";
import { AuthProvider } from "./context/AuthProvider";
import { SiteSettingsProvider } from "./context/SiteSettingsProvider";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import NewArrivals from "./pages/NewArrivals";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import AdminOrders from "./pages/AdminOrders";
import AdminRoute from "./routes/AdminRoute";
import AddReview from "./pages/AddReview";

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    const redirectTarget = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirectTarget}`} replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <>
      <ScrollManager />
      <AuthModal />
      <Routes>
        <Route path="/" element={<Layout fullBleed><Home /></Layout>} />
        <Route path="/home" element={<Layout fullBleed><Home /></Layout>} />
        <Route path="/products" element={<Layout><Products /></Layout>} />
        <Route path="/new-arrivals" element={<Layout><NewArrivals /></Layout>} />

        <Route
          path="/product/:id"
          element={
            <ProtectedRoute>
              <Layout><ProductDetails /></Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Layout><Cart /></Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-review"
          element={
            <ProtectedRoute>
              <Layout><AddReview /></Layout>
            </ProtectedRoute>
          }
        />

        <Route path="/login" element={<Layout><Login /></Layout>} />
        <Route path="/register" element={<Layout><Register /></Layout>} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/orders" element={<AdminRoute><AdminOrders /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <SiteSettingsProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </SiteSettingsProvider>
  );
}
