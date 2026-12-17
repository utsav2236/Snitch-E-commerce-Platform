import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router";
import { useAuth } from "../../auth/hook/useAuth";

const parseBankDetails = (raw) => {
  if (!raw) {
    return { bankName: "", bankNumber: "", ifscCode: "" };
  }
  if (typeof raw === "string") {
    return { bankName: raw, bankNumber: "", ifscCode: "" };
  }
  return {
    bankName: raw.bankName || "",
    bankNumber: raw.bankNumber || "",
    ifscCode: raw.ifscCode || "",
  };
};

const SellerProfile = () => {
  const user = useSelector((state) => state.auth.user);
  const { handleUpdateProfile } = useAuth();

  const [formData, setFormData] = useState({
    fullname: "",
    contact: "",
    storeName: "",
    storeDescription: "",
    storeAddress: "",
    pickupAddress: "",
    bankName: "",
    bankNumber: "",
    ifscCode: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (user) {
      const bank = parseBankDetails(user.bankDetails);
      setFormData({
        fullname: user.fullname || "",
        contact: user.contact || "",
        storeName: user.storeName || "",
        storeDescription: user.storeDescription || "",
        storeAddress: user.storeAddress || "",
        pickupAddress: user.pickupAddress || "",
        bankName: bank.bankName,
        bankNumber: bank.bankNumber,
        ifscCode: bank.ifscCode,
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
    if (success) setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullname.trim()) {
      setError("Full name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");
      await handleUpdateProfile({
        fullname: formData.fullname.trim(),
        contact: formData.contact.trim(),
        storeName: formData.storeName.trim(),
        storeDescription: formData.storeDescription.trim(),
        storeAddress: formData.storeAddress.trim(),
        pickupAddress: formData.pickupAddress.trim(),
        bankDetails: {
          bankName: formData.bankName.trim(),
          bankNumber: formData.bankNumber.trim(),
          ifscCode: formData.ifscCode.trim().toUpperCase(),
        },
      });
      setSuccess("Store profile updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update store profile.",
      );
    } finally {
      setSaving(false);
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
      <div className="max-w-4xl mx-auto px-6 sm:px-8 lg:px-16 pt-12 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p
              className="text-[10px] uppercase tracking-[0.24em] font-medium mb-2"
              style={{ color: "#C9A96E" }}
            >
              Store Details
            </p>
            <h1
              className="text-4xl lg:text-5xl font-light"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              Store Profile
            </h1>
            <div
              className="mt-4 w-14 h-px"
              style={{ backgroundColor: "#C9A96E" }}
            />
          </div>

          <Link
            to="/seller/dashboard"
            className="text-[10px] uppercase tracking-[0.22em] text-[#7A6E63] hover:text-[#1b1c1a] transition-colors"
          >
            ← Back to Dashboard
          </Link>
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
          className="p-8 md:p-10 bg-[#ffffff] border border-[#e4e2df] space-y-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                Email
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full bg-transparent border-b border-[#e4e2df] py-2.5 text-sm text-[#7A6E63] cursor-not-allowed"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="sp-fullname"
                className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]"
              >
                Full Name *
              </label>
              <input
                id="sp-fullname"
                type="text"
                name="fullname"
                value={formData.fullname}
                onChange={handleChange}
                required
                className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="sp-contact"
                className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]"
              >
                Contact Number
              </label>
              <input
                id="sp-contact"
                type="tel"
                name="contact"
                value={formData.contact}
                onChange={handleChange}
                placeholder="10-digit number"
                className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="sp-storeName"
                className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]"
              >
                Store Name
              </label>
              <input
                id="sp-storeName"
                type="text"
                name="storeName"
                value={formData.storeName}
                onChange={handleChange}
                placeholder="e.g. Urban Threads"
                className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-2">
              <label
                htmlFor="sp-storeDescription"
                className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]"
              >
                Store Description
              </label>
              <textarea
                id="sp-storeDescription"
                name="storeDescription"
                rows={3}
                value={formData.storeDescription}
                onChange={handleChange}
                placeholder="Tell customers about your label, heritage, and craftsmanship..."
                className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E] resize-none"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-2">
              <label
                htmlFor="sp-storeAddress"
                className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]"
              >
                Store Address
              </label>
              <input
                id="sp-storeAddress"
                type="text"
                name="storeAddress"
                value={formData.storeAddress}
                onChange={handleChange}
                placeholder="Business street, city, state, pincode"
                className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-2">
              <label
                htmlFor="sp-pickupAddress"
                className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]"
              >
                Pickup Address
              </label>
              <input
                id="sp-pickupAddress"
                type="text"
                name="pickupAddress"
                value={formData.pickupAddress}
                onChange={handleChange}
                placeholder="Warehouse or dispatch pickup address"
                className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
            </div>

            <div className="md:col-span-2 pt-4 border-t border-[#f5f3f0]">
              <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-[#C9A96E] mb-4">
                Bank Details (Settlement Info)
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="sp-bankName"
                    className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]"
                  >
                    Bank Name
                  </label>
                  <input
                    id="sp-bankName"
                    type="text"
                    name="bankName"
                    value={formData.bankName}
                    onChange={handleChange}
                    placeholder="e.g. HDFC Bank"
                    className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="sp-bankNumber"
                    className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]"
                  >
                    Account Number
                  </label>
                  <input
                    id="sp-bankNumber"
                    type="text"
                    name="bankNumber"
                    value={formData.bankNumber}
                    onChange={handleChange}
                    placeholder="Account number"
                    className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="sp-ifscCode"
                    className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]"
                  >
                    IFSC Code
                  </label>
                  <input
                    id="sp-ifscCode"
                    type="text"
                    name="ifscCode"
                    value={formData.ifscCode}
                    onChange={handleChange}
                    placeholder="e.g. HDFC0001234"
                    className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm uppercase outline-none focus:border-[#C9A96E]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={saving}
              className="px-10 py-4 text-[10px] uppercase tracking-[0.24em] font-medium bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Store Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SellerProfile;
