import React, { useEffect, useState } from "react";
import { fetchOrders, updateOrderStatus } from "../service/admin.api";

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
];
const PAYMENT_STATUSES = ["Pending", "Paid", "Failed", "Refunded"];

const getUniqueSellers = (order) => {
  const seen = new Set();
  const sellers = [];

  for (const item of order.items || []) {
    const seller = item?.seller;
    if (seller && typeof seller === "object") {
      const key = String(seller._id || seller.email || seller.storeName || seller.fullname);
      if (!seen.has(key)) {
        seen.add(key);
        sellers.push(seller);
      }
    }
  }

  if (sellers.length === 0 && order.seller && typeof order.seller === "object") {
    sellers.push(order.seller);
  }

  return sellers;
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchOrders();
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

  const handleStatusChange = async (orderId, updates) => {
    try {
      setUpdatingId(orderId);
      setError("");
      setSuccess("");
      const data = await updateOrderStatus(orderId, updates);
      setOrders((prev) =>
        prev.map((order) => {
          if (order._id !== orderId) return order;
          return {
            ...order,
            orderStatus: data.order?.orderStatus ?? order.orderStatus,
            payment: data.payment
              ? {
                  ...order.payment,
                  paymentStatus: data.payment.paymentStatus,
                  status: data.payment.status,
                  paidAt: data.payment.paidAt,
                }
              : order.payment,
          };
        }),
      );
      setSuccess(`Order #${orderId.slice(-8).toUpperCase()} updated.`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update order status.");
    } finally {
      setUpdatingId("");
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
    <div className="space-y-8">
      <div>
        <p
          className="text-[10px] uppercase tracking-[0.24em] font-medium mb-2"
          style={{ color: "#C9A96E" }}
        >
          Fulfillment & Settlements
        </p>
        <h1
          className="text-4xl font-light"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: "#1b1c1a",
          }}
        >
          Orders & Payments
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

      <div className="bg-[#ffffff] border border-[#e4e2df]">
        {loading ? (
          <div className="py-16 text-center">
            <p
              className="text-[10px] uppercase tracking-[0.22em] animate-pulse"
              style={{ color: "#B5ADA3" }}
            >
              Loading orders...
            </p>
          </div>
        ) : orders.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[#7A6E63]">No orders recorded yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e4e2df] bg-[#f5f3f0]/60">
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Order ID
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Customer
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Seller
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Items
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Discount & Total
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Payment
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Order Status
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Payment Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const itemsCount = order.items?.length || 0;
                  const firstItem = order.items?.[0]?.productName;
                  const orderSellers = getUniqueSellers(order);
                  return (
                    <tr
                      key={order._id}
                      className="border-b border-[#e4e2df] last:border-b-0 align-top"
                    >
                      <td className="py-4 px-5">
                        <p className="text-xs font-mono text-[#1b1c1a]">
                          #{order._id.slice(-8).toUpperCase()}
                        </p>
                        <p className="text-[10px] text-[#7A6E63] mt-1">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "—"}
                        </p>
                      </td>
                      <td className="py-4 px-5">
                        <p className="text-xs font-medium text-[#1b1c1a]">
                          {order.customer?.fullname || "Unknown"}
                        </p>
                        <p className="text-[11px] text-[#7A6E63]">
                          {order.customer?.email || "—"}
                        </p>
                      </td>
                      <td className="py-4 px-5 min-w-[150px]">
                        {orderSellers.length > 0 ? (
                          <div className="space-y-2">
                            {orderSellers.map((seller, idx) => {
                              const primaryName =
                                seller.storeName ||
                                seller.fullname ||
                                "Unknown Seller";
                              const secondaryInfo =
                                seller.email ||
                                (seller.storeName && seller.fullname
                                  ? seller.fullname
                                  : "");

                              return (
                                <div key={seller._id || idx}>
                                  <p className="text-xs font-medium text-[#1b1c1a]">
                                    {primaryName}
                                  </p>
                                  {secondaryInfo && (
                                    <p className="text-[11px] text-[#7A6E63]">
                                      {secondaryInfo}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="text-xs text-[#B5ADA3]">—</span>
                        )}
                      </td>
                      <td className="py-4 px-5">
                        <p className="text-xs text-[#1b1c1a]">
                          {itemsCount} {itemsCount === 1 ? "item" : "items"}
                        </p>
                        {firstItem && (
                          <p className="text-[11px] text-[#7A6E63] max-w-[180px] truncate">
                            {firstItem}
                            {itemsCount > 1 ? ` +${itemsCount - 1} more` : ""}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-5">
                        <p className="text-xs font-medium text-[#1b1c1a]">
                          INR{" "}
                          {Number(order.totalAmount || 0).toLocaleString(
                            "en-IN",
                          )}
                        </p>
                        {order.discountAmount > 0 && (
                          <p className="text-[10px] text-[#745a27] mt-0.5">
                            -INR {order.discountAmount}
                            {order.offerCode ? ` (${order.offerCode})` : ""}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-5">
                        {order.payment ? (
                          <div className="space-y-1">
                            <span className="inline-block text-[10px] uppercase tracking-[0.15em] text-[#4d463a] font-medium">
                              {order.payment.paymentMethod || "UPI"}
                            </span>
                            <div>
                              <span
                                className={`inline-block px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] border ${getBadgeStyle(order.payment.paymentStatus)}`}
                              >
                                {order.payment.paymentStatus}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-[#B5ADA3]">
                            Unlinked
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5">
                        <select
                          aria-label={`Order status for ${order._id}`}
                          value={order.orderStatus}
                          disabled={updatingId === order._id}
                          onChange={(e) =>
                            handleStatusChange(order._id, {
                              orderStatus: e.target.value,
                            })
                          }
                          className="px-2.5 py-1.5 text-xs bg-[#fbf9f6] border border-[#e4e2df] outline-none focus:border-[#C9A96E] cursor-pointer"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-4 px-5">
                        {order.payment ? (
                          <select
                            aria-label={`Payment status for ${order._id}`}
                            value={order.payment.paymentStatus}
                            disabled={updatingId === order._id}
                            onChange={(e) =>
                              handleStatusChange(order._id, {
                                paymentStatus: e.target.value,
                              })
                            }
                            className="px-2.5 py-1.5 text-xs bg-[#fbf9f6] border border-[#e4e2df] outline-none focus:border-[#C9A96E] cursor-pointer"
                          >
                            {PAYMENT_STATUSES.map((ps) => (
                              <option key={ps} value={ps}>
                                {ps}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs text-[#B5ADA3]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
