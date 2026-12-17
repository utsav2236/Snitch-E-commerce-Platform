import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct";
import { Link, useNavigate, useParams } from "react-router";
import AccessDenied from "../../Shared/Pages/AccessDenied";

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY"];

const PlusIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

const TrashIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
  </svg>
);

const SellerProductDetails = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const {
    handleGetProductById,
    handleGetCategories,
    handleUpdateProduct,
    handleDeleteProduct,
    handleAddProductVariant,
    handleUpdateVariantStock,
    handleDeleteProductVariant,
  } = useProduct();

  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [localVariants, setLocalVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    priceAmount: "",
    priceCurrency: "INR",
    category: "",
  });

  const [isAddingVariant, setIsAddingVariant] = useState(false);
  const [savingVariant, setSavingVariant] = useState(false);
  const [variantSize, setVariantSize] = useState("");
  const [variantColor, setVariantColor] = useState("");
  const [newVariant, setNewVariant] = useState({
    images: [],
    stock: 0,
    price: { amount: "", currency: "INR" },
  });

  const [savingStockId, setSavingStockId] = useState("");
  const [savedStockId, setSavedStockId] = useState("");

  const syncProductState = (prod) => {
    setProduct(prod);
    setLocalVariants(prod?.variants || []);
    setEditForm({
      title: prod?.title || "",
      description: prod?.description || "",
      priceAmount: prod?.price?.amount ?? "",
      priceCurrency: prod?.price?.currency || "INR",
      category: prod?.category?._id || prod?.category || "",
    });
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const [prod, cats] = await Promise.all([
          handleGetProductById(productId),
          handleGetCategories(),
        ]);
        syncProductState(prod);
        setCategories(cats);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to fetch product details.",
        );
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [productId]);

  const handleSaveProductEdit = async (e) => {
    e.preventDefault();
    try {
      setSavingProduct(true);
      setError("");
      setSuccess("");
      const updated = await handleUpdateProduct(productId, {
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        priceAmount: Number(editForm.priceAmount),
        priceCurrency: editForm.priceCurrency,
        category: editForm.category,
      });
      syncProductState(updated);
      setIsEditingProduct(false);
      setSuccess("Product details updated.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update product.");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteCurrentProduct = async () => {
    if (
      !window.confirm(
        `Delete product "${product?.title}"? This action cannot be undone.`,
      )
    ) {
      return;
    }
    try {
      await handleDeleteProduct(productId);
      navigate("/seller/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete product.");
    }
  };

  const handleStockChange = (index, newStock) => {
    const updatedVariants = [...localVariants];
    updatedVariants[index] = {
      ...updatedVariants[index],
      stock: newStock,
    };
    setLocalVariants(updatedVariants);
  };

  const handleSaveVariantStock = async (variant) => {
    const numericStock = Number(variant.stock);
    if (Number.isNaN(numericStock) || numericStock < 0) {
      setError("Stock must be a non-negative number.");
      return;
    }

    try {
      setSavingStockId(variant._id);
      setSavedStockId("");
      setError("");
      setSuccess("");
      const updated = await handleUpdateVariantStock(
        productId,
        variant._id,
        numericStock,
      );
      syncProductState(updated);
      setSavedStockId(variant._id);
      setTimeout(() => setSavedStockId(""), 2500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save stock.");
    } finally {
      setSavingStockId("");
    }
  };

  const handleDeleteVariant = async (variant) => {
    if (!window.confirm("Delete this variant?")) {
      return;
    }
    try {
      setError("");
      setSuccess("");
      const updated = await handleDeleteProductVariant(productId, variant._id);
      syncProductState(updated);
      setSuccess("Variant deleted.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete variant.");
    }
  };

  const handleAddNewVariant = async () => {
    setError("");
    setSuccess("");
    const trimmedSize = variantSize.trim();
    const trimmedColor = variantColor.trim();
    if (!trimmedSize && !trimmedColor) {
      setError("Please enter at least a Size or Color for the variant.");
      return;
    }

    const attributes = {};
    if (trimmedSize) attributes.Size = trimmedSize;
    if (trimmedColor) attributes.Color = trimmedColor;

    const cleanImages = newVariant.images.map((img) => ({
      url: img.previewUrl,
      file: img.file,
    }));

    const variantToSave = {
      images: cleanImages,
      stock: Number(newVariant.stock) || 0,
      attributes,
      price:
        newVariant.price.amount !== ""
          ? Number(newVariant.price.amount)
          : undefined,
      priceCurrency:
        newVariant.price.currency || product?.price?.currency || "INR",
    };

    try {
      setSavingVariant(true);
      const data = await handleAddProductVariant(productId, variantToSave);
      syncProductState(data.product);
      setIsAddingVariant(false);
      setVariantSize("");
      setVariantColor("");
      setNewVariant({
        images: [],
        stock: 0,
        price: { amount: "", currency: product?.price?.currency || "INR" },
      });
      setSuccess("Variant added successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add variant.");
    } finally {
      setSavingVariant(false);
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const availableSlots = 7 - newVariant.images.length;
    const filesToAdd = files.slice(0, availableSlots);

    if (files.length > availableSlots) {
      setError(
        `You can only upload up to 7 images. ${filesToAdd.length} added.`,
      );
    }

    const newImageObjects = filesToAdd.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setNewVariant((prev) => ({
      ...prev,
      images: [...prev.images, ...newImageObjects],
    }));

    e.target.value = "";
  };

  const handleRemoveImage = (index) => {
    const imageToRemove = newVariant.images[index];
    if (imageToRemove?.previewUrl) {
      URL.revokeObjectURL(imageToRemove.previewUrl);
    }
    const updatedImages = newVariant.images.filter((_, i) => i !== index);
    setNewVariant((prev) => ({ ...prev, images: updatedImages }));
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#fbf9f6", fontFamily: "'Inter', sans-serif" }}
      >
        <p className="text-[10px] uppercase tracking-[0.24em] text-[#B5ADA3] animate-pulse">
          Loading listing...
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4"
        style={{ backgroundColor: "#fbf9f6", fontFamily: "'Inter', sans-serif" }}
      >
        <h1
          className="text-3xl font-light text-[#1b1c1a]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          Product Not Found
        </h1>
        <Link
          to="/seller/dashboard"
          className="text-[10px] uppercase tracking-[0.2em] underline text-[#745a27]"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const sellerId = String(product.seller?._id || product.seller || "");
  const currentUserId = String(user?.id || user?._id || "");
  if (!currentUserId || sellerId !== currentUserId) {
    return <AccessDenied />;
  }

  return (
    <div
      className="min-h-screen pb-24"
      style={{
        backgroundColor: "#fbf9f6",
        color: "#1b1c1a",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <main className="max-w-6xl mx-auto px-6 sm:px-8 pt-10 space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#e4e2df]">
          <Link
            to="/seller/dashboard"
            className="text-[10px] uppercase tracking-[0.22em] text-[#7A6E63] hover:text-[#1b1c1a] transition-colors"
          >
            ← Back to Dashboard
          </Link>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setIsEditingProduct((prev) => !prev)}
              className="px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] border border-[#d0c5b5] bg-[#ffffff] text-[#1b1c1a] hover:border-[#C9A96E] transition-colors cursor-pointer"
            >
              {isEditingProduct ? "Cancel Edit" : "Edit Product"}
            </button>
            <button
              type="button"
              onClick={handleDeleteCurrentProduct}
              className="px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer"
            >
              Delete Product
            </button>
          </div>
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

        <section className="flex flex-col md:flex-row gap-10">
          <div className="w-full md:w-1/2">
            <div className="w-full aspect-[4/5] bg-[#f5f3f0] overflow-hidden">
              {product.images && product.images.length > 0 ? (
                <img
                  src={product.images[0].url}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-widest text-[#7A6E63]">
                  No Image
                </div>
              )}
            </div>
            {product.images && product.images.length > 1 && (
              <div className="flex gap-2 mt-2 overflow-x-auto">
                {product.images.slice(1).map((img, i) => (
                  <img
                    key={i}
                    src={img.url}
                    alt={`Thumb ${i}`}
                    className="w-16 h-20 object-cover bg-[#f5f3f0] shrink-0"
                  />
                ))}
              </div>
            )}
          </div>

          <div className="w-full md:w-1/2 flex flex-col justify-center">
            {isEditingProduct ? (
              <form
                onSubmit={handleSaveProductEdit}
                className="p-6 md:p-8 bg-[#ffffff] border border-[#e4e2df] space-y-6"
              >
                <h2
                  className="text-2xl font-light"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  Edit Product Details
                </h2>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#7A6E63] mb-1.5">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, title: e.target.value }))
                    }
                    className="w-full bg-transparent border-b border-[#d0c5b5] py-2 text-sm outline-none focus:border-[#C9A96E]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#7A6E63] mb-1.5">
                    Category
                  </label>
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, category: e.target.value }))
                    }
                    className="w-full bg-transparent border-b border-[#d0c5b5] py-2 text-sm outline-none focus:border-[#C9A96E]"
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-[#7A6E63] mb-1.5">
                    Description *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                    className="w-full bg-transparent border-b border-[#d0c5b5] py-2 text-sm outline-none focus:border-[#C9A96E] resize-none"
                  />
                </div>

                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-[#7A6E63] mb-1.5">
                      Base Price *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={editForm.priceAmount}
                      onChange={(e) =>
                        setEditForm((p) => ({
                          ...p,
                          priceAmount: e.target.value,
                        }))
                      }
                      className="w-full bg-transparent border-b border-[#d0c5b5] py-2 text-sm outline-none focus:border-[#C9A96E]"
                    />
                  </div>
                  <div className="w-28">
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-[#7A6E63] mb-1.5">
                      Currency
                    </label>
                    <select
                      value={editForm.priceCurrency}
                      onChange={(e) =>
                        setEditForm((p) => ({
                          ...p,
                          priceCurrency: e.target.value,
                        }))
                      }
                      className="w-full bg-transparent border-b border-[#d0c5b5] py-2 text-sm outline-none focus:border-[#C9A96E]"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="px-7 py-3 text-[10px] uppercase tracking-[0.2em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {savingProduct ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            ) : (
              <>
                {product.category?.name && (
                  <span
                    className="text-[10px] uppercase tracking-[0.24em] font-medium mb-3"
                    style={{ color: "#C9A96E" }}
                  >
                    {product.category.name}
                  </span>
                )}
                <h1
                  className="text-4xl md:text-5xl font-light leading-tight mb-4"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  {product.title}
                </h1>
                <p className="text-[#7A6E63] text-sm mb-6 leading-relaxed max-w-md">
                  {product.description}
                </p>
                <div className="text-lg uppercase tracking-[0.2em] font-medium text-[#1b1c1a]">
                  {product.price?.currency}{" "}
                  {Number(product.price?.amount || 0).toLocaleString("en-IN")}
                </div>
              </>
            )}
          </div>
        </section>

        <section className="bg-[#f5f3f0] border border-[#e4e2df] p-6 md:p-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#C9A96E] mb-1">
                Product Inventory
              </p>
              <h2
                className="text-3xl font-light"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                Variants & Stock
              </h2>
            </div>
            {!isAddingVariant && (
              <button
                type="button"
                onClick={() => setIsAddingVariant(true)}
                className="bg-[#745a27] text-[#ffffff] px-6 py-3 uppercase tracking-[0.2em] text-[10px] font-medium hover:bg-[#5a4312] transition-colors flex items-center gap-2 cursor-pointer"
              >
                <PlusIcon /> Add New Variant
              </button>
            )}
          </div>

          {isAddingVariant && (
            <div className="bg-[#ffffff] border border-[#e4e2df] p-6 md:p-8 mb-10">
              <div className="flex justify-between items-center mb-6">
                <h3
                  className="text-2xl font-light"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  Create Variant
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddingVariant(false)}
                  className="text-[#7A6E63] hover:text-[#1b1c1a] text-[10px] uppercase tracking-[0.2em] cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-[#7A6E63] mb-3">
                      Variant Attributes (Enter Size and/or Color) *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="variant-size"
                          className="block text-[10px] uppercase tracking-[0.16em] text-[#7A6E63] mb-1.5"
                        >
                          Size
                        </label>
                        <input
                          id="variant-size"
                          type="text"
                          placeholder="e.g. S, M, L, XL, 32"
                          value={variantSize}
                          onChange={(e) => setVariantSize(e.target.value)}
                          className="w-full bg-transparent border-b border-[#d0c5b5] py-2 text-sm focus:outline-none focus:border-[#745a27] placeholder:text-[#d0c5b5]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="variant-color"
                          className="block text-[10px] uppercase tracking-[0.16em] text-[#7A6E63] mb-1.5"
                        >
                          Color
                        </label>
                        <input
                          id="variant-color"
                          type="text"
                          placeholder="e.g. Black, Ivory, Olive"
                          value={variantColor}
                          onChange={(e) => setVariantColor(e.target.value)}
                          className="w-full bg-transparent border-b border-[#d0c5b5] py-2 text-sm focus:outline-none focus:border-[#745a27] placeholder:text-[#d0c5b5]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="w-1/2">
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#7A6E63] mb-2">
                        Initial Stock
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={newVariant.stock}
                        onChange={(e) =>
                          setNewVariant({
                            ...newVariant,
                            stock: e.target.value,
                          })
                        }
                        className="w-full bg-transparent border-b border-[#d0c5b5] py-2 text-sm focus:outline-none focus:border-[#745a27]"
                      />
                    </div>
                    <div className="w-1/2">
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#7A6E63] mb-2">
                        Price Override (Optional)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={newVariant.price.amount}
                        onChange={(e) =>
                          setNewVariant({
                            ...newVariant,
                            price: {
                              ...newVariant.price,
                              amount: e.target.value,
                            },
                          })
                        }
                        placeholder="Base price if empty"
                        className="w-full bg-transparent border-b border-[#d0c5b5] py-2 text-sm focus:outline-none focus:border-[#745a27] placeholder:text-[#d0c5b5]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-end mb-3">
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-[#7A6E63]">
                      Image Upload (Max 7, Optional)
                    </label>
                    <span className="text-xs text-[#7A6E63]">
                      {newVariant.images.length}/7
                    </span>
                  </div>

                  {newVariant.images.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      {newVariant.images.map((img, index) => (
                        <div
                          key={index}
                          className="relative aspect-[4/5] bg-[#f5f3f0]"
                        >
                          <img
                            src={img.previewUrl}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="absolute top-1 right-1 bg-white/90 p-1 text-[#ba1a1a] hover:bg-white transition-colors cursor-pointer"
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {newVariant.images.length < 7 && (
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="block w-full text-xs text-[#7A6E63]
                        file:mr-4 file:py-2 file:px-4
                        file:border file:border-[#e4e2df] file:bg-[#f5f3f0] file:text-[#1b1c1a]
                        hover:file:bg-[#e4e2df] file:cursor-pointer file:uppercase file:text-[10px] file:tracking-[0.16em]
                        cursor-pointer"
                    />
                  )}
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  disabled={savingVariant}
                  onClick={handleAddNewVariant}
                  className="bg-[#1b1c1a] text-[#fbf9f6] px-8 py-3 uppercase tracking-[0.22em] text-[10px] font-medium hover:bg-[#745a27] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {savingVariant ? "Saving..." : "Save Variant"}
                </button>
              </div>
            </div>
          )}

          {localVariants.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#7A6E63]">
              <p>No variants have been created yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {localVariants.map((variant, idx) => (
                <div
                  key={variant._id || idx}
                  className="bg-[#ffffff] border border-[#e4e2df] flex flex-col pt-4"
                >
                  <div className="px-5 flex gap-4 mb-4">
                    <div className="w-16 h-20 bg-[#f5f3f0] shrink-0 overflow-hidden">
                      {variant.images && variant.images.length > 0 ? (
                        <img
                          src={variant.images[0].url}
                          alt="Variant"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] uppercase text-[#7A6E63]">
                          N/A
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex flex-wrap gap-1.5">
                          {Object.entries(variant.attributes || {}).map(
                            ([key, val]) => (
                              <span
                                key={key}
                                className="bg-[#f5f3f0] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#4d463a]"
                              >
                                <span className="text-[#7A6E63]">{key}:</span>{" "}
                                {val}
                              </span>
                            ),
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteVariant(variant)}
                          aria-label="Delete variant"
                          className="text-[#ba1a1a] hover:opacity-70 p-1 cursor-pointer shrink-0"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                      <div className="text-xs font-medium text-[#1b1c1a]">
                        {variant.price?.amount
                          ? `${variant.price.currency || product.price?.currency} ${Number(variant.price.amount).toLocaleString("en-IN")}`
                          : "Base Price"}
                      </div>
                    </div>
                  </div>

                  {(() => {
                    const savedVariant = (product?.variants || []).find(
                      (v) => v._id === variant._id,
                    );
                    const isStockModified =
                      savedVariant !== undefined &&
                      String(variant.stock ?? 0) !==
                        String(savedVariant.stock ?? 0);

                    return (
                      <div className="mt-auto border-t border-[#e4e2df] bg-[#fbf9f6] flex items-center px-5 py-3 justify-between gap-3">
                        <label className="text-[10px] text-[#7A6E63] uppercase tracking-[0.16em]">
                          Stock
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            value={variant.stock ?? 0}
                            onChange={(e) =>
                              handleStockChange(idx, e.target.value)
                            }
                            className="w-20 bg-transparent border-b border-[#d0c5b5] py-1 text-right text-sm focus:outline-none focus:border-[#745a27]"
                          />
                          {isStockModified && (
                            <button
                              type="button"
                              disabled={savingStockId === variant._id}
                              onClick={() => handleSaveVariantStock(variant)}
                              className="px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {savingStockId === variant._id ? "..." : "Save"}
                            </button>
                          )}
                          {!isStockModified && savedStockId === variant._id && (
                            <span className="px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] text-[#745a27] bg-[#f5f0e4] border border-[#C9A96E]">
                              Saved
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default SellerProductDetails;
