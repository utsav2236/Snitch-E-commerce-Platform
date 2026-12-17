import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  fetchMyOrders,
  cancelOrder,
  submitReview,
} from "../service/order.api";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [openReviewKey, setOpenReviewKey] = useState("");
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchMyOrders();
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      const data = await cancelOrder(orderId);
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId
            ? { ...o, orderStatus: data.order.orderStatus }
            : o,
        ),
      );
      setSuccess(`Order #${orderId.slice(-8).toUpperCase()} cancelled.`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not cancel order.");
    }
  };

  const toggleReviewForm = (key) => {
    if (openReviewKey === key) {
      setOpenReviewKey("");
    } else {
      setOpenReviewKey(key);
      setReviewForm({ rating: 5, comment: "" });
      setError("");
      setSuccess("");
    }
  };

  const handleReviewSubmit = async (e, orderId, productId) => {
    e.preventDefault();
    try {
      setSubmittingReview(true);
      setError("");
      setSuccess("");
      await submitReview({
        productId,
        orderId,
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment,
      });
      setOpenReviewKey("");
      setSuccess("Thank you — your review has been published.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const getBadgeStyle = (status) => {
    switch (status) {
      case "Delivered":
      case "Paid":
        return "bg-[#e9f0e8] text-[#2f5a2e] border-[#c4d8c2]";
      case "Cancelled":
      case "Failed":
        return "bg-[#ffdad6]/60 text-[#ba1a1a] border-[#ba1a1a]/30";
      case "Shipped":
      case "Confirmed":
        return "bg-[#f5f0e4] text-[#745a27] border-[#C9A96E]";
      default:
        return "bg-[#f5f3f0] text-[#4d463a] border-[#e4e2df]";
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
      <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-16 pt-12 lg:pt-20 space-y-10">
        <div>
          <span
            className="text-[10px] uppercase tracking-[0.24em] font-medium block mb-3"
            style={{ color: "#C9A96E" }}
          >
            Order History
          </span>
          <h1
            className="text-4xl lg:text-6xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            My Orders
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

        {loading ? (
          <div className="py-24 text-center">
            <p
              className="text-[10px] uppercase tracking-[0.22em] animate-pulse"
              style={{ color: "#B5ADA3" }}
            >
              Retrieving your orders...
            </p>
          </div>
        ) : orders.length === 0 ? (
          <div className="py-20 text-center bg-[#ffffff] border border-[#e4e2df] px-6">
            <p
              className="text-3xl font-light mb-3"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              No orders yet.
            </p>
            <p className="text-sm mb-8" style={{ color: "#7A6E63" }}>
              Once you place an order, you can track its status and review your
              items here.
            </p>
            <Link
              to="/"
              className="inline-block px-8 py-3.5 text-[10px] uppercase tracking-[0.22em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {orders.map((order) => {
              const canCancel =
                order.orderStatus === "Pending" ||
                order.orderStatus === "Confirmed";

              return (
                <div
                  key={order._id}
                  className="bg-[#ffffff] border border-[#e4e2df] p-6 md:p-8 space-y-6"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#e4e2df]">
                    <div className="space-y-1">
                      <p className="text-xs font-mono text-[#1b1c1a]">
                        Order #{order._id.slice(-8).toUpperCase()}
                      </p>
                      <p className="text-[11px] text-[#7A6E63]">
                        Placed on{" "}
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString()
                          : "—"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`px-3 py-1 text-[10px] uppercase tracking-[0.16em] border ${getBadgeStyle(order.orderStatus)}`}
                      >
                        {order.orderStatus}
                      </span>
                      {order.payment && (
                        <span
                          className={`px-3 py-1 text-[10px] uppercase tracking-[0.16em] border ${getBadgeStyle(order.payment.paymentStatus)}`}
                        >
                          {order.payment.paymentMethod} ·{" "}
                          {order.payment.paymentStatus}
                        </span>
                      )}
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(order._id)}
                          className="px-3.5 py-1 text-[10px] uppercase tracking-[0.16em] border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {(order.items || []).map((item, idx) => {
                      const reviewKey = `${order._id}-${item.product}`;
                      const isReviewOpen = openReviewKey === reviewKey;

                      return (
                        <div
                          key={item._id || idx}
                          className="p-4 bg-[#fbf9f6] border border-[#f0ede8] space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <div className="w-16 h-20 bg-[#f5f3f0] shrink-0 overflow-hidden">
                                <img
                                  src={
                                    item.image || "/snitch_editorial_warm.png"
                                  }
                                  alt={item.productName}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <Link
                                  to={`/product/${item.product}`}
                                  className="text-lg hover:text-[#745a27] transition-colors"
                                  style={{
                                    fontFamily: "'Cormorant Garamond', serif",
                                    color: "#1b1c1a",
                                  }}
                                >
                                  {item.productName}
                                </Link>
                                <p className="text-[11px] uppercase tracking-wider text-[#7A6E63]">
                                  Qty: {item.quantity}
                                  {item.size ? ` · Size: ${item.size}` : ""}
                                  {item.color ? ` · Color: ${item.color}` : ""}
                                </p>
                                <p className="text-xs font-medium text-[#1b1c1a] mt-1">
                                  INR{" "}
                                  {Number(
                                    (item.unitPrice || 0) *
                                      (item.quantity || 1),
                                  ).toLocaleString("en-IN")}
                                </p>
                              </div>
                            </div>

                            {order.orderStatus !== "Cancelled" &&
                              item.product && (
                                <button
                                  type="button"
                                  onClick={() => toggleReviewForm(reviewKey)}
                                  className="self-start sm:self-center px-4 py-2 text-[10px] uppercase tracking-[0.18em] border border-[#d0c5b5] text-[#4d463a] hover:border-[#C9A96E] hover:text-[#1b1c1a] transition-colors cursor-pointer"
                                >
                                  {isReviewOpen ? "Close" : "Write Review"}
                                </button>
                              )}
                          </div>

                          {isReviewOpen && (
                            <form
                              onSubmit={(e) =>
                                handleReviewSubmit(e, order._id, item.product)
                              }
                              className="pt-4 border-t border-[#e4e2df] space-y-4"
                            >
                              <div className="flex flex-wrap items-center gap-4">
                                <label className="text-[10px] uppercase tracking-[0.18em] text-[#7A6E63]">
                                  Rating
                                </label>
                                <div className="flex gap-1.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() =>
                                        setReviewForm((prev) => ({
                                          ...prev,
                                          rating: star,
                                        }))
                                      }
                                      className="text-lg cursor-pointer"
                                      style={{
                                        color:
                                          star <= reviewForm.rating
                                            ? "#C9A96E"
                                            : "#d0c5b5",
                                      }}
                                    >
                                      ★
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <textarea
                                  rows={2}
                                  value={reviewForm.comment}
                                  onChange={(e) =>
                                    setReviewForm((prev) => ({
                                      ...prev,
                                      comment: e.target.value,
                                    }))
                                  }
                                  placeholder="Share your thoughts on fit, fabric, and craftsmanship..."
                                  className="w-full bg-[#ffffff] border border-[#e4e2df] p-3 text-xs outline-none focus:border-[#C9A96E] resize-none"
                                />
                              </div>

                              <div className="flex justify-end">
                                <button
                                  type="submit"
                                  disabled={submittingReview}
                                  className="px-6 py-2.5 text-[10px] uppercase tracking-[0.2em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer disabled:opacity-50"
                                >
                                  {submittingReview
                                    ? "Submitting..."
                                    : "Submit Review"}
                                </button>
                              </div>
                            </form>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#e4e2df] text-xs">
                    <p className="text-[#7A6E63]">
                      <span className="uppercase tracking-[0.15em] text-[10px] text-[#B5ADA3] mr-2">
                        Ship To:
                      </span>
                      {order.shippingAddress}
                    </p>
                    <div className="text-right">
                      {order.discountAmount > 0 && (
                        <p className="text-[11px] text-[#745a27]">
                          Discount: -INR{" "}
                          {Number(order.discountAmount).toLocaleString("en-IN")}
                        </p>
                      )}
                      <p className="text-sm font-medium text-[#1b1c1a]">
                        Total: INR{" "}
                        {Number(order.totalAmount || 0).toLocaleString("en-IN")}
                      </p>
                    </div>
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

export default MyOrders;
