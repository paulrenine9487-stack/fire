import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./AuthContext";
import { API_BASE_URL } from "../config/api";

function parseStoredUser() {
  try {
    const saved = localStorage.getItem("user");
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    const hasValidId = Number.isInteger(Number(parsed?.id)) && Number(parsed.id) > 0;
    if (!parsed || typeof parsed !== "object" || !hasValidId || typeof parsed.email !== "string") {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      return null;
    }
    return {
      ...parsed,
      role: typeof parsed.role === "string" ? parsed.role : "user"
    };
  } catch {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    return null;
  }
}

export function AuthProvider({ children }) {
  const navigate = useNavigate();

  const [user, setUser] = useState(parseStoredUser);

  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [cartCount, setCartCount] = useState(0);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message) => {
    setToast({ id: Date.now(), message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 2600);
  }, []);

  const [authModal, setAuthModal] = useState({
    open: false,
    mode: "login",
    message: "",
    redirectTo: null,
    pendingCartProduct: null
  });

  const refreshCart = useCallback(
    async (activeUser = user) => {
      if (!activeUser?.id) {
        setCartCount(0);
        return;
      }
      try {
        const res = await fetch(`${API_BASE_URL}/api/cart/${activeUser.id}`);
        const data = await res.json();
        if (Array.isArray(data)) {
          const totalQty = data.reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
          setCartCount(totalQty);
        } else {
          setCartCount(0);
        }
      } catch {
        setCartCount(0);
      }
    },
    [user]
  );

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;

    fetch(`${API_BASE_URL}/api/cart/${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data)) {
          const totalQty = data.reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
          setCartCount(totalQty);
        } else {
          setCartCount(0);
        }
      })
      .catch(() => {
        if (!cancelled) setCartCount(0);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  const addProductToCart = useCallback(
    async (product, activeUser = user, navigateToCart = true) => {
      const targetUser = activeUser || user;
      const productId = product?.id || product?._id;
      if (!targetUser?.id || !productId) return false;

      const res = await fetch(`${API_BASE_URL}/api/cart/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: targetUser.id,
          productId
        })
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to add to cart");
        return false;
      }

      await refreshCart(targetUser);
      showToast(`✓ Added "${product?.name || "item"}" to cart`);
      if (navigateToCart) {
        navigate("/cart");
      }
      return true;
    },
    [user, refreshCart, navigate, showToast]
  );

  const loginSuccess = useCallback(
    async (data, options = {}) => {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);

      const pendingProduct = options.pendingCartProduct ?? authModal.pendingCartProduct;
      const redirectTo = options.redirectTo ?? authModal.redirectTo;

      setAuthModal({
        open: false,
        mode: "login",
        message: "",
        redirectTo: null,
        pendingCartProduct: null
      });

      if (pendingProduct) {
        await addProductToCart(pendingProduct, data.user, true);
        return;
      }

      await refreshCart(data.user);

      if (String(data.user?.role || "").toLowerCase() === "admin" && !redirectTo) {
        navigate("/admin");
      } else if (redirectTo) {
        navigate(redirectTo);
      } else {
        navigate("/home");
      }
    },
    [authModal.pendingCartProduct, authModal.redirectTo, addProductToCart, refreshCart, navigate]
  );

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    setCartCount(0);
    navigate("/home");
  }, [navigate]);

  const openAuthModal = useCallback(
    ({ mode = "login", message = "", redirectTo = null, pendingCartProduct = null } = {}) => {
      setAuthModal({
        open: true,
        mode,
        message,
        redirectTo,
        pendingCartProduct
      });
    },
    []
  );

  const closeAuthModal = useCallback(() => {
    setAuthModal((prev) => ({
      ...prev,
      open: false,
      pendingCartProduct: null,
      redirectTo: null
    }));
  }, []);

  const handleProductClick = useCallback(
    (e, product) => {
      const productId = product?.id || product?._id;
      if (!user) {
        if (e) e.preventDefault();
        openAuthModal({
          mode: "login",
          message: `Please login or sign up to view "${product?.name || "this product"}".`,
          redirectTo: productId ? `/product/${productId}` : "/products"
        });
        return false;
      }
      if (e) e.preventDefault();
      if (productId) {
        navigate(`/product/${productId}`);
      }
      return true;
    },
    [user, openAuthModal, navigate]
  );

  const handleAddToCart = useCallback(
    async (e, product) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (!user) {
        openAuthModal({
          mode: "login",
          message: `Login or sign up to add "${product?.name || "this item"}" to your cart.`,
          pendingCartProduct: product
        });
        return false;
      }
      return addProductToCart(product, user, true);
    },
    [user, openAuthModal, addProductToCart]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        cartCount,
        authModal,
        refreshCart,
        loginSuccess,
        logout,
        openAuthModal,
        closeAuthModal,
        handleProductClick,
        handleAddToCart,
        addProductToCart,
        showToast
      }}
    >
      {children}
      {toast && (
        <div key={toast.id} className="anim-toast" style={toastStyle}>
          {toast.message}
        </div>
      )}
    </AuthContext.Provider>
  );
}

const toastStyle = {
  position: "fixed",
  bottom: 24,
  left: "50%",
  transform: "translateX(-50%)",
  background: "#111827",
  color: "#fff",
  padding: "11px 20px",
  borderRadius: 999,
  fontSize: 13.5,
  fontWeight: 600,
  boxShadow: "0 12px 30px rgba(0, 0, 0, 0.25)",
  zIndex: 2500,
  pointerEvents: "none"
};
