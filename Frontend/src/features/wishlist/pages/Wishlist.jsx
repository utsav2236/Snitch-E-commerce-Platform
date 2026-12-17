import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import { fetchWishlist, toggleWishlistItem } from "../service/wishlist.api";
import { useCart } from "../../cart/hook/useCart";

const formatVariantLabel = (variant, index) => {
  const attrs = variant?.attributes || {};
  const size = attrs.Size || attrs.size;
  const color = attrs.Color || attrs.color;
  if (size || color) {
    return [size, color].filter(Boolean).join(" / ");
  }
  const entries = Object.entries(attrs);
  if (entries.length > 0) {
    return entries.map(([k, v]) => `${k}: ${v}`).join(" / ");
  }
  return `Variant ${index + 1}`;
};

const Wishlist = () => {
  const [items, setItems] = useState([]);
  const [selectedVariants, setSelectedVariants] = useState({});
  const [loading, setLoading] = useState(true);
  const [movingId, setMovingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { handleAddItem, handleGetCart } = useCart();

  const loadWishlist = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchWishlist();
      const loadedItems = data.wishlist?.productIds || [];
      setItems(loadedItems);

      const defaults = {};
      loadedItems.forEach((product) => {
        const firstInStock = (product.variants || []).find(
          (v) => (Number(v.stock) || 0) > 0,
        );
        if (firstInStock) {
          defaults[product._id] = firstInStock._id;
        }
      });
      setSelectedVariants(defaults);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load wishlist.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleRemove = async (productId) => {
    try {
      setError("");
      setSuccess("");
      await toggleWishlistItem(productId);
      setItems((prev) => prev.filter((item) => item._id !== productId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update wishlist.");
    }
  };

  const handleMoveToCart = async (product, inStockVariants) => {
    if (inStockVariants.length === 0) return;

    const chosenVariantId =
      selectedVariants[product._id] || inStockVariants[0]._id;
    const chosenVariant = inStockVariants.find(
      (v) => v._id === chosenVariantId,
    );
    if (!chosenVariant) return;

    try {
      setMovingId(product._id);
      setError("");
      setSuccess("");
      await handleAddItem({
        productId: product._id,
        variantId: chosenVariant._id,
      });
      await handleGetCart();
      await toggleWishlistItem(product._id);
      setItems((prev) => prev.filter((item) => item._id !== product._id));
      setSuccess(`Moved "${product.title}" to cart.`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to move item to cart.",
      );
    } finally {
      setMovingId("");
    }
  };

  return (
    <div
      className="min-h-screen pb-24 selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 xl:px-24 pt-12 lg:pt-20">
        <div className="mb-12">
          <span
            className="text-[10px] uppercase tracking-[0.24em] font-medium block mb-3"
            style={{ color: "#C9A96E" }}
          >
            Saved Items
          </span>
          <h1
            className="text-4xl lg:text-6xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            Your Wishlist
          </h1>
          <div
            className="mt-4 w-14 h-px"
            style={{ backgroundColor: "#C9A96E" }}
          />
        </div>

        {error && (
          <div
            className="mb-8 px-4 py-3 text-xs border"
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
            className="mb-8 px-4 py-3 text-xs border"
            style={{
              color: "#5a4312",
              backgroundColor: "rgba(201, 169, 110, 0.14)",
              borderColor: "#C9A96E",
            }}
          >
            {success}
          </div>
        )}

        {loading ? (
          <div className="py-24 text-center">
            <p
              className="text-[10px] uppercase tracking-[0.22em] animate-pulse"
              style={{ color: "#B5ADA3" }}
            >
              Loading wishlist...
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center border border-[#e4e2df] bg-[#ffffff] px-6">
            <p
              className="text-3xl font-light mb-3"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              Your wishlist is empty.
            </p>
            <p className="text-sm mb-8" style={{ color: "#7A6E63" }}>
              Save your favorite products to revisit them anytime.
            </p>
            <Link
              to="/"
              className="inline-block px-8 py-3.5 text-[10px] uppercase tracking-[0.22em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {items.map((product) => {
              const imageUrl =
                product.images?.[0]?.url || "/snitch_editorial_warm.png";
              const inStockVariants = (product.variants || []).filter(
                (v) => (Number(v.stock) || 0) > 0,
              );
              const hasStock = inStockVariants.length > 0;
              const isMoving = movingId === product._id;

              return (
                <div
                  key={product._id}
                  className="bg-[#ffffff] border border-[#e4e2df] flex flex-col justify-between"
                >
                  <div>
                    <Link
                      to={`/product/${product._id}`}
                      className="block relative aspect-[4/5] bg-[#f5f3f0] overflow-hidden group"
                    >
                      <img
                        src={imageUrl}
                        alt={product.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      {product.category?.name && (
                        <span
                          className="absolute top-3 left-3 px-2.5 py-1 text-[9px] uppercase tracking-[0.16em]"
                          style={{
                            backgroundColor: "rgba(251, 249, 246, 0.9)",
                            color: "#4d463a",
                          }}
                        >
                          {product.category.name}
                        </span>
                      )}
                    </Link>

                    <div className="p-5 space-y-2">
                      <Link
                        to={`/product/${product._id}`}
                        className="block text-xl font-normal truncate hover:text-[#745a27] transition-colors"
                        style={{
                          fontFamily: "'Cormorant Garamond', serif",
                          color: "#1b1c1a",
                        }}
                      >
                        {product.title}
                      </Link>
                      <p className="text-xs font-medium text-[#745a27]">
                        {product.price?.currency || "INR"}{" "}
                        {Number(product.price?.amount || 0).toLocaleString(
                          "en-IN",
                        )}
                      </p>

                      {inStockVariants.length > 1 && (
                        <div className="pt-2">
                          <select
                            aria-label={`Select variant for ${product.title}`}
                            value={
                              selectedVariants[product._id] ||
                              inStockVariants[0]._id
                            }
                            onChange={(e) =>
                              setSelectedVariants((prev) => ({
                                ...prev,
                                [product._id]: e.target.value,
                              }))
                            }
                            className="w-full px-2.5 py-1.5 text-[11px] bg-[#fbf9f6] border border-[#e4e2df] text-[#1b1c1a] outline-none focus:border-[#C9A96E] cursor-pointer"
                          >
                            {inStockVariants.map((variant, idx) => (
                              <option key={variant._id} value={variant._id}>
                                {formatVariantLabel(variant, idx)}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex gap-2">
                    <button
                      type="button"
                      disabled={!hasStock || isMoving}
                      onClick={() => handleMoveToCart(product, inStockVariants)}
                      className="flex-1 py-2.5 text-center text-[10px] uppercase tracking-[0.18em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {!hasStock
                        ? "Out of Stock"
                        : isMoving
                          ? "Moving..."
                          : "Move to Cart"}
                    </button>
                    <button
                      type="button"
                      disabled={isMoving}
                      onClick={() => handleRemove(product._id)}
                      className="px-3.5 py-2.5 text-[10px] uppercase tracking-[0.16em] border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer disabled:opacity-40"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
