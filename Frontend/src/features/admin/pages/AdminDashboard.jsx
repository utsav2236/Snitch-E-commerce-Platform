import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import { fetchDashboard } from "../service/admin.api";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await fetchDashboard();
        setStats(data.stats);
        setRecentOrders(data.recentOrders || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load dashboard overview.",
        );
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const statCards = [
    {
      label: "Total Revenue",
      value: stats
        ? `INR ${Number(stats.totalRevenue || 0).toLocaleString("en-IN")}`
        : "—",
      accent: true,
    },
    { label: "Total Orders", value: stats?.totalOrders ?? 0 },
    { label: "Customers", value: stats?.totalCustomers ?? 0 },
    { label: "Sellers", value: stats?.totalSellers ?? 0 },
    { label: "Products", value: stats?.totalProducts ?? 0 },
    { label: "Categories", value: stats?.totalCategories ?? 0 },
    { label: "Active Offers", value: stats?.activeOffers ?? 0 },
    { label: "Reviews", value: stats?.totalReviews ?? 0 },
  ];

  const quickLinks = [
    {
      title: "Manage Categories",
      desc: "Organize seasonal collections and product classifications.",
      to: "/admin/categories",
    },
    {
      title: "Monitor Orders",
      desc: "Track fulfillment stages and Razorpay payment settlements.",
      to: "/admin/orders",
    },
    {
      title: "Create Offers",
      desc: "Launch promotional codes and toggle active campaigns.",
      to: "/admin/offers",
    },
    {
      title: "Catalog Oversight",
      desc: "Review seller listings, stock levels, and customer feedback.",
      to: "/admin/products",
    },
  ];

  return (
    <div className="space-y-12">
      <div>
        <p
          className="text-[10px] uppercase tracking-[0.24em] font-medium mb-2"
          style={{ color: "#C9A96E" }}
        >
          Executive Overview
        </p>
        <h1
          className="text-4xl lg:text-5xl font-light"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: "#1b1c1a",
          }}
        >
          Dashboard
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

      {loading ? (
        <div className="py-20 text-center">
          <p
            className="text-[10px] uppercase tracking-[0.22em] animate-pulse"
            style={{ color: "#B5ADA3" }}
          >
            Loading dashboard...
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {statCards.map((card) => (
              <div
                key={card.label}
                className="p-6 bg-[#ffffff] border border-[#e4e2df] flex flex-col justify-between"
              >
                <span
                  className="text-[10px] uppercase tracking-[0.2em] font-medium"
                  style={{ color: "#7A6E63" }}
                >
                  {card.label}
                </span>
                <p
                  className="mt-4 text-3xl font-light"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    color: card.accent ? "#745a27" : "#1b1c1a",
                  }}
                >
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          <div>
            <h2
              className="text-2xl font-light mb-5"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {quickLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="p-6 bg-[#f5f3f0] border border-[#e4e2df] hover:border-[#C9A96E] transition-colors flex flex-col justify-between group"
                >
                  <div>
                    <h3
                      className="text-lg font-normal mb-2 group-hover:text-[#745a27] transition-colors"
                      style={{
                        fontFamily: "'Cormorant Garamond', serif",
                        color: "#1b1c1a",
                      }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="text-xs leading-relaxed"
                      style={{ color: "#7A6E63" }}
                    >
                      {item.desc}
                    </p>
                  </div>
                  <span
                    className="mt-5 text-[10px] uppercase tracking-[0.22em] font-medium"
                    style={{ color: "#C9A96E" }}
                  >
                    Open →
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-[#ffffff] border border-[#e4e2df]">
            <div className="px-6 py-5 border-b border-[#e4e2df] flex items-center justify-between">
              <h2
                className="text-2xl font-light"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: "#1b1c1a",
                }}
              >
                Recent Orders
              </h2>
              <Link
                to="/admin/orders"
                className="text-[10px] uppercase tracking-[0.2em] font-medium hover:underline"
                style={{ color: "#745a27" }}
              >
                View All
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-xs" style={{ color: "#7A6E63" }}>
                  No orders have been placed yet.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#e4e2df] bg-[#f5f3f0]/60">
                      <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                        Order ID
                      </th>
                      <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                        Customer
                      </th>
                      <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                        Total
                      </th>
                      <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                        Status
                      </th>
                      <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr
                        key={order._id}
                        className="border-b border-[#e4e2df] last:border-b-0"
                      >
                        <td className="py-4 px-6 text-xs font-mono text-[#4d463a]">
                          #{order._id.slice(-8).toUpperCase()}
                        </td>
                        <td className="py-4 px-6">
                          <p className="text-xs font-medium text-[#1b1c1a]">
                            {order.customer?.fullname || "Unknown"}
                          </p>
                          <p className="text-[11px] text-[#7A6E63]">
                            {order.customer?.email || "—"}
                          </p>
                        </td>
                        <td className="py-4 px-6 text-xs font-medium text-[#1b1c1a]">
                          INR{" "}
                          {Number(order.totalAmount || 0).toLocaleString(
                            "en-IN",
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <span className="inline-block px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] bg-[#f5f3f0] text-[#4d463a] border border-[#e4e2df]">
                            {order.orderStatus}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-xs text-[#7A6E63]">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
