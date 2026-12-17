import React, { useEffect, useState } from "react";
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../service/admin.api";

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    image: "",
  });

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchCategories();
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setFormData({ name: "", image: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await updateCategory(editingId, {
          name: formData.name.trim(),
          image: formData.image.trim(),
        });
        setSuccess("Category updated successfully.");
      } else {
        await createCategory({
          name: formData.name.trim(),
          image: formData.image.trim(),
        });
        setSuccess("Category created successfully.");
      }

      resetForm();
      await loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save category.");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (category) => {
    setEditingId(category._id);
    setFormData({
      name: category.name || "",
      image: category.image || "",
    });
    setError("");
    setSuccess("");
  };

  const handleDelete = async (category) => {
    if (
      !window.confirm(
        `Delete category "${category.name}"? Products using it will have their category unset.`,
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      await deleteCategory(category._id);
      if (editingId === category._id) resetForm();
      setCategories((prev) => prev.filter((c) => c._id !== category._id));
      setSuccess(`Category "${category.name}" deleted.`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete category.");
    }
  };

  return (
    <div className="space-y-10">
      <div>
        <p
          className="text-[10px] uppercase tracking-[0.24em] font-medium mb-2"
          style={{ color: "#C9A96E" }}
        >
          Taxonomy
        </p>
        <h1
          className="text-4xl font-light"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: "#1b1c1a",
          }}
        >
          Categories
        </h1>
        <div
          className="mt-4 w-14 h-px"
          style={{ backgroundColor: "#C9A96E" }}
        />
      </div>

      {error && (
        <div
          className="px-4 py-3 text-xs border"
          style={{
            color: "#ba1a1a",
            backgroundColor: "rgba(186, 26, 26, 0.06)",
            borderColor: "rgba(186, 26, 26, 0.25)",
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          className="px-4 py-3 text-xs border"
          style={{
            color: "#5a4312",
            backgroundColor: "rgba(201, 169, 110, 0.14)",
            borderColor: "#C9A96E",
          }}
        >
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="p-6 md:p-8 bg-[#ffffff] border border-[#e4e2df] space-y-6"
      >
        <div className="flex items-center justify-between">
          <h2
            className="text-2xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            {editingId ? "Edit Category" : "Add New Category"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-[10px] uppercase tracking-[0.2em] text-[#7A6E63] hover:text-[#1b1c1a] cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="cat-name"
              className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]"
            >
              Category Name *
            </label>
            <input
              id="cat-name"
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              required
              placeholder="e.g. Overshirts"
              className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="cat-image"
              className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]"
            >
              Image URL (Optional)
            </label>
            <input
              id="cat-image"
              type="url"
              value={formData.image}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, image: e.target.value }))
              }
              placeholder="https://..."
              className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 text-[10px] uppercase tracking-[0.22em] font-medium bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Category"
                : "Create Category"}
          </button>
        </div>
      </form>

      {loading ? (
        <div className="py-16 text-center">
          <p
            className="text-[10px] uppercase tracking-[0.22em] animate-pulse"
            style={{ color: "#B5ADA3" }}
          >
            Loading categories...
          </p>
        </div>
      ) : categories.length === 0 ? (
        <div className="py-16 text-center bg-[#ffffff] border border-[#e4e2df]">
          <p className="text-sm text-[#7A6E63]">No categories created yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="p-6 bg-[#ffffff] border border-[#e4e2df] flex flex-col justify-between gap-5"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-16 bg-[#f5f3f0] border border-[#e4e2df] shrink-0 overflow-hidden flex items-center justify-center">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span
                      className="text-lg font-light"
                      style={{
                        fontFamily: "'Cormorant Garamond', serif",
                        color: "#C9A96E",
                      }}
                    >
                      {cat.name?.charAt(0)?.toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h3
                    className="text-xl font-normal truncate"
                    style={{
                      fontFamily: "'Cormorant Garamond', serif",
                      color: "#1b1c1a",
                    }}
                  >
                    {cat.name}
                  </h3>
                  <p className="text-[11px] uppercase tracking-[0.15em] text-[#7A6E63] mt-1">
                    {cat.productCount ?? 0}{" "}
                    {cat.productCount === 1 ? "product" : "products"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#f5f3f0]">
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#e4e2df] text-[#4d463a] hover:border-[#C9A96E] hover:text-[#1b1c1a] transition-colors cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
