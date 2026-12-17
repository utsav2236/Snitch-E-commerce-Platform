import React, { useEffect, useState } from "react";
import {
  fetchOffers,
  createOffer,
  updateOffer,
  toggleOffer,
  deleteOffer,
} from "../service/admin.api";

const INITIAL_FORM = {
  code: "",
  title: "",
  description: "",
  discountValue: "",
  startDate: "",
  endDate: "",
};

const AdminOffers = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadOffers = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchOffers();
      setOffers(data.offers || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load offers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM);
  };

  const formatDateInput = (dateValue) => {
    if (!dateValue) return "";
    return new Date(dateValue).toISOString().split("T")[0];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.code.trim() || !formData.title.trim()) {
      setError("Offer code and title are required.");
      return;
    }

    if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      setError("End date must be after start date.");
      return;
    }

    const payload = {
      code: formData.code.trim().toUpperCase(),
      title: formData.title.trim(),
      description: formData.description.trim(),
      discountValue: Number(formData.discountValue),
      startDate: formData.startDate,
      endDate: formData.endDate,
    };

    try {
      setSaving(true);
      if (editingId) {
        const data = await updateOffer(editingId, payload);
        setOffers((prev) =>
          prev.map((o) => (o._id === editingId ? data.offer : o)),
        );
        setSuccess(`Offer "${payload.code}" updated.`);
      } else {
        const data = await createOffer(payload);
        setOffers((prev) => [data.offer, ...prev]);
        setSuccess(`Offer "${payload.code}" created.`);
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save offer.");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (offer) => {
    setEditingId(offer._id);
    setFormData({
      code: offer.code || "",
      title: offer.title || "",
      description: offer.description || "",
      discountValue: offer.discountValue ?? "",
      startDate: formatDateInput(offer.startDate),
      endDate: formatDateInput(offer.endDate),
    });
    setError("");
    setSuccess("");
  };

  const handleToggle = async (offer) => {
    try {
      setError("");
      setSuccess("");
      const data = await toggleOffer(offer._id);
      setOffers((prev) =>
        prev.map((o) =>
          o._id === offer._id ? { ...o, isActive: data.offer.isActive } : o,
        ),
      );
      setSuccess(
        `Offer "${offer.code}" ${data.offer.isActive ? "activated" : "deactivated"}.`,
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to toggle offer.");
    }
  };

  const handleDelete = async (offer) => {
    if (!window.confirm(`Delete offer "${offer.code}"?`)) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      await deleteOffer(offer._id);
      if (editingId === offer._id) resetForm();
      setOffers((prev) => prev.filter((o) => o._id !== offer._id));
      setSuccess(`Offer "${offer.code}" deleted.`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete offer.");
    }
  };

  return (
    <div className="space-y-10">
      <div>
        <p
          className="text-[10px] uppercase tracking-[0.24em] font-medium mb-2"
          style={{ color: "#C9A96E" }}
        >
          Promotions
        </p>
        <h1
          className="text-4xl font-light"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: "#1b1c1a",
          }}
        >
          Offers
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

      <form
        onSubmit={handleSubmit}
        className="p-6 md:p-8 bg-[#ffffff] border border-[#e4e2df] space-y-6"
      >
        <div className="flex items-center justify-between">
          <h2
            className="text-2xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            {editingId ? "Edit Offer" : "Create Offer"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-[10px] uppercase tracking-[0.2em] text-[#7A6E63] hover:text-[#1b1c1a] cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
              Offer Code *
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  code: e.target.value.toUpperCase(),
                }))
              }
              required
              placeholder="SNITCH20"
              className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm uppercase outline-none focus:border-[#C9A96E]"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
              Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              required
              placeholder="Winter Sale Discount"
              className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
              Discount Value *
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.discountValue}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  discountValue: e.target.value,
                }))
              }
              required
              placeholder="500"
              className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
              Start Date *
            </label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, startDate: e.target.value }))
              }
              required
              className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
              End Date *
            </label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, endDate: e.target.value }))
              }
              required
              className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
              Description
            </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Optional terms or note"
              className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 text-[10px] uppercase tracking-[0.22em] font-medium bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer disabled:opacity-50"
          >
            {saving ? "Saving..." : editingId ? "Update Offer" : "Create Offer"}
          </button>
        </div>
      </form>

      <div className="bg-[#ffffff] border border-[#e4e2df]">
        {loading ? (
          <div className="py-16 text-center">
            <p
              className="text-[10px] uppercase tracking-[0.22em] animate-pulse"
              style={{ color: "#B5ADA3" }}
            >
              Loading offers...
            </p>
          </div>
        ) : offers.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[#7A6E63]">No offers created yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e4e2df] bg-[#f5f3f0]/60">
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Code
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Title
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Discount Value
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Validity
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Status
                  </th>
                  <th className="py-3.5 px-6 text-right text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {offers.map((offer) => (
                  <tr
                    key={offer._id}
                    className="border-b border-[#e4e2df] last:border-b-0"
                  >
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-1 text-xs font-mono tracking-wider bg-[#f5f3f0] border border-[#e4e2df] text-[#745a27]">
                        {offer.code}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-xs font-medium text-[#1b1c1a]">
                        {offer.title}
                      </p>
                      {offer.description && (
                        <p className="text-[11px] text-[#7A6E63] max-w-xs truncate">
                          {offer.description}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-6 text-xs font-medium text-[#1b1c1a]">
                      {Number(offer.discountValue || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="py-4 px-6 text-xs text-[#7A6E63]">
                      {formatDateInput(offer.startDate)} →{" "}
                      {formatDateInput(offer.endDate)}
                    </td>
                    <td className="py-4 px-6">
                      <button
                        type="button"
                        onClick={() => handleToggle(offer)}
                        aria-label={`Toggle ${offer.code}`}
                        className={`inline-flex items-center gap-2 px-3 py-1 text-[10px] uppercase tracking-[0.15em] border transition-colors cursor-pointer ${
                          offer.isActive
                            ? "bg-[#e9f0e8] text-[#2f5a2e] border-[#c4d8c2]"
                            : "bg-[#f5f3f0] text-[#7A6E63] border-[#e4e2df]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            offer.isActive ? "bg-[#2f5a2e]" : "bg-[#B5ADA3]"
                          }`}
                        />
                        {offer.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => startEdit(offer)}
                        className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#e4e2df] text-[#4d463a] hover:border-[#C9A96E] hover:text-[#1b1c1a] transition-colors cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(offer)}
                        className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOffers;
