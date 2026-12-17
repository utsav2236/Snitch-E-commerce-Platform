import React, { useEffect, useMemo, useState } from "react";
import {
  fetchSellers,
  updateSellerStatus,
  deleteSeller,
} from "../service/admin.api";

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending Requests" },
  { key: "approved", label: "Approved" },
  { key: "declined", label: "Declined" },
];

const getStatusBadgeStyle = (status) => {
  switch (status) {
    case "pending":
      return "bg-[#f5f0e4] text-[#745a27] border-[#C9A96E]";
    case "declined":
      return "bg-[#ffdad6]/60 text-[#ba1a1a] border-[#ba1a1a]/30";
    default:
      return "bg-[#e9f0e8] text-[#2f5a2e] border-[#c4d8c2]";
  }
};

const formatStatusLabel = (status) => {
  if (status === "pending") return "Pending";
  if (status === "declined") return "Declined";
  return "Approved";
};

const AdminSellers = () => {
  const [sellers, setSellers] = useState([]);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSellers = async (query = "") => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchSellers(query);
      setSellers(data.sellers || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load sellers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSellers("");
  }, []);

  const pendingCount = useMemo(
    () =>
      sellers.filter((s) => (s.sellerStatus || "approved") === "pending")
        .length,
    [sellers],
  );

  const filteredSellers = useMemo(() => {
    if (activeTab === "all") return sellers;
    return sellers.filter(
      (s) => (s.sellerStatus || "approved") === activeTab,
    );
  }, [sellers, activeTab]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadSellers(search);
  };

  const handleStatusUpdate = async (seller, nextStatus) => {
    try {
      setUpdatingId(seller._id);
      setError("");
      setSuccess("");
      await updateSellerStatus(seller._id, nextStatus);
      setSellers((prev) =>
        prev.map((item) =>
          item._id === seller._id
            ? { ...item, sellerStatus: nextStatus }
            : item,
        ),
      );
      if (selectedSeller?._id === seller._id) {
        setSelectedSeller((prev) =>
          prev ? { ...prev, sellerStatus: nextStatus } : null,
        );
      }
      setSuccess(
        `Seller "${seller.fullname}" ${nextStatus === "approved" ? "approved" : "declined"}.`,
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update seller status.",
      );
    } finally {
      setUpdatingId("");
    }
  };

  const handleDelete = async (seller) => {
    if (
      !window.confirm(
        `Delete seller "${seller.fullname}" (${seller.email}) and their products? This cannot be undone.`,
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      await deleteSeller(seller._id);
      setSellers((prev) => prev.filter((s) => s._id !== seller._id));
      if (selectedSeller?._id === seller._id) {
        setSelectedSeller(null);
      }
      setSuccess(`Seller "${seller.fullname}" deleted.`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete seller.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p
            className="text-[10px] uppercase tracking-[0.24em] font-medium mb-2"
            style={{ color: "#C9A96E" }}
          >
            Registered Sellers
          </p>
          <h1
            className="text-4xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            Sellers
          </h1>
          <div
            className="mt-4 w-14 h-px"
            style={{ backgroundColor: "#C9A96E" }}
          />
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or store..."
            className="flex-1 md:w-64 px-4 py-2.5 text-xs bg-[#ffffff] border border-[#e4e2df] outline-none focus:border-[#C9A96E]"
          />
          <button
            type="submit"
            className="px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer"
          >
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                loadSellers("");
              }}
              className="px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] border border-[#e4e2df] bg-[#ffffff] text-[#7A6E63] hover:text-[#1b1c1a] cursor-pointer"
            >
              Reset
            </button>
          )}
        </form>
      </div>

      <div className="flex flex-wrap gap-2 pb-4 border-b border-[#e4e2df]">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-[10px] uppercase tracking-[0.18em] border transition-colors cursor-pointer ${
              activeTab === tab.key
                ? "bg-[#1b1c1a] text-[#fbf9f6] border-[#1b1c1a]"
                : "bg-[#ffffff] text-[#4d463a] border-[#e4e2df] hover:border-[#C9A96E]"
            }`}
          >
            <span>{tab.label}</span>
            {tab.key === "pending" && pendingCount > 0 && (
              <span
                className="px-1.5 py-0.5 text-[9px] font-semibold"
                style={{
                  backgroundColor: "#C9A96E",
                  color: "#1b1c1a",
                }}
              >
                {pendingCount}
              </span>
            )}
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
              Loading sellers...
            </p>
          </div>
        ) : filteredSellers.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[#7A6E63]">No sellers found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e4e2df] bg-[#f5f3f0]/60">
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Name
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Email
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Contact
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Status
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    ID Proof
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Store Name
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Bank Details
                  </th>
                  <th className="py-3.5 px-5 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Products
                  </th>
                  <th className="py-3.5 px-5 text-right text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredSellers.map((seller) => {
                  const status = seller.sellerStatus || "approved";
                  const isBusy = updatingId === seller._id;
                  return (
                    <tr
                      key={seller._id}
                      className="border-b border-[#e4e2df] last:border-b-0 align-top"
                    >
                      <td className="py-4 px-5 text-xs font-medium text-[#1b1c1a]">
                        {seller.fullname}
                      </td>
                      <td className="py-4 px-5 text-xs text-[#4d463a]">
                        {seller.email}
                      </td>
                      <td className="py-4 px-5 text-xs text-[#7A6E63]">
                        {seller.contact || "—"}
                      </td>
                      <td className="py-4 px-5">
                        <span
                          className={`inline-block px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] border ${getStatusBadgeStyle(status)}`}
                        >
                          {formatStatusLabel(status)}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        {seller.idProof ? (
                          <button
                            type="button"
                            onClick={() => setSelectedSeller(seller)}
                            className="px-3 py-1 text-[10px] uppercase tracking-[0.15em] border border-[#d0c5b5] text-[#745a27] hover:border-[#C9A96E] hover:bg-[#f5f3f0] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            View ID
                          </button>
                        ) : (
                          <span className="text-xs text-[#B5ADA3]">—</span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-xs text-[#1b1c1a]">
                        {seller.storeName || "—"}
                      </td>
                      <td className="py-4 px-5 text-xs text-[#4d463a]">
                        {(() => {
                          const bd = seller.bankDetails;
                          if (!bd) return "—";
                          if (typeof bd === "string") return bd || "—";
                          const hasAny =
                            bd.bankName || bd.bankNumber || bd.ifscCode;
                          if (!hasAny) return "—";
                          return (
                            <div className="space-y-0.5">
                              {bd.bankName && (
                                <p className="font-medium text-[#1b1c1a]">
                                  {bd.bankName}
                                </p>
                              )}
                              {bd.bankNumber && (
                                <p className="text-[11px] text-[#7A6E63]">
                                  A/C: {bd.bankNumber}
                                </p>
                              )}
                              {bd.ifscCode && (
                                <p className="text-[11px] font-mono text-[#7A6E63]">
                                  IFSC: {bd.ifscCode}
                                </p>
                              )}
                            </div>
                          );
                        })()}
                      </td>
                      <td className="py-4 px-5 text-xs font-medium text-[#745a27]">
                        {seller.productCount ?? 0}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-2">
                          {status === "pending" && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleStatusUpdate(seller, "approved")
                                }
                                className="px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#c4d8c2] bg-[#e9f0e8] text-[#2f5a2e] hover:bg-[#2f5a2e] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleStatusUpdate(seller, "declined")
                                }
                                className="px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                              >
                                Decline
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(seller)}
                            className="px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedSeller && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1b1c1a]/50 px-4 py-8"
          onClick={() => setSelectedSeller(null)}
        >
          <div
            className="w-full max-w-2xl bg-[#ffffff] border border-[#e4e2df] p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e4e2df]">
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.22em] font-medium mb-1"
                  style={{ color: "#C9A96E" }}
                >
                  Seller Verification Document
                </p>
                <h2
                  className="text-2xl font-light"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    color: "#1b1c1a",
                  }}
                >
                  {selectedSeller.fullname}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSeller(null)}
                className="px-3 py-1 text-[10px] uppercase tracking-[0.18em] border border-[#e4e2df] text-[#7A6E63] hover:text-[#1b1c1a] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-[#fbf9f6] border border-[#e4e2df] text-xs">
              <div>
                <span className="block text-[10px] uppercase tracking-[0.16em] text-[#7A6E63] mb-1">
                  Email
                </span>
                <p className="text-[#1b1c1a] break-all">
                  {selectedSeller.email}
                </p>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.16em] text-[#7A6E63] mb-1">
                  Contact
                </span>
                <p className="text-[#1b1c1a]">
                  {selectedSeller.contact || "—"}
                </p>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.16em] text-[#7A6E63] mb-1">
                  Status
                </span>
                <span
                  className={`inline-block px-2.5 py-0.5 text-[9px] uppercase tracking-[0.16em] border ${getStatusBadgeStyle(selectedSeller.sellerStatus || "approved")}`}
                >
                  {formatStatusLabel(
                    selectedSeller.sellerStatus || "approved",
                  )}
                </span>
              </div>
            </div>

            <div className="border border-[#e4e2df] bg-[#f5f3f0] p-3">
              <img
                src={selectedSeller.idProof}
                alt={`${selectedSeller.fullname} ID Proof`}
                className="w-full max-h-[55vh] object-contain mx-auto"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-[#e4e2df]">
              {(selectedSeller.sellerStatus || "approved") !== "approved" && (
                <button
                  type="button"
                  disabled={updatingId === selectedSeller._id}
                  onClick={() =>
                    handleStatusUpdate(selectedSeller, "approved")
                  }
                  className="px-6 py-2.5 text-[10px] uppercase tracking-[0.2em] bg-[#2f5a2e] text-white hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
                >
                  Approve Seller
                </button>
              )}
              {(selectedSeller.sellerStatus || "approved") !== "declined" && (
                <button
                  type="button"
                  disabled={updatingId === selectedSeller._id}
                  onClick={() =>
                    handleStatusUpdate(selectedSeller, "declined")
                  }
                  className="px-6 py-2.5 text-[10px] uppercase tracking-[0.2em] border border-[#ba1a1a] text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  Decline Seller
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSellers;
