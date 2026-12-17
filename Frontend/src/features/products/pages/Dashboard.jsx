import React, { useEffect, useState } from "react";
import { useProduct } from "../hooks/useProduct";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";
import { setSellerProducts } from "../state/product.slice";

const Dashboard = () => {
  const {
    handleGetSellerProducts,
    handleGetSellerSummary,
    handleDeleteProduct,
  } = useProduct();
  const sellerProducts = useSelector((state) => state.product.sellerProducts);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");
      const [, summaryData] = await Promise.all([
        handleGetSellerProducts(),
        handleGetSellerSummary(),
      ]);
      setSummary(summaryData);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load seller dashboard.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const onDeleteProduct = async (product) => {
    if (
      !window.confirm(
        `Delete listing "${product.title}"? This action cannot be undone.`,
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      await handleDeleteProduct(product._id);
      dispatch(
        setSellerProducts(
          sellerProducts.filter((item) => item._id !== product._id),
        ),
      );
      const updatedSummary = await handleGetSellerSummary();
      setSummary(updatedSummary);
      setSuccess(`Deleted "${product.title}".`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete listing.");
    }
  };

  const getTotalStock = (variants = []) =>
    variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);

  return (
    <div
      className="min-h-screen selection:bg-[#C9A96E]/30 pb-24"
      style={{
        backgroundColor: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 xl:px-24">
        <div className="pt-12 pb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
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
              Seller Dashboard
            </h1>
            <div
              className="mt-4 w-14 h-px"
              style={{ backgroundColor: "#C9A96E" }}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/seller/orders"
              className="py-3.5 px-6 text-[10px] uppercase tracking-[0.22em] font-medium border border-[#d0c5b5] bg-[#ffffff] text-[#1b1c1a] hover:border-[#C9A96E] transition-colors"
            >
              View Orders
            </Link>
            <Link
              to="/seller/profile"
              className="py-3.5 px-6 text-[10px] uppercase tracking-[0.22em] font-medium border border-[#d0c5b5] bg-[#ffffff] text-[#1b1c1a] hover:border-[#C9A96E] transition-colors"
            >
              Store Profile
            </Link>
            <button
              type="button"
              onClick={() => navigate("/seller/create-product")}
              className="py-3.5 px-7 text-[10px] uppercase tracking-[0.24em] font-medium transition-all duration-300 cursor-pointer"
              style={{
                backgroundColor: "#1b1c1a",
                color: "#fbf9f6",
              }}
            >
              New Listing
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          <div className="p-6 bg-[#ffffff] border border-[#e4e2df]">
            <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-[#7A6E63]">
              Total Listings
            </span>
            <p
              className="mt-3 text-3xl font-light text-[#1b1c1a]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              {summary?.totalProducts ?? sellerProducts?.length ?? 0}
            </p>
          </div>

          <div className="p-6 bg-[#ffffff] border border-[#e4e2df]">
            <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-[#7A6E63]">
              Low Stock Alerts
            </span>
            <p
              className="mt-3 text-3xl font-light"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color:
                  (summary?.lowStockCount || 0) > 0 ? "#ba1a1a" : "#1b1c1a",
              }}
            >
              {summary?.lowStockCount ?? 0}
            </p>
          </div>

          <div className="p-6 bg-[#ffffff] border border-[#e4e2df]">
            <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-[#7A6E63]">
              Incoming Orders
            </span>
            <p
              className="mt-3 text-3xl font-light text-[#1b1c1a]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              {summary?.totalOrders ?? 0}
            </p>
          </div>

          <div className="p-6 bg-[#ffffff] border border-[#e4e2df]">
            <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-[#7A6E63]">
              Total Revenue
            </span>
            <p
              className="mt-3 text-3xl font-light text-[#745a27]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              INR {Number(summary?.totalRevenue || 0).toLocaleString("en-IN")}
            </p>
          </div>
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
              Loading your listings...
            </p>
          </div>
        ) : sellerProducts && sellerProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {sellerProducts.map((product) => {
              const imageUrl =
                product.images && product.images.length > 0
                  ? product.images[0].url
                  : "/snitch_editorial_warm.png";
              const variantCount = product.variants?.length || 0;
              const totalStock = getTotalStock(product.variants);

              return (
                <div
                  key={product._id}
                  className="bg-[#ffffff] border border-[#e4e2df] flex flex-col justify-between"
                >
                  <div>
                    <div
                      onClick={() => navigate(`/seller/product/${product._id}`)}
                      className="relative aspect-[4/5] overflow-hidden cursor-pointer group"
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
                            backgroundColor: "rgba(251, 249, 246, 0.92)",
                            color: "#4d463a",
                          }}
                        >
                          {product.category.name}
                        </span>
                      )}
                    </div>

                    <div className="p-5 flex flex-col gap-2">
                      <h3
                        className="text-xl leading-snug truncate"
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

                      <div className="pt-2 flex items-center justify-between text-[10px] uppercase tracking-[0.16em]">
                        <span className="font-medium text-[#1b1c1a]">
                          {product.price?.currency}{" "}
                          {product.price?.amount?.toLocaleString("en-IN")}
                        </span>
                        <span className="text-[#7A6E63]">
                          {variantCount}{" "}
                          {variantCount === 1 ? "variant" : "variants"} ·{" "}
                          {totalStock} in stock
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/seller/product/${product._id}`)}
                      className="flex-1 py-2.5 text-[10px] uppercase tracking-[0.18em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer"
                    >
                      Manage
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProduct(product)}
                      className="px-3.5 py-2.5 text-[10px] uppercase tracking-[0.16em] border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-24 text-center flex flex-col items-center bg-[#ffffff] border border-[#e4e2df] px-6">
            <span
              className="text-[10px] uppercase tracking-[0.2em] font-medium mb-4"
              style={{ color: "#C9A96E" }}
            >
              No Products Yet
            </span>
            <p
              className="max-w-md mx-auto text-lg leading-relaxed mb-8"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#7A6E63",
              }}
            >
              You haven&apos;t added any products yet. Create your first listing
              to get started.
            </p>
            <button
              type="button"
              onClick={() => navigate("/seller/create-product")}
              className="px-8 py-3.5 text-[10px] uppercase tracking-[0.22em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer"
            >
              Create First Listing
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
