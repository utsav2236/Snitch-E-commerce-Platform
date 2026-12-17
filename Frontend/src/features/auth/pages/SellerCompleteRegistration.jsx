import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router";
import { useAuth } from "../hook/useAuth";
import Footer from "../../Shared/Components/Footer";

const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const SellerCompleteRegistration = () => {
  const user = useSelector((state) => state.auth.user);
  const authLoading = useSelector((state) => state.auth.loading);
  const { handleCompleteSellerRegistration, handleLogout } = useAuth();
  const navigate = useNavigate();

  const [contact, setContact] = useState("");
  const [idProofFile, setIdProofFile] = useState(null);
  const [idProofPreview, setIdProofPreview] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.contact) {
      setContact(user.contact);
    }
  }, [user?.contact]);

  useEffect(() => {
    return () => {
      if (idProofPreview) {
        URL.revokeObjectURL(idProofPreview);
      }
    };
  }, [idProofPreview]);

  if (authLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#fbf9f6", fontFamily: "'Inter', sans-serif" }}
      >
        <p className="text-[10px] uppercase tracking-[0.25em] text-[#B5ADA3] animate-pulse">
          Loading account...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "seller") {
    return <Navigate to="/" replace />;
  }

  if (!user.sellerStatus || user.sellerStatus === "approved") {
    return <Navigate to="/seller/dashboard" replace />;
  }

  if (user.sellerStatus === "declined") {
    return <Navigate to="/seller-status?status=declined" replace />;
  }

  if (user.sellerStatus === "pending" && user.idProof) {
    return <Navigate to="/seller-status?status=pending" replace />;
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setError("ID proof must be a JPG, PNG, or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("ID proof image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    if (idProofPreview) {
      URL.revokeObjectURL(idProofPreview);
    }

    setIdProofFile(file);
    setIdProofPreview(URL.createObjectURL(file));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanContact = contact.trim();
    if (!/^\d{10}$/.test(cleanContact)) {
      setError("Please enter a valid 10-digit contact number.");
      return;
    }

    if (!idProofFile) {
      setError("ID proof image (JPG, PNG, or WEBP) is required.");
      return;
    }

    try {
      setSubmitting(true);
      const payload = new FormData();
      payload.append("contact", cleanContact);
      payload.append("idProof", idProofFile);

      await handleCompleteSellerRegistration(payload);
      navigate("/seller-status?status=pending");
    } catch (err) {
      const message =
        err.response?.data?.errors?.[0]?.msg ||
        err.response?.data?.message ||
        "Failed to submit seller verification. Please try again.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelAndSignOut = async () => {
    await handleLogout();
    navigate("/register");
  };

  return (
    <div
      className="min-h-screen flex flex-col selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md bg-[#ffffff] border border-[#e4e2df] p-8 sm:p-10 space-y-8">
          <div>
            <p
              className="text-[10px] uppercase tracking-[0.22em] mb-3 font-medium"
              style={{ color: "#C9A96E" }}
            >
              Complete Seller Verification
            </p>
            <h1
              className="text-3xl sm:text-4xl font-light"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              Verify Your Identity
            </h1>
            <div
              className="mt-4 w-12 h-px"
              style={{ backgroundColor: "#C9A96E" }}
            />
          </div>

          <div className="p-4 bg-[#fbf9f6] border border-[#e4e2df] space-y-1 text-xs">
            <p className="font-medium text-[#1b1c1a]">{user.fullname}</p>
            <p className="text-[#7A6E63]">{user.email}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="complete-contact"
                className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]"
              >
                Contact Number *
              </label>
              <input
                id="complete-contact"
                type="tel"
                value={contact}
                onChange={(e) => {
                  setContact(e.target.value);
                  if (error) setError("");
                }}
                required
                placeholder="10-digit mobile number"
                className="w-full bg-transparent border-b border-[#d0c5b5] py-3 text-sm outline-none focus:border-[#C9A96E]"
                style={{ color: "#1b1c1a" }}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="complete-idProof"
                className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]"
              >
                Upload ID Proof *
              </label>
              <p className="text-[11px] text-[#7A6E63]">
                Aadhaar Card, Voter ID, or PAN Card — JPG, PNG, or WEBP
              </p>
              <label
                htmlFor="complete-idProof"
                className="border border-dashed px-4 py-4 flex items-center justify-between gap-3 cursor-pointer transition-colors hover:border-[#C9A96E]"
                style={{
                  borderColor: idProofFile ? "#C9A96E" : "#d0c5b5",
                  backgroundColor: "#fbf9f6",
                }}
              >
                <span
                  className="text-xs truncate"
                  style={{ color: idProofFile ? "#1b1c1a" : "#7A6E63" }}
                >
                  {idProofFile ? idProofFile.name : "Choose ID proof image"}
                </span>
                <span className="text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 border border-[#d0c5b5] bg-[#ffffff] text-[#1b1c1a] shrink-0">
                  Browse
                </span>
              </label>
              <input
                id="complete-idProof"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
              {idProofPreview && (
                <div className="mt-2 border border-[#e4e2df] bg-[#fbf9f6] p-2">
                  <img
                    src={idProofPreview}
                    alt="ID Proof Preview"
                    className="w-full max-h-40 object-contain"
                  />
                </div>
              )}
            </div>

            {error && (
              <div
                className="text-xs px-4 py-3 border"
                style={{
                  color: "#ba1a1a",
                  backgroundColor: "rgba(186, 26, 26, 0.06)",
                  borderColor: "rgba(186, 26, 26, 0.25)",
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300 cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: "#1b1c1a",
                color: "#fbf9f6",
              }}
            >
              {submitting ? "Submitting Request..." : "Request Account"}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={handleCancelAndSignOut}
                className="text-[10px] uppercase tracking-[0.18em] text-[#7A6E63] hover:text-[#1b1c1a] underline cursor-pointer"
              >
                Cancel & Switch Account
              </button>
            </div>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default SellerCompleteRegistration;
