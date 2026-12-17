import React, { useEffect, useState, useMemo } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct";
import { useCart } from "../../cart/hook/useCart";
import {
  fetchWishlist,
  toggleWishlistItem,
} from "../../wishlist/service/wishlist.api";
import { fetchProductReviews } from "../../orders/service/order.api";

const ProductDetail = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedAttributes, setSelectedAttributes] = useState({});
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);

  const [inWishlist, setInWishlist] = useState(false);
  const [reviewsData, setReviewsData] = useState({
    reviews: [],
    averageRating: 0,
    totalReviews: 0,
  });

  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const { handleGetProductById } = useProduct();
  const { handleAddItem, handleGetCart } = useCart();

  async function fetchProductDetails() {
    try {
      setLoading(true);
      setNotFound(false);
      const data = await handleGetProductById(productId);
      const resolved = data?.product || data;
      if (!resolved) {
        setNotFound(true);
      } else {
        setProduct(resolved);
      }
    } catch (error) {
      console.error("Failed to fetch product details", error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProductDetails();
    fetchProductReviews(productId)
      .then((res) =>
        setReviewsData({
          reviews: res.reviews || [],
          averageRating: res.averageRating || 0,
          totalReviews: res.totalReviews || 0,
        }),
      )
      .catch((err) => console.error("Failed to fetch reviews", err));
  }, [productId]);

  useEffect(() => {
    if (user?.role === "buyer") {
      fetchWishlist()
        .then((res) => {
          const exists = (res.wishlist?.productIds || []).some(
            (p) => (typeof p === "string" ? p : p._id) === productId,
          );
          setInWishlist(exists);
        })
        .catch(() => {});
    } else {
      setInWishlist(false);
    }
  }, [productId, user?.id, user?.role]);

  useEffect(() => {
    if (product?.variants?.length > 0) {
      setSelectedAttributes(product.variants[0].attributes || {});
    }
  }, [product]);

  const activeVariant = useMemo(() => {
    if (!product?.variants || product.variants.length === 0) return null;
    return product.variants.find((v) => {
      if (!v.attributes) return false;
      const vKeys = Object.keys(v.attributes);
      const sKeys = Object.keys(selectedAttributes);
      const isMatch = vKeys.every(
        (k) => v.attributes[k] === selectedAttributes[k],
      );
      return vKeys.length === sKeys.length && isMatch;
    });
  }, [product, selectedAttributes]);

  const availableAttributes = useMemo(() => {
    if (!product?.variants) return {};
    const attrs = {};
    product.variants.forEach((variant) => {
      if (variant.attributes) {
        Object.entries(variant.attributes).forEach(([key, value]) => {
          if (!attrs[key]) attrs[key] = new Set();
          attrs[key].add(value);
        });
      }
    });
    Object.keys(attrs).forEach((key) => {
      attrs[key] = Array.from(attrs[key]);
    });
    return attrs;
  }, [product]);

  useEffect(() => {
    setSelectedImage(0);
  }, [activeVariant]);

  const handleAttributeChange = (attrName, value) => {
    const newAttrs = { ...selectedAttributes, [attrName]: value };

    const exactMatch = product.variants.find((v) => {
      const vAttrs = v.attributes || {};
      return (
        Object.keys(newAttrs).every((k) => newAttrs[k] === vAttrs[k]) &&
        Object.keys(vAttrs).every((k) => newAttrs[k] === vAttrs[k])
      );
    });

    if (exactMatch) {
      setSelectedAttributes(exactMatch.attributes);
    } else {
      const fallbackVariant = product.variants.find(
        (v) => v.attributes && v.attributes[attrName] === value,
      );
      if (fallbackVariant) {
        setSelectedAttributes(fallbackVariant.attributes);
      } else {
        setSelectedAttributes(newAttrs);
      }
    }
  };

  const addSelectedVariantToCart = async () => {
    setActionError("");
    setActionMessage("");

    if (!user) {
      navigate("/login");
      return false;
    }

    if (user.role !== "buyer") {
      setActionError("Please sign in with a customer account to shop.");
      return false;
    }

    if (!activeVariant?._id) {
      setActionError("No variant available for this product.");
      return false;
    }

    if ((activeVariant.stock ?? 0) <= 0) {
      setActionError("Selected variant is currently out of stock.");
      return false;
    }

    try {
      setAddingToCart(true);
      await handleAddItem({
        productId: product._id,
        variantId: activeVariant._id,
      });
      await handleGetCart();
      return true;
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to add item to cart.",
      );
      return false;
    } finally {
      setAddingToCart(false);
    }
  };

  const onAddToCart = async () => {
    const ok = await addSelectedVariantToCart();
    if (ok) {
      setActionMessage("Added to your cart.");
    }
  };

  const onBuyNow = async () => {
    const ok = await addSelectedVariantToCart();
    if (ok) {
      navigate("/cart");
    }
  };

  const onToggleWishlist = async () => {
    setActionError("");
    setActionMessage("");
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role !== "buyer") {
      setActionError("Wishlist is available for customer accounts.");
      return;
    }

    try {
      const res = await toggleWishlistItem(product._id);
      setInWishlist(res.inWishlist);
      setActionMessage(
        res.inWishlist ? "Saved to your wishlist." : "Removed from wishlist.",
      );
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to update wishlist.",
      );
    }
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center selection:bg-[#C9A96E]/30"
        style={{ backgroundColor: "#fbf9f6" }}
      >
        <p
          style={{ fontFamily: "'Inter', sans-serif", color: "#B5ADA3" }}
          className="text-[10px] uppercase tracking-[0.2em] font-medium animate-pulse"
        >
          Loading product...
        </p>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div
        className="min-h-[80vh] flex flex-col items-center justify-center px-6 text-center gap-5 selection:bg-[#C9A96E]/30"
        style={{
          backgroundColor: "#fbf9f6",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <span
          className="text-[10px] uppercase tracking-[0.24em] font-medium"
          style={{ color: "#C9A96E" }}
        >
          Storefront
        </span>
        <h1
          className="text-4xl md:text-5xl font-light"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: "#1b1c1a",
          }}
        >
          Product not found
        </h1>
        <p className="text-sm max-w-md" style={{ color: "#7A6E63" }}>
          This product may have been removed or is no longer available.
        </p>
        <Link
          to="/"
          className="mt-2 px-8 py-3.5 text-[10px] uppercase tracking-[0.22em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const hasVariants = Boolean(product.variants && product.variants.length > 0);
  const canPurchase =
    hasVariants && Boolean(activeVariant?._id) && (activeVariant?.stock ?? 0) > 0;

  const displayImages =
    activeVariant?.images && activeVariant.images.length > 0
      ? activeVariant.images
      : product.images && product.images.length > 0
        ? product.images
        : [{ url: "/snitch_editorial_warm.png" }];

  const displayPrice = activeVariant?.price?.amount
    ? activeVariant.price
    : product.price;

  return (
    <div
      className="min-h-screen selection:bg-[#C9A96E]/30 pb-24"
      style={{
        backgroundColor: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="max-w-7xl mx-auto px-8 lg:px-16 xl:px-24 pt-12 lg:pt-20">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-24 items-start">
          <div className="w-full lg:w-[65%] flex flex-col-reverse md:flex-row gap-4 lg:gap-6">
            {displayImages.length > 1 && (
              <div className="flex flex-row md:flex-col gap-4 overflow-x-auto md:overflow-y-auto pb-2 md:pb-0 w-full md:w-20 lg:w-24 flex-shrink-0 md:max-h-[calc(100vh-200px)]">
                {displayImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`flex-shrink-0 w-20 md:w-full aspect-[4/5] overflow-hidden transition-all duration-300 ${
                      selectedImage === idx
                        ? "opacity-100 ring-1 ring-[#C9A96E] ring-offset-2"
                        : "opacity-50 hover:opacity-100"
                    }`}
                    style={{
                      backgroundColor: "#f5f3f0",
                      "--tw-ring-offset-color": "#fbf9f6",
                    }}
                  >
                    <img
                      src={img.url}
                      alt={`View ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div
              className="relative w-full aspect-[4/5] overflow-hidden group"
              style={{ backgroundColor: "#f5f3f0" }}
            >
              <img
                src={displayImages[selectedImage]?.url || displayImages[0].url}
                alt={product.title}
                className="w-full h-full object-cover transition-opacity duration-500"
              />
              {displayImages.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setSelectedImage((prev) =>
                        prev === 0 ? displayImages.length - 1 : prev - 1,
                      )
                    }
                    className="absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 border"
                    style={{
                      backgroundColor: "rgba(251,249,246,0.8)",
                      borderColor: "#e4e2df",
                      color: "#1b1c1a",
                    }}
                    aria-label="Previous image"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.2"
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={() =>
                      setSelectedImage((prev) =>
                        prev === displayImages.length - 1 ? 0 : prev + 1,
                      )
                    }
                    className="absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 border"
                    style={{
                      backgroundColor: "rgba(251,249,246,0.8)",
                      borderColor: "#e4e2df",
                      color: "#1b1c1a",
                    }}
                    aria-label="Next image"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.2"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="w-full lg:w-[35%] lg:sticky lg:top-24 flex flex-col pt-4">
            {product.category?.name && (
              <span
                className="text-[10px] uppercase tracking-[0.24em] font-medium mb-3"
                style={{ color: "#C9A96E" }}
              >
                {product.category.name}
              </span>
            )}

            <h1
              className="text-4xl md:text-5xl font-light leading-[1.05] mb-5"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              {product.title}
            </h1>

            <div className="mb-8 flex items-center justify-between">
              <span
                className="text-sm uppercase tracking-[0.2em] font-medium"
                style={{ color: "#1b1c1a" }}
              >
                {displayPrice?.currency}{" "}
                {displayPrice?.amount?.toLocaleString()}
              </span>
              {reviewsData.totalReviews > 0 && (
                <span className="text-xs" style={{ color: "#7A6E63" }}>
                  <span style={{ color: "#C9A96E" }}>★</span>{" "}
                  {reviewsData.averageRating} ({reviewsData.totalReviews})
                </span>
              )}
            </div>

            <div
              className="h-px w-full mb-8"
              style={{ backgroundColor: "#e4e2df" }}
            />

            {!hasVariants ? (
              <div
                className="mb-6 px-4 py-3 text-xs border"
                style={{
                  backgroundColor: "#f5f3f0",
                  borderColor: "#e4e2df",
                  color: "#7A6E63",
                }}
              >
                No variants available
              </div>
            ) : (
              Object.entries(availableAttributes).map(([attrName, values]) => (
                <div key={attrName} className="mb-6">
                  <h3
                    className="text-[10px] uppercase tracking-[0.24em] font-medium mb-3"
                    style={{ color: "#C9A96E" }}
                  >
                    {attrName}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {values.map((val) => {
                      const isSelected = selectedAttributes[attrName] === val;
                      return (
                        <button
                          key={val}
                          onClick={() => handleAttributeChange(attrName, val)}
                          className={`px-4 py-2 text-[11px] uppercase tracking-[0.15em] font-medium transition-all duration-300 border cursor-pointer ${
                            isSelected
                              ? "border-[#1b1c1a] bg-[#1b1c1a] text-[#fbf9f6]"
                              : "border-[#d0c5b5] text-[#1b1c1a] hover:border-[#1b1c1a]"
                          }`}
                          style={
                            isSelected ? {} : { backgroundColor: "transparent" }
                          }
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}

            {activeVariant && activeVariant.stock !== undefined && (
              <div className="mb-6">
                <span
                  className={`text-[10px] uppercase tracking-[0.2em] font-medium ${
                    activeVariant.stock > 0 ? "text-green-700" : "text-red-700"
                  }`}
                >
                  {activeVariant.stock > 0
                    ? `${activeVariant.stock} in stock`
                    : "Out of stock"}
                </span>
              </div>
            )}

            <div className="mb-10">
              <h3
                className="text-[10px] uppercase tracking-[0.24em] font-medium mb-4"
                style={{ color: "#C9A96E" }}
              >
                The Details
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "#7A6E63" }}
              >
                {product.description}
              </p>
            </div>

            {actionError && (
              <div
                className="mb-4 px-4 py-3 text-xs border"
                style={{
                  color: "#ba1a1a",
                  backgroundColor: "rgba(186, 26, 26, 0.06)",
                  borderColor: "rgba(186, 26, 26, 0.25)",
                }}
              >
                {actionError}
              </div>
            )}

            {actionMessage && (
              <div
                className="mb-4 px-4 py-3 text-xs border"
                style={{
                  color: "#5a4312",
                  backgroundColor: "rgba(201, 169, 110, 0.14)",
                  borderColor: "#C9A96E",
                }}
              >
                {actionMessage}
              </div>
            )}

            <div className="flex flex-col gap-3 mt-auto">
              <button
                type="button"
                disabled={!canPurchase || addingToCart}
                onClick={onAddToCart}
                className="w-full py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: "#1b1c1a",
                  color: "#fbf9f6",
                }}
              >
                {addingToCart
                  ? "Adding..."
                  : !hasVariants
                    ? "Unavailable"
                    : "Add to Cart"}
              </button>

              <button
                type="button"
                disabled={!canPurchase || addingToCart}
                onClick={onBuyNow}
                className="w-full py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300 border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: "transparent",
                  borderColor: "#d0c5b5",
                  color: "#1b1c1a",
                }}
              >
                Buy Now
              </button>

              <button
                type="button"
                onClick={onToggleWishlist}
                className="w-full py-3.5 text-[10px] uppercase tracking-[0.22em] font-medium transition-all duration-300 border cursor-pointer"
                style={{
                  backgroundColor: inWishlist ? "#f5f3f0" : "transparent",
                  borderColor: inWishlist ? "#C9A96E" : "#e4e2df",
                  color: inWishlist ? "#745a27" : "#7A6E63",
                }}
              >
                {inWishlist ? "Saved in Wishlist ♥" : "Add to Wishlist ♡"}
              </button>
            </div>

            <div
              className="mt-12 space-y-4 text-[10px] uppercase tracking-[0.1em]"
              style={{ color: "#B5ADA3" }}
            >
              <div
                className="flex justify-between border-b pb-3"
                style={{ borderColor: "#e4e2df" }}
              >
                <span>Shipping</span>
                <span>Complimentary over INR 15,000</span>
              </div>
              <div
                className="flex justify-between border-b pb-3"
                style={{ borderColor: "#e4e2df" }}
              >
                <span>Returns</span>
                <span>Within 14 days of delivery</span>
              </div>
              <div
                className="flex justify-between border-b pb-3"
                style={{ borderColor: "#e4e2df" }}
              >
                <span>Authenticity</span>
                <span>100% Guaranteed</span>
              </div>
            </div>
          </div>
        </div>

        <section
          className="mt-20 pt-14 border-t"
          style={{ borderColor: "#e4e2df" }}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span
                className="text-[10px] uppercase tracking-[0.24em] font-medium"
                style={{ color: "#C9A96E" }}
              >
                Reviews
              </span>
              <h2
                className="text-3xl lg:text-4xl font-light mt-2"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: "#1b1c1a",
                }}
              >
                Customer Reviews
              </h2>
            </div>

            <div className="text-xs" style={{ color: "#7A6E63" }}>
              {reviewsData.totalReviews > 0 ? (
                <span>
                  <span style={{ color: "#C9A96E" }}>★</span>{" "}
                  <strong style={{ color: "#1b1c1a" }}>
                    {reviewsData.averageRating}
                  </strong>{" "}
                  / 5 · {reviewsData.totalReviews}{" "}
                  {reviewsData.totalReviews === 1 ? "review" : "reviews"}
                </span>
              ) : (
                <span>No reviews yet</span>
              )}
            </div>
          </div>

          {reviewsData.reviews.length === 0 ? (
            <div
              className="p-10 text-center border"
              style={{ backgroundColor: "#f5f3f0", borderColor: "#e4e2df" }}
            >
              <p className="text-sm" style={{ color: "#7A6E63" }}>
                Be the first to review this product after purchasing.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviewsData.reviews.map((review) => (
                <div
                  key={review._id}
                  className="p-6 bg-[#ffffff] border border-[#e4e2df] flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className="text-xs tracking-widest"
                        style={{ color: "#C9A96E" }}
                      >
                        {"★".repeat(review.rating)}
                        <span style={{ color: "#e4e2df" }}>
                          {"★".repeat(5 - review.rating)}
                        </span>
                      </span>
                      <span className="text-[10px] text-[#B5ADA3]">
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString()
                          : ""}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="text-sm leading-relaxed text-[#4d463a]">
                        {review.comment}
                      </p>
                    )}
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#7A6E63]">
                    — {review.customer?.fullname || "Verified Buyer"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProductDetail;
