import React, { useState, useRef, useCallback, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useProduct } from "../hooks/useProduct";

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY"];
const MAX_IMAGES = 7;

const CreateProduct = () => {
  const { handleCreateProduct, handleGetCategories } = useProduct();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priceAmount: "",
    priceCurrency: "INR",
    category: "",
  });
  const [images, setImages] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    handleGetCategories()
      .then((cats) => setCategories(cats))
      .catch((err) => console.error("Failed to fetch categories", err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (submitError) setSubmitError("");
  };

  const addFiles = (files) => {
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) return;
    const toAdd = Array.from(files).slice(0, remaining);
    const newImages = toAdd.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...newImages]);
  };

  const handleFileChange = (e) => {
    addFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
    },
    [images],
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => setIsDragging(false);

  const removeImage = (index) => {
    setImages((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].preview);
      updated.splice(index, 1);
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    setIsSubmitting(true);
    try {
      const data = new FormData();
      data.append("title", formData.title.trim());
      data.append("description", formData.description.trim());
      data.append("priceAmount", formData.priceAmount);
      data.append("priceCurrency", formData.priceCurrency);
      if (formData.category) {
        data.append("category", formData.category);
      }
      images.forEach((img) => data.append("images", img.file));
      const createdProduct = await handleCreateProduct(data);
      navigate(`/seller/product/${createdProduct._id}`);
    } catch (err) {
      const message =
        err.response?.data?.errors?.[0]?.msg ||
        err.response?.data?.message ||
        "Failed to create product. Please check all required fields.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full bg-transparent outline-none py-4 text-sm transition-colors duration-300 placeholder:text-[#d0c5b5]";
  const inputStyle = {
    color: "#1b1c1a",
    borderBottom: "1px solid #d0c5b5",
    fontFamily: "'Inter', sans-serif",
  };
  const handleFocus = (e) => {
    e.target.style.borderBottomColor = "#C9A96E";
  };
  const handleBlur = (e) => {
    e.target.style.borderBottomColor = "#d0c5b5";
  };

  return (
    <div
      className="min-h-screen selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-16 xl:px-24">
        <div className="pt-12 pb-0 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p
              className="text-[10px] uppercase tracking-[0.24em] font-medium mb-2"
              style={{ color: "#C9A96E" }}
            >
              Seller Portal
            </p>
            <h1
              className="text-4xl lg:text-5xl font-light leading-tight"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              New Listing
            </h1>
            <div
              className="mt-4 w-14 h-px"
              style={{ backgroundColor: "#C9A96E" }}
            />
          </div>

          <Link
            to="/seller/dashboard"
            className="text-[10px] uppercase tracking-[0.22em] text-[#7A6E63] hover:text-[#1b1c1a] transition-colors"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="pt-12 pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20 lg:items-start">
            <div className="flex flex-col gap-10">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="cp-title"
                  className="text-[10px] uppercase tracking-[0.2em] font-medium"
                  style={{ color: "#7A6E63" }}
                >
                  Product Title *
                </label>
                <input
                  id="cp-title"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Oversized Linen Shirt"
                  className={inputClass}
                  style={inputStyle}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="cp-category"
                  className="text-[10px] uppercase tracking-[0.2em] font-medium"
                  style={{ color: "#7A6E63" }}
                >
                  Category (Optional)
                </label>
                <select
                  id="cp-category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full bg-transparent outline-none py-4 text-sm cursor-pointer transition-colors duration-300"
                  style={inputStyle}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                >
                  <option value="">Uncategorized</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="cp-description"
                  className="text-[10px] uppercase tracking-[0.2em] font-medium"
                  style={{ color: "#7A6E63" }}
                >
                  Description *
                </label>
                <textarea
                  id="cp-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={5}
                  placeholder="Describe the product — material, fit, details..."
                  className="w-full bg-transparent outline-none py-4 text-sm transition-colors duration-300 resize-none leading-relaxed placeholder:text-[#d0c5b5]"
                  style={inputStyle}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                />
              </div>

              <div className="flex flex-col gap-3">
                <label
                  className="text-[10px] uppercase tracking-[0.2em] font-medium"
                  style={{ color: "#7A6E63" }}
                >
                  Base Price *
                </label>
                <div className="flex gap-5 items-end">
                  <div className="flex flex-col gap-1 flex-[3]">
                    <span
                      className="text-[9px] uppercase tracking-[0.18em]"
                      style={{ color: "#B5ADA3" }}
                    >
                      Amount
                    </span>
                    <input
                      id="cp-priceAmount"
                      type="number"
                      name="priceAmount"
                      value={formData.priceAmount}
                      onChange={handleChange}
                      required
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      className={inputClass}
                      style={inputStyle}
                      onFocus={handleFocus}
                      onBlur={handleBlur}
                    />
                  </div>
                  <div className="flex flex-col gap-1 flex-[1]">
                    <span
                      className="text-[9px] uppercase tracking-[0.18em]"
                      style={{ color: "#B5ADA3" }}
                    >
                      Currency
                    </span>
                    <select
                      id="cp-priceCurrency"
                      name="priceCurrency"
                      value={formData.priceCurrency}
                      onChange={handleChange}
                      className="w-full bg-transparent outline-none py-4 text-sm cursor-pointer transition-colors duration-300"
                      style={inputStyle}
                      onFocus={handleFocus}
                      onBlur={handleBlur}
                    >
                      {CURRENCIES.map((c) => (
                        <option
                          key={c}
                          value={c}
                          style={{
                            backgroundColor: "#fbf9f6",
                            color: "#1b1c1a",
                          }}
                        >
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <label
                  className="text-[10px] uppercase tracking-[0.2em] font-medium"
                  style={{ color: "#7A6E63" }}
                >
                  Images
                </label>
                <span className="text-[10px]" style={{ color: "#B5ADA3" }}>
                  {images.length}/{MAX_IMAGES}
                </span>
              </div>

              {images.length < MAX_IMAGES && (
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => fileInputRef.current?.click()}
                  className="border border-dashed px-8 py-14 lg:py-20 flex flex-col items-center gap-4 cursor-pointer transition-all duration-300"
                  style={{
                    borderColor: isDragging ? "#C9A96E" : "#d0c5b5",
                    backgroundColor: isDragging
                      ? "rgba(201,169,110,0.04)"
                      : "transparent",
                  }}
                >
                  <div
                    className="w-10 h-10 flex items-center justify-center border transition-colors duration-300"
                    style={{
                      borderColor: isDragging ? "#C9A96E" : "#d0c5b5",
                      color: isDragging ? "#C9A96E" : "#B5ADA3",
                    }}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                      />
                    </svg>
                  </div>
                  <div className="text-center">
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: "#7A6E63" }}
                    >
                      Drop images here or{" "}
                      <span
                        style={{
                          color: "#C9A96E",
                          textDecoration: "underline",
                          textUnderlineOffset: "2px",
                        }}
                      >
                        tap to upload
                      </span>
                    </p>
                    <p
                      className="text-[10px] uppercase tracking-[0.15em] mt-2"
                      style={{ color: "#B5ADA3" }}
                    >
                      Up to {MAX_IMAGES} images
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              )}

              {images.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-2 mt-1">
                  {images.map((img, index) => (
                    <div
                      key={index}
                      className="relative aspect-square overflow-hidden group"
                      style={{ backgroundColor: "#eae8e5" }}
                    >
                      <img
                        src={img.preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-xs font-medium tracking-widest uppercase cursor-pointer"
                        style={{
                          backgroundColor: "rgba(27,24,20,0.55)",
                          color: "#fbf9f6",
                        }}
                        aria-label={`Remove image ${index + 1}`}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {submitError && (
            <div
              className="mt-10 px-4 py-3 text-xs border"
              style={{
                color: "#ba1a1a",
                backgroundColor: "rgba(186, 26, 26, 0.06)",
                borderColor: "rgba(186, 26, 26, 0.25)",
              }}
            >
              {submitError}
            </div>
          )}

          <div className="mt-12">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-5 text-[11px] uppercase tracking-[0.3em] font-medium transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: isSubmitting ? "#7A6E63" : "#1b1c1a",
                color: "#fbf9f6",
              }}
            >
              {isSubmitting
                ? "Publishing..."
                : "Publish Listing & Add Variants"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProduct;
