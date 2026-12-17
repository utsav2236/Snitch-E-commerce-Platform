import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct";
import { Navigate, useNavigate } from "react-router";
import {
  fetchWishlist,
  toggleWishlistItem,
} from "../../wishlist/service/wishlist.api";

const Home = () => {
  const products = useSelector((state) => state.product.products);
  const user = useSelector((state) => state.auth.user);
  const authLoading = useSelector((state) => state.auth.loading);
  const { handleGetAllProducts, handleGetCategories } = useProduct();

  const [categories, setCategories] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [loadingProducts, setLoadingProducts] = useState(false);

  const navigate = useNavigate();

  const isSeller = !authLoading && user?.role === "seller";

  useEffect(() => {
    if (isSeller) return;
    handleGetCategories()
      .then((cats) => setCategories(cats))
      .catch((err) => console.error("Failed to load categories", err));
  }, [isSeller]);

  useEffect(() => {
    if (isSeller) return;
    setLoadingProducts(true);
    handleGetAllProducts({
      search: appliedSearch,
      category: selectedCategory,
    })
      .catch((err) => console.error("Failed to fetch products", err))
      .finally(() => setLoadingProducts(false));
  }, [appliedSearch, selectedCategory, isSeller]);

  useEffect(() => {
    if (user?.role === "buyer") {
      fetchWishlist()
        .then((data) => {
          const ids = (data.wishlist?.productIds || []).map((p) =>
            typeof p === "string" ? p : p._id,
          );
          setWishlistIds(new Set(ids));
        })
        .catch((err) => console.error("Failed to fetch wishlist", err));
    } else {
      setWishlistIds(new Set());
    }
  }, [user?.id, user?.role]);

  const sortedProducts = useMemo(() => {
    const list = [...(products || [])];
    if (sortOrder === "price-asc") {
      list.sort((a, b) => (a.price?.amount || 0) - (b.price?.amount || 0));
    } else if (sortOrder === "price-desc") {
      list.sort((a, b) => (b.price?.amount || 0) - (a.price?.amount || 0));
    } else {
      list.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      );
    }
    return list;
  }, [products, sortOrder]);

  if (isSeller) {
    if (user.sellerStatus === "pending") {
      return (
        <Navigate
          to={
            !user.idProof
              ? "/seller-complete-registration"
              : "/seller-status?status=pending"
          }
          replace
        />
      );
    }
    if (user.sellerStatus === "declined") {
      return <Navigate to="/seller-status?status=declined" replace />;
    }
    return <Navigate to="/seller/dashboard" replace />;
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setAppliedSearch(searchInput);
  };

  const handleWishlistToggle = async (e, productId) => {
    e.stopPropagation();
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role !== "buyer") return;

    try {
      const data = await toggleWishlistItem(productId);
      setWishlistIds((prev) => {
        const next = new Set(prev);
        if (data.inWishlist) {
          next.add(productId);
        } else {
          next.delete(productId);
        }
        return next;
      });
    } catch (err) {
      console.error("Wishlist toggle failed", err);
    }
  };

  return (
    <div
      className="w-full selection:bg-[#C9A96E]/30 flex flex-col flex-1"
      style={{
        backgroundColor: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 xl:px-24 flex-1 w-full">
        <div className="pt-16 pb-12 text-center flex flex-col items-center">
          <span
            className="text-[10px] uppercase tracking-[0.24em] font-medium mb-6"
            style={{ color: "#C9A96E" }}
          >
            The Collection
          </span>
          <h1
            className="text-5xl lg:text-7xl font-light leading-tight mb-6"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            Latest Collection
          </h1>
          <p
            className="max-w-xl mx-auto text-sm leading-relaxed"
            style={{ color: "#7A6E63" }}
          >
            Explore our latest range of everyday essentials, designed for
            comfort and modern style.
          </p>
        </div>

        <div
          className="mb-12 pb-8 border-b space-y-6"
          style={{ borderColor: "#e4e2df" }}
        >
          <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-2 w-full md:max-w-md"
            >
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products..."
                className="flex-1 bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E] transition-colors"
                style={{ color: "#1b1c1a" }}
              />
              <button
                type="submit"
                className="px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] font-medium bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer"
              >
                Search
              </button>
              {appliedSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setAppliedSearch("");
                  }}
                  className="px-3 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#7A6E63] hover:text-[#1b1c1a] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </form>

            <div className="flex items-center gap-3 self-end md:self-auto">
              <label
                htmlFor="home-sort"
                className="text-[10px] uppercase tracking-[0.2em] font-medium"
                style={{ color: "#7A6E63" }}
              >
                Sort
              </label>
              <select
                id="home-sort"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="bg-[#ffffff] border border-[#e4e2df] px-3.5 py-2 text-xs outline-none focus:border-[#C9A96E] cursor-pointer"
                style={{ color: "#1b1c1a" }}
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className={`px-4 py-2 text-[10px] uppercase tracking-[0.18em] border transition-colors cursor-pointer ${
                  selectedCategory === ""
                    ? "bg-[#1b1c1a] text-[#fbf9f6] border-[#1b1c1a]"
                    : "bg-[#ffffff] text-[#4d463a] border-[#e4e2df] hover:border-[#C9A96E]"
                }`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => setSelectedCategory(cat._id)}
                  className={`px-4 py-2 text-[10px] uppercase tracking-[0.18em] border transition-colors cursor-pointer ${
                    selectedCategory === cat._id
                      ? "bg-[#1b1c1a] text-[#fbf9f6] border-[#1b1c1a]"
                      : "bg-[#ffffff] text-[#4d463a] border-[#e4e2df] hover:border-[#C9A96E]"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {loadingProducts ? (
          <div className="py-24 text-center">
            <p
              className="text-[10px] uppercase tracking-[0.22em] animate-pulse"
              style={{ color: "#B5ADA3" }}
            >
              Loading products...
            </p>
          </div>
        ) : sortedProducts && sortedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16 pb-32">
            {sortedProducts.map((product) => {
              const imageUrl =
                product.images && product.images.length > 0
                  ? product.images[0].url
                  : "/snitch_editorial_warm.png";
              const isWishlisted = wishlistIds.has(product._id);

              return (
                <div
                  onClick={() => navigate(`/product/${product._id}`)}
                  key={product._id}
                  className="group cursor-pointer flex flex-col"
                >
                  <div
                    className="relative aspect-[4/5] overflow-hidden mb-5"
                    style={{ backgroundColor: "#f5f3f0" }}
                  >
                    <img
                      src={imageUrl}
                      alt={product.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    {product.category?.name && (
                      <span
                        className="absolute top-3 left-3 px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] font-medium"
                        style={{
                          backgroundColor: "rgba(251, 249, 246, 0.9)",
                          color: "#4d463a",
                        }}
                      >
                        {product.category.name}
                      </span>
                    )}

                    {(!user || user.role === "buyer") && (
                      <button
                        type="button"
                        onClick={(e) => handleWishlistToggle(e, product._id)}
                        aria-label={
                          isWishlisted
                            ? "Remove from wishlist"
                            : "Add to wishlist"
                        }
                        className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center transition-colors cursor-pointer"
                        style={{
                          backgroundColor: "rgba(251, 249, 246, 0.9)",
                          color: isWishlisted ? "#ba1a1a" : "#4d463a",
                        }}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill={isWishlisted ? "currentColor" : "none"}
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <h3
                      className="text-xl leading-snug transition-colors duration-300 group-hover:text-[#C9A96E]"
                      style={{
                        fontFamily: "'Cormorant Garamond', serif",
                        color: "#1b1c1a",
                      }}
                    >
                      {product.title}
                    </h3>

                    <p
                      className="text-[12px] line-clamp-2 leading-relaxed"
                      style={{ color: "#7A6E63" }}
                    >
                      {product.description}
                    </p>

                    <div className="mt-2">
                      <span
                        className="text-[10px] uppercase tracking-[0.2em] font-medium"
                        style={{ color: "#1b1c1a" }}
                      >
                        {product.price?.currency}{" "}
                        {product.price?.amount?.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-24 text-center flex flex-col items-center">
            <h2
              className="text-2xl mb-4"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              No products available.
            </h2>
            <p
              className="max-w-md mx-auto text-sm leading-relaxed"
              style={{ color: "#7A6E63" }}
            >
              Try adjusting your search or category filter, or check back soon
              for new arrivals.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
