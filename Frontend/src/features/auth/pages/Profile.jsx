import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useAuth } from "../hook/useAuth";
import AddressForm from "../../Shared/Components/AddressForm";

function sanitizePhone(phone) {
  return String(phone || "")
    .replace(/[\s-]+/g, "")
    .trim();
}

const Profile = () => {
  const user = useSelector((state) => state.auth.user);
  const { handleUpdateProfile } = useAuth();

  const [fullname, setFullname] = useState("");
  const [contact, setContact] = useState("");
  const [addresses, setAddresses] = useState([]);
  const [addFormKey, setAddFormKey] = useState(0);

  const [editingIndex, setEditingIndex] = useState(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (user) {
      setFullname(user.fullname || "");
      setContact(user.contact || "");
      setAddresses(user.addresses || []);
    }
  }, [user]);

  const persistProfile = async (nextFullname, nextContact, nextAddresses) => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      const updatedUser = await handleUpdateProfile({
        fullname: nextFullname,
        contact: nextContact,
        addresses: nextAddresses,
      });
      setAddresses(updatedUser.addresses || nextAddresses);
      setSuccess("Profile updated successfully.");
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBasicInfo = async (e) => {
    e.preventDefault();
    if (!fullname.trim()) {
      setError("Full name is required.");
      return;
    }
    const normalizedContact = sanitizePhone(contact);
    if (normalizedContact && !/^\d{10}$/.test(normalizedContact)) {
      setError("Contact number must be a valid 10-digit number.");
      return;
    }
    await persistProfile(fullname.trim(), normalizedContact, addresses);
  };

  const handleAddAddress = async (cleaned) => {
    const shouldBeDefault = addresses.length === 0 || cleaned.isDefault;
    const updated = addresses.map((a) =>
      shouldBeDefault ? { ...a, isDefault: false } : a,
    );
    updated.push({
      ...cleaned,
      isDefault: shouldBeDefault,
    });

    const ok = await persistProfile(
      fullname.trim(),
      sanitizePhone(contact),
      updated,
    );
    if (ok) {
      setAddFormKey((prev) => prev + 1);
    }
  };

  const startEditingAddress = (index) => {
    setEditingIndex(index);
    setError("");
    setSuccess("");
  };

  const cancelEditingAddress = () => {
    setEditingIndex(null);
  };

  const handleSaveEditAddress = async (cleaned) => {
    const updated = addresses.map((addr, i) => {
      if (i === editingIndex) {
        return {
          ...cleaned,
          isDefault: Boolean(cleaned.isDefault),
        };
      }
      return cleaned.isDefault ? { ...addr, isDefault: false } : addr;
    });

    const ok = await persistProfile(
      fullname.trim(),
      sanitizePhone(contact),
      updated,
    );
    if (ok) {
      setEditingIndex(null);
    }
  };

  const handleSetDefault = async (index) => {
    const updated = addresses.map((addr, i) => ({
      ...addr,
      isDefault: i === index,
    }));
    await persistProfile(fullname.trim(), sanitizePhone(contact), updated);
  };

  const handleDeleteAddress = async (index) => {
    const updated = addresses.filter((_, i) => i !== index);
    if (updated.length > 0 && !updated.some((a) => a.isDefault)) {
      updated[0] = { ...updated[0], isDefault: true };
    }
    const ok = await persistProfile(
      fullname.trim(),
      sanitizePhone(contact),
      updated,
    );
    if (ok && editingIndex === index) {
      cancelEditingAddress();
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
      <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-16 pt-12 lg:pt-20 space-y-12">
        <div>
          <span
            className="text-[10px] uppercase tracking-[0.24em] font-medium block mb-3"
            style={{ color: "#C9A96E" }}
          >
            Client Account
          </span>
          <h1
            className="text-4xl lg:text-6xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            Profile &amp; Addresses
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
          onSubmit={handleSaveBasicInfo}
          className="p-8 bg-[#ffffff] border border-[#e4e2df] space-y-6"
        >
          <h2
            className="text-2xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            Personal Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
              <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                Full Name *
              </label>
              <input
                type="text"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                required
                className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                Contact Number
              </label>
              <input
                type="tel"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="10-digit number"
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
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>

        <div className="space-y-6">
          <h2
            className="text-2xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            Saved Shipping Addresses
          </h2>

          {addresses.length === 0 ? (
            <div className="p-8 bg-[#ffffff] border border-[#e4e2df] text-center">
              <p className="text-sm text-[#7A6E63]">
                No shipping addresses saved yet. Add one below for faster
                checkout.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {addresses.map((addr, idx) => (
                <div
                  key={addr._id || idx}
                  className="p-6 bg-[#ffffff] border flex flex-col justify-between gap-4"
                  style={{
                    borderColor: addr.isDefault ? "#C9A96E" : "#e4e2df",
                  }}
                >
                  {editingIndex === idx ? (
                    <AddressForm
                      key={`edit-${addr._id || idx}`}
                      initialValues={addr}
                      submitLabel="Save Changes"
                      showDefaultCheckbox={true}
                      submitting={saving}
                      onSubmit={handleSaveEditAddress}
                      onCancel={cancelEditingAddress}
                    />
                  ) : (
                    <>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-[#1b1c1a]">
                            {addr.fullName}
                          </p>
                          {addr.isDefault && (
                            <span className="px-2.5 py-0.5 text-[9px] uppercase tracking-[0.16em] bg-[#f5f0e4] text-[#745a27] border border-[#C9A96E]">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#4d463a]">{addr.phone}</p>
                        <p className="text-xs text-[#7A6E63] leading-relaxed">
                          {addr.street}, {addr.city}, {addr.state} —{" "}
                          {addr.pincode}
                        </p>
                      </div>

                      <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-[#f5f3f0]">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSetDefault(idx)}
                            className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#e4e2df] text-[#4d463a] hover:border-[#C9A96E] cursor-pointer disabled:opacity-50"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => startEditingAddress(idx)}
                          className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#e4e2df] text-[#4d463a] hover:border-[#C9A96E] cursor-pointer disabled:opacity-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleDeleteAddress(idx)}
                          className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="p-8 bg-[#f5f3f0] border border-[#e4e2df] space-y-6">
            <h3
              className="text-xl font-light"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              Add New Address
            </h3>

            <AddressForm
              key={`add-${addFormKey}`}
              submitLabel="Add Address"
              showDefaultCheckbox={true}
              defaultChecked={addresses.length === 0}
              submitting={saving}
              onSubmit={handleAddAddress}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
