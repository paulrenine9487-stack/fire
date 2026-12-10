import { useState } from "react";
import { FiPlusCircle, FiEdit2, FiTrash2, FiSearch, FiUpload } from "react-icons/fi";
import { API_BASE_URL } from "../../config/api";

const CATEGORIES = [
  "Wala",
  "Gift Box",
  "Fancy Chakars",
  "Flower Pots",
  "Rockets",
  "Sparklers",
  "General"
];

export default function AdminProductsPanel({
  mode,
  products,
  token,
  onProductsChanged,
  onSwitchTab
}) {
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    price: "",
    category: "Gift Box",
    size: "medium",
    description: "",
    image: "",
    isNewArrival: false
  });

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: "",
      price: "",
      category: "Gift Box",
      size: "medium",
      description: "",
      image: "",
      isNewArrival: false
    });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const startEdit = (product) => {
    setForm({
      name: product.name || "",
      price: product.price || "",
      category: product.category || "Gift Box",
      size: product.size || "medium",
      description: product.description || "",
      image: product.image || "",
      isNewArrival: Boolean(product.isNewArrival)
    });
    setEditingId(product._id || product.id);
    onSwitchTab("add-product");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) {
      alert("Product name and price are required.");
      return;
    }

    setSaving(true);
    try {
      const url = editingId
        ? `${API_BASE_URL}/api/products/${editingId}`
        : `${API_BASE_URL}/api/products`;

      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      const data = await res.json();
      setSaving(false);

      if (!res.ok) {
        alert(data.message || "Failed to save product");
        return;
      }

      alert(editingId ? "Product updated!" : "Product added!");
      resetForm();
      await onProductsChanged();
      onSwitchTab("products");
    } catch {
      setSaving(false);
      alert("Server error");
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product from catalog?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.message || "Failed to delete product");
        return;
      }
      await onProductsChanged();
    } catch {
      alert("Server error");
    }
  };

  const filtered = products.filter(
    (p) =>
      !search.trim() ||
      String(p.name || "").toLowerCase().includes(search.toLowerCase()) ||
      String(p.category || "").toLowerCase().includes(search.toLowerCase())
  );

  if (mode === "add-product") {
    return (
      <div style={panelGrid}>
        <form onSubmit={handleSubmit} style={card}>
          <h3 style={cardTitle}>
            {editingId ? "Update Product" : "Add New Product"}
          </h3>

          <label style={label}>Product Name</label>
          <input
            style={input}
            placeholder="e.g. Electric Gold Sparklers"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />

          <div style={twoCol}>
            <div>
              <label style={label}>Category</label>
              <select
                style={input}
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={label}>Pack Size</label>
              <select
                style={input}
                value={form.size}
                onChange={(e) => setForm((p) => ({ ...p, size: e.target.value }))}
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
          </div>

          <label style={label}>Price (₹)</label>
          <input
            style={input}
            type="number"
            placeholder="250"
            value={form.price}
            onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
          />

          <label style={label}>Description</label>
          <textarea
            style={{ ...input, minHeight: 80, resize: "vertical" }}
            placeholder="Describe pack contents, safety, and effects..."
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />

          <label style={label}>Image URL (or upload file below)</label>
          <input
            style={input}
            placeholder="/images/sparkler.png"
            value={form.image}
            onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
          />

          <label style={uploadBox}>
            <FiUpload size={15} />
            <span>Upload Product Image</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: "none" }}
            />
          </label>

          <label style={checkRow}>
            <input
              type="checkbox"
              checked={form.isNewArrival}
              onChange={(e) => setForm((p) => ({ ...p, isNewArrival: e.target.checked }))}
            />
            <span>Mark as New Arrival</span>
          </label>

          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button type="submit" style={primaryBtn} disabled={saving}>
              <FiPlusCircle size={15} />
              <span>{saving ? "Saving..." : editingId ? "Update Product" : "Add Product"}</span>
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} style={secondaryBtn}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <div style={card}>
          <h3 style={cardTitle}>Live Card Preview</h3>
          <div style={previewCard}>
            <div style={previewImgBox}>
              {form.image ? (
                <img src={form.image} alt="Preview" className="blend-art" style={previewImg} />
              ) : (
                <span style={{ color: "#94a3b8", fontSize: 13 }}>No Image Selected</span>
              )}
            </div>
            <span style={previewBadge}>{form.category}</span>
            <h4 style={{ margin: "8px 0 4px", fontSize: 16 }}>
              {form.name || "Sample Cracker Name"}
            </h4>
            <div style={{ fontWeight: 800, fontSize: 18, color: "#0f172a" }}>
              ₹{form.price || 0}
            </div>
            <p style={{ fontSize: 12.5, color: "#64748b", marginTop: 8 }}>
              {form.description || "Product description will appear on the details page."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={card}>
      <div style={tableTop}>
        <div>
          <h3 style={{ margin: 0, fontSize: 18 }}>Product Catalog ({filtered.length})</h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748b" }}>
            Manage all crackers stored in SQLite
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div style={searchWrap}>
            <FiSearch size={14} color="#64748b" />
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={searchInput}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              resetForm();
              onSwitchTab("add-product");
            }}
            style={primaryBtn}
          >
            <FiPlusCircle size={15} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>Product</th>
              <th style={th}>Category</th>
              <th style={th}>Size</th>
              <th style={th}>Price</th>
              <th style={th}>Sold</th>
              <th style={th}>Status</th>
              <th style={{ ...th, textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p._id || p.id} style={tr}>
                <td style={td}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {p.image && (
                      <img src={p.image} alt={p.name} className="blend-art" style={thumb} />
                    )}
                    <span style={{ fontWeight: 600, color: "#0f172a" }}>{p.name}</span>
                  </div>
                </td>
                <td style={td}>{p.category}</td>
                <td style={{ ...td, textTransform: "capitalize" }}>{p.size || "medium"}</td>
                <td style={{ ...td, fontWeight: 700 }}>₹{p.price}</td>
                <td style={td}>{p.soldCount || 0}</td>
                <td style={td}>
                  {p.isNewArrival ? (
                    <span style={newTag}>New Arrival</span>
                  ) : (
                    <span style={stdTag}>Catalog</span>
                  )}
                </td>
                <td style={{ ...td, textAlign: "right" }}>
                  <div style={{ display: "inline-flex", gap: 8 }}>
                    <button type="button" style={editBtn} onClick={() => startEdit(p)}>
                      <FiEdit2 size={13} />
                    </button>
                    <button
                      type="button"
                      style={delBtn}
                      onClick={() => deleteProduct(p._id || p.id)}
                    >
                      <FiTrash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const panelGrid = {
  display: "grid",
  gridTemplateColumns: "minmax(320px, 1.4fr) minmax(260px, 0.9fr)",
  gap: 24,
  alignItems: "start"
};

const card = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 16,
  padding: 24,
  boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)"
};

const cardTitle = {
  margin: "0 0 18px",
  fontSize: 18,
  fontWeight: 700,
  color: "#0f172a"
};

const twoCol = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 12
};

const label = {
  display: "block",
  fontSize: 12.5,
  fontWeight: 600,
  color: "#475569",
  marginBottom: 6
};

const input = {
  width: "100%",
  padding: "10px 12px",
  marginBottom: 14,
  borderRadius: 10,
  border: "1px solid #cbd5e1",
  fontSize: 14,
  boxSizing: "border-box",
  outline: "none"
};

const uploadBox = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  padding: "9px 14px",
  borderRadius: 10,
  border: "1px dashed #94a3b8",
  background: "#f8fafc",
  fontSize: 13,
  fontWeight: 600,
  color: "#334155",
  cursor: "pointer",
  marginBottom: 14
};

const checkRow = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  fontSize: 14,
  fontWeight: 500,
  cursor: "pointer"
};

const primaryBtn = {
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  padding: "10px 18px",
  background: "#111827",
  color: "#fff",
  border: "none",
  borderRadius: 10,
  fontWeight: 600,
  fontSize: 13.5,
  cursor: "pointer"
};

const secondaryBtn = {
  padding: "10px 18px",
  background: "#f1f5f9",
  color: "#334155",
  border: "none",
  borderRadius: 10,
  fontWeight: 600,
  cursor: "pointer"
};

const previewCard = {
  border: "1px solid #e2e8f0",
  borderRadius: 16,
  padding: 16,
  background: "#fff"
};

const previewImgBox = {
  height: 180,
  background: "#f8fafc",
  borderRadius: 12,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: 12
};

const previewImg = {
  width: "85%",
  height: "85%",
  objectFit: "contain"
};

const previewBadge = {
  fontSize: 11,
  fontWeight: 600,
  background: "#f1f5f9",
  color: "#475569",
  padding: "3px 9px",
  borderRadius: 999
};

const tableTop = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 12,
  marginBottom: 18
};

const searchWrap = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: 10,
  padding: "0 12px"
};

const searchInput = {
  border: "none",
  background: "transparent",
  outline: "none",
  padding: "8px 0",
  fontSize: 13.5
};

const table = {
  width: "100%",
  borderCollapse: "collapse"
};

const th = {
  textAlign: "left",
  fontSize: 12,
  fontWeight: 700,
  color: "#64748b",
  textTransform: "uppercase",
  letterSpacing: "0.4px",
  padding: "10px 12px",
  borderBottom: "1px solid #e2e8f0"
};

const tr = {
  borderBottom: "1px solid #f1f5f9"
};

const td = {
  padding: "12px",
  fontSize: 14,
  color: "#334155"
};

const thumb = {
  width: 44,
  height: 44,
  objectFit: "contain",
  borderRadius: 8,
  background: "#f8fafc",
  padding: 4
};

const newTag = {
  fontSize: 11,
  fontWeight: 700,
  background: "#ffe4e6",
  color: "#be123c",
  padding: "3px 8px",
  borderRadius: 999
};

const stdTag = {
  fontSize: 11,
  fontWeight: 600,
  background: "#f1f5f9",
  color: "#475569",
  padding: "3px 8px",
  borderRadius: 999
};

const editBtn = {
  padding: 7,
  borderRadius: 8,
  border: "1px solid #cbd5e1",
  background: "#fff",
  color: "#0f172a",
  cursor: "pointer"
};

const delBtn = {
  padding: 7,
  borderRadius: 8,
  border: "1px solid #fecaca",
  background: "#fef2f2",
  color: "#dc2626",
  cursor: "pointer"
};
