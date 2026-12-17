import React, { useEffect, useState } from "react";
import { useLocation, Link } from "react-router";
import { fetchOrderById } from "../../orders/service/order.api";

const tokens = {
  surface: "#fbf9f6",
  surfaceLow: "#f5f3f0",
  surfaceHigh: "#eae8e5",
  onSurface: "#1b1c1a",
  onSurfaceVariant: "#4d463a",
  secondary: "#7A6E63",
  primaryDark: "#745a27",
  outlineVariant: "#d0c5b5",
  outline: "#7f7668",
};

const OrderSuccess = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const orderId = queryParams.get("order_id");

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      setError("No order reference provided.");
      return;
    }

    const loadOrder = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await fetchOrderById(orderId);
        setOrder(res.order);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load order confirmation.",
        );
      } finally {
        setLoading(false);
      }
    };
    loadOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div
        className="min-h-[75vh] flex items-center justify-center"
        style={{ backgroundColor: tokens.surface }}
      >
        <p className="text-[10px] uppercase tracking-[0.24em] text-[#B5ADA3] animate-pulse">
          Retrieving order confirmation...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div
        className="min-h-[75vh] flex flex-col items-center justify-center gap-6 px-6 text-center"
        style={{
          backgroundColor: tokens.surface,
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <h1
          className="text-4xl font-light"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: tokens.onSurface,
          }}
        >
          {error || "Order not found"}
        </h1>
        <div className="flex gap-4">
          <Link
            to="/orders"
            className="px-8 py-3.5 text-[10px] uppercase tracking-[0.2em] bg-[#1b1c1a] text-[#fbf9f6]"
          >
            View My Orders
          </Link>
          <Link
            to="/"
            className="px-8 py-3.5 text-[10px] uppercase tracking-[0.2em] border border-[#d0c5b5] text-[#1b1c1a]"
          >
            Storefront
          </Link>
        </div>
      </div>
    );
  }

  const subtotal =
    (Number(order.totalAmount) || 0) + (Number(order.discountAmount) || 0);

  return (
    <div
      className="min-h-screen pb-24 selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: tokens.surface,
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <main className="pt-12 lg:pt-20 px-6 md:px-12 lg:px-24 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
          <div className="lg:col-span-7 space-y-10">
            <section className="space-y-4">
              <span
                className="uppercase tracking-[0.2em] text-[10px]"
                style={{ color: tokens.secondary }}
              >
                Order Confirmed
              </span>
              <h1
                className="text-5xl md:text-6xl leading-tight font-light tracking-tight"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: tokens.onSurface,
                }}
              >
                Thank you for your order.
              </h1>
              <p className="text-sm" style={{ color: tokens.secondary }}>
                Your order has been placed successfully.
              </p>
              <div className="space-y-1 pt-4">
                <p
                  className="text-[10px] uppercase tracking-widest"
                  style={{ color: tokens.outline }}
                >
                  Order Reference
                </p>
                <p
                  className="text-2xl"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    color: tokens.primaryDark,
                  }}
                >
                  #{order._id.slice(-8).toUpperCase()}
                </p>
              </div>
            </section>

            <section
              className="p-8 md:p-10 space-y-6"
              style={{ backgroundColor: tokens.surfaceLow }}
            >
              <h3
                className="text-xl pb-4"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  borderBottom: `1px solid ${tokens.outlineVariant}`,
                }}
              >
                Order Summary
              </h3>

              <div className="space-y-5">
                {(order.items || []).map((item, idx) => (
                  <div
                    key={item._id || idx}
                    className="flex gap-5 items-center"
                  >
                    <div
                      className="w-20 h-24 flex-shrink-0 overflow-hidden"
                      style={{ backgroundColor: tokens.surfaceHigh }}
                    >
                      <img
                        className="w-full h-full object-cover"
                        alt={item.productName}
                        src={item.image || "/snitch_editorial_warm.png"}
                      />
                    </div>
                    <div className="flex-grow space-y-1">
                      <h4
                        className="text-lg"
                        style={{ fontFamily: "'Cormorant Garamond', serif" }}
                      >
                        {item.productName}
                      </h4>
                      <p
                        className="text-[11px] uppercase tracking-wider"
                        style={{ color: tokens.outline }}
                      >
                        Qty: {item.quantity}
                        {item.size ? ` · Size: ${item.size}` : ""}
                        {item.color ? ` · Color: ${item.color}` : ""}
                      </p>
                      <p className="text-xs font-medium mt-1">
                        INR{" "}
                        {Number(
                          (item.unitPrice || 0) * (item.quantity || 1),
                        ).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="space-y-3 pt-5"
                style={{ borderTop: `1px solid ${tokens.outlineVariant}` }}
              >
                <div
                  className="flex justify-between text-xs uppercase tracking-widest"
                  style={{ color: tokens.secondary }}
                >
                  <span>Subtotal</span>
                  <span>INR {subtotal.toLocaleString("en-IN")}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div
                    className="flex justify-between text-xs uppercase tracking-widest"
                    style={{ color: tokens.primaryDark }}
                  >
                    <span>
                      Discount{order.offerCode ? ` (${order.offerCode})` : ""}
                    </span>
                    <span>
                      - INR {Number(order.discountAmount).toLocaleString("en-IN")}
                    </span>
                  </div>
                )}
                <div
                  className="flex justify-between text-xs uppercase tracking-widest"
                  style={{ color: tokens.secondary }}
                >
                  <span>Shipping</span>
                  <span>Complimentary</span>
                </div>
                <div
                  className="flex justify-between text-lg pt-3"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  <span>Total</span>
                  <span style={{ color: tokens.primaryDark }}>
                    INR {Number(order.totalAmount || 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </section>
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8">
            <div className="p-8 bg-[#ffffff] border border-[#e4e2df] space-y-8">
              <div className="space-y-2">
                <h3
                  className="text-xl italic"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  Order & Payment Status
                </h3>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="px-3 py-1 text-[10px] uppercase tracking-[0.16em] bg-[#f5f3f0] border border-[#e4e2df] text-[#1b1c1a]">
                    Order: {order.orderStatus}
                  </span>
                  {order.payment && (
                    <span className="px-3 py-1 text-[10px] uppercase tracking-[0.16em] bg-[#f5f3f0] border border-[#e4e2df] text-[#745a27]">
                      {order.payment.paymentMethod} ·{" "}
                      {order.payment.paymentStatus}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <h3
                  className="text-xl italic"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  Shipping Address
                </h3>
                <p
                  className="leading-relaxed text-sm"
                  style={{ color: tokens.onSurfaceVariant }}
                >
                  {order.shippingAddress}
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-4">
                <Link
                  to="/orders"
                  className="py-4 px-8 text-center text-[11px] uppercase tracking-[0.22em] transition-all duration-300"
                  style={{
                    backgroundColor: tokens.primaryDark,
                    color: "#ffffff",
                  }}
                >
                  View Order Status
                </Link>

                <Link
                  to="/"
                  className="py-4 px-8 text-center text-[11px] uppercase tracking-[0.22em] transition-all duration-300"
                  style={{
                    backgroundColor: "transparent",
                    border: `1px solid ${tokens.outline}`,
                    color: tokens.onSurface,
                  }}
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OrderSuccess;
