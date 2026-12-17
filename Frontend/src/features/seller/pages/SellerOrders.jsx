import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { fetchSellerOrders } from "../service/seller.api";

const STATUS_TABS = [
  "All",
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const SellerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError("");
      const data = await fetchSellerOrders();
      setOrders(data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load incoming orders.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders(false);

    const handleFocus = () => {
      loadOrders(true);
    };
    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    if (activeTab === "All") return orders;
    return orders.filter((order) => order.orderStatus === activeTab);
  }, [orders, activeTab]);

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
      <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-16 pt-12 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p
              className="text-[10px] uppercase tracking-[0.24em] font-medium mb-2"
              style={{ color: "#C9A96E" }}
            >
              Seller Fulfillment
            </p>
            <h1
              className="text-4xl lg:text-5xl font-light"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              Incoming Orders
            </h1>
            <div
              className="mt-4 w-14 h-px"
              style={{ backgroundColor: "#C9A96E" }}
            />
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              disabled={refreshing || loading}
              onClick={() => loadOrders(true)}
              className="px-4 py-2 text-[10px] uppercase tracking-[0.2em] border border-[#e4e2df] bg-[#ffffff] text-[#4d463a] hover:border-[#C9A96E] hover:text-[#1b1c1a] transition-colors cursor-pointer disabled:opacity-50"
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
            <Link
              to="/seller/dashboard"
              className="text-[10px] uppercase tracking-[0.22em] text-[#7A6E63] hover:text-[#1b1c1a] transition-colors"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pb-6 border-b border-[#e4e2df]">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-[10px] uppercase tracking-[0.18em] border transition-colors cursor-pointer ${
                activeTab === tab
                  ? "bg-[#1b1c1a] text-[#fbf9f6] border-[#1b1c1a]"
                  : "bg-[#ffffff] text-[#4d463a] border-[#e4e2df] hover:border-[#C9A96E]"
              }`}
            >
              {tab}
            </button>
          ))}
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

        {loading ? (
          <div className="py-24 text-center">
            <p
              className="text-[10px] uppercase tracking-[0.22em] animate-pulse"
              style={{ color: "#B5ADA3" }}
            >
              Retrieving seller orders...
            </p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-20 text-center bg-[#ffffff] border border-[#e4e2df] px-6">
            <p
              className="text-3xl font-light mb-2"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              No orders in this stage.
            </p>
            <p className="text-sm text-[#7A6E63]">
              Orders placed for your products will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => (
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
                      Placed{" "}
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : "—"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase tracking-[0.16em] text-[#7A6E63] font-medium">
                        Order Status:
                      </span>
                      <span
                        className={`px-3 py-1 text-[10px] uppercase tracking-[0.16em] border ${getBadgeStyle(order.orderStatus)}`}
                      >
                        {order.orderStatus}
                      </span>
                    </div>

                    {order.payment && (
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase tracking-[0.16em] text-[#7A6E63] font-medium">
                          Payment:
                        </span>
                        <span
                          className={`px-3 py-1 text-[10px] uppercase tracking-[0.16em] border ${getBadgeStyle(order.payment.paymentStatus)}`}
                        >
                          {order.payment.paymentMethod} —{" "}
                          {order.payment.paymentStatus}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-[#fbf9f6] p-4 border border-[#f0ede8]">
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.16em] text-[#7A6E63] mb-1">
                      Customer
                    </span>
                    <p className="font-medium text-[#1b1c1a]">
                      {order.customer?.fullname || "Customer"}
                    </p>
                    <p className="text-[#4d463a]">
                      {order.customer?.email || "—"}
                      {order.customer?.contact
                        ? ` · ${order.customer.contact}`
                        : ""}
                    </p>
                  </div>

                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.16em] text-[#7A6E63] mb-1">
                      Shipping Address
                    </span>
                    <p className="text-[#4d463a] leading-relaxed">
                      {order.shippingAddress}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {(order.items || []).map((item, idx) => {
                    const attrEntries = item.attributes
                      ? Object.entries(item.attributes)
                      : [];
                    return (
                      <div
                        key={item._id || idx}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-[#f5f3f0] last:border-b-0"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-16 bg-[#f5f3f0] shrink-0 overflow-hidden">
                            <img
                              src={item.image || "/snitch_editorial_warm.png"}
                              alt={item.productName}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p
                              className="text-base text-[#1b1c1a]"
                              style={{
                                fontFamily: "'Cormorant Garamond', serif",
                              }}
                            >
                              {item.productName}
                            </p>
                            <p className="text-[11px] uppercase tracking-wider text-[#7A6E63]">
                              Qty: {item.quantity} · Unit: INR{" "}
                              {Number(item.unitPrice || 0).toLocaleString(
                                "en-IN",
                              )}
                              {item.size ? ` · Size: ${item.size}` : ""}
                              {item.color ? ` · Color: ${item.color}` : ""}
                            </p>
                            {attrEntries.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-1">
                                {attrEntries.map(([k, v]) => (
                                  <span
                                    key={k}
                                    className="px-2 py-0.5 text-[9px] uppercase tracking-wider bg-[#f5f3f0] text-[#4d463a]"
                                  >
                                    {k}: {v}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <p className="text-xs font-medium text-[#1b1c1a]">
                          INR{" "}
                          {Number(
                            (item.unitPrice || 0) * (item.quantity || 1),
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-3 border-t border-[#e4e2df]">
                  <p className="text-sm font-medium text-[#745a27]">
                    Order Total: INR{" "}
                    {Number(order.totalAmount || 0).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerOrders;
