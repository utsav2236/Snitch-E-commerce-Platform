import React, { useEffect, useState } from "react";
import { useAuth } from "../hook/useAuth";
import { Link, useNavigate } from "react-router";
import ContinueWithGoogle from "../components/ContinueWithGoogle";
import Footer from "../../Shared/Components/Footer";

const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const SellerRegister = () => {
  const { handleRegisterSeller } = useAuth();
  const navigate = useNavigate();
  const [registerError, setRegisterError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [idProofFile, setIdProofFile] = useState(null);
  const [idProofPreview, setIdProofPreview] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    contactNumber: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    return () => {
      if (idProofPreview) {
        URL.revokeObjectURL(idProofPreview);
      }
    };
  }, [idProofPreview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (registerError) {
      setRegisterError("");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setRegisterError("ID proof must be a JPG, PNG, or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setRegisterError("ID proof image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    if (idProofPreview) {
      URL.revokeObjectURL(idProofPreview);
    }

    setIdProofFile(file);
    setIdProofPreview(URL.createObjectURL(file));
    if (registerError) {
      setRegisterError("");
    }
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      return "Full name is required";
    }
    if (formData.fullName.trim().length < 3) {
      return "Full name must be at least 3 characters long";
    }
    if (!formData.contactNumber.trim()) {
      return "Contact is required";
    }
    if (!/^\d{10}$/.test(formData.contactNumber)) {
      return "Contact must be a 10-digit number";
    }
    if (!formData.email.trim()) {
      return "Email is required";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      return "Please enter a valid email address";
    }
    if (!formData.password) {
      return "Password is required";
    }
    if (formData.password.length < 6) {
      return "Password must be at least 6 characters long";
    }
    if (!idProofFile) {
      return "ID proof image (JPG, PNG, or WEBP) is required";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setRegisterError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      setRegisterError("");
      const payload = new FormData();
      payload.append("fullname", formData.fullName.trim());
      payload.append("contact", formData.contactNumber.trim());
      payload.append("email", formData.email.trim());
      payload.append("password", formData.password);
      payload.append("idProof", idProofFile);

      await handleRegisterSeller(payload);
      navigate("/seller-status?status=pending");
    } catch (error) {
      const message =
        error.response?.data?.errors?.[0]?.msg ||
        error.response?.data?.message ||
        "Seller registration failed. Please try again.";
      setRegisterError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    color: "#1b1c1a",
    borderBottom: "1px solid #d0c5b5",
    fontFamily: "'Inter', sans-serif",
  };

  const handleFocus = (e) => {
    e.target.style.borderBottomColor = "#C9A96E";
  };
  const handleBlur = (e) => {
    e.target.style.borderBottomColor = "#d0c5b5";
  };

  return (
    <div
      className="min-h-screen flex flex-col selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="flex-1 flex flex-col lg:flex-row">
        <div
          className="hidden lg:flex lg:w-1/2 relative overflow-hidden"
          style={{ backgroundColor: "#f5f3f0" }}
        >
          <img
            src="/snitch_editorial_warm.png"
            alt="Snitch Fashion Editorial"
            className="absolute inset-0 w-full h-full object-cover object-top"
            style={{ filter: "brightness(0.97)" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(27,24,20,0.62) 0%, rgba(27,24,20,0.08) 45%, transparent 100%)",
            }}
          />
          <div className="absolute inset-0 p-14 flex flex-col justify-between z-10">
            <span
              className="text-2xl sm:text-3xl font-medium tracking-[0.35em] uppercase"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              SNITCH.
            </span>
            <div>
              <p
                className="text-5xl xl:text-6xl font-light leading-[1.08] text-white mb-5"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                Partner
                <br />
                <em>with us.</em>
              </p>
              <p
                className="text-sm font-light leading-relaxed max-w-xs"
                style={{ color: "rgba(255,255,255,0.65)" }}
              >
                Submit your seller request with government ID proof for admin
                verification.
              </p>
            </div>
          </div>
        </div>

        <div
          className="w-full lg:w-1/2 flex items-center justify-center flex-1 px-8 sm:px-14 lg:px-20 py-14 overflow-y-auto"
          style={{ backgroundColor: "#fbf9f6" }}
        >
          <div className="w-full max-w-sm">
            <div className="lg:hidden mb-12">
              <span
                className="text-2xl tracking-[0.35em] uppercase"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: "#1b1c1a",
                }}
              >
                SNITCH.
              </span>
            </div>

            <div className="mb-8">
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#7A6E63] hover:text-[#1b1c1a] transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
                <span>Back</span>
              </Link>
            </div>

            <div className="mb-10">
              <p
                className="text-[10px] uppercase tracking-[0.22em] mb-4 font-medium"
                style={{ color: "#C9A96E" }}
              >
                SNITCH Seller Application
              </p>
              <h1
                className="text-[2.6rem] xl:text-5xl font-light leading-[1.1]"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: "#1b1c1a",
                }}
              >
                Seller Registration
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-7">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="seller-fullName"
                  className="text-[10px] uppercase tracking-[0.18em] font-medium"
                  style={{ color: "#7A6E63" }}
                >
                  Full Name
                </label>
                <input
                  id="seller-fullName"
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  placeholder="e.g. John Doe"
                  className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300"
                  style={inputStyle}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="seller-contact"
                  className="text-[10px] uppercase tracking-[0.18em] font-medium"
                  style={{ color: "#7A6E63" }}
                >
                  Contact Number
                </label>
                <input
                  id="seller-contact"
                  type="tel"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  required
                  placeholder="9876543210"
                  className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300"
                  style={inputStyle}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="seller-email"
                  className="text-[10px] uppercase tracking-[0.18em] font-medium"
                  style={{ color: "#7A6E63" }}
                >
                  Email Address
                </label>
                <input
                  id="seller-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="hello@example.com"
                  className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300"
                  style={inputStyle}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="seller-password"
                  className="text-[10px] uppercase tracking-[0.18em] font-medium"
                  style={{ color: "#7A6E63" }}
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="seller-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder="Enter password"
                    className="w-full bg-transparent outline-none py-3 pr-10 text-sm transition-colors duration-300"
                    style={inputStyle}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-[#7A6E63] hover:text-[#1b1c1a] transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="seller-idProof"
                  className="text-[10px] uppercase tracking-[0.18em] font-medium"
                  style={{ color: "#7A6E63" }}
                >
                  Upload ID Proof *
                </label>
                <p className="text-[11px]" style={{ color: "#7A6E63" }}>
                  Aadhaar Card, Voter ID, or PAN Card — JPG, PNG, or WEBP
                </p>
                <label
                  htmlFor="seller-idProof"
                  className="border border-dashed px-4 py-4 flex items-center justify-between gap-3 cursor-pointer transition-colors hover:border-[#C9A96E]"
                  style={{
                    borderColor: idProofFile ? "#C9A96E" : "#d0c5b5",
                    backgroundColor: "#ffffff",
                  }}
                >
                  <span
                    className="text-xs truncate"
                    style={{ color: idProofFile ? "#1b1c1a" : "#7A6E63" }}
                  >
                    {idProofFile ? idProofFile.name : "Choose ID proof image"}
                  </span>
                  <span
                    className="text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 border shrink-0"
                    style={{
                      borderColor: "#d0c5b5",
                      color: "#1b1c1a",
                      backgroundColor: "#f5f3f0",
                    }}
                  >
                    Browse
                  </span>
                </label>
                <input
                  id="seller-idProof"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
                {idProofPreview && (
                  <div className="mt-2 border border-[#e4e2df] bg-[#ffffff] p-2">
                    <img
                      src={idProofPreview}
                      alt="ID Proof Preview"
                      className="w-full max-h-36 object-contain"
                    />
                  </div>
                )}
              </div>

              {registerError && (
                <div
                  className="text-xs px-4 py-3 border"
                  style={{
                    color: "#ba1a1a",
                    backgroundColor: "rgba(186, 26, 26, 0.06)",
                    borderColor: "rgba(186, 26, 26, 0.25)",
                  }}
                >
                  {registerError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300 mt-1 cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: "#1b1c1a",
                  color: "#fbf9f6",
                  fontFamily: "'Inter', sans-serif",
                }}
                onMouseEnter={(e) => {
                  if (!submitting) {
                    e.currentTarget.style.backgroundColor = "#C9A96E";
                    e.currentTarget.style.color = "#1b1c1a";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!submitting) {
                    e.currentTarget.style.backgroundColor = "#1b1c1a";
                    e.currentTarget.style.color = "#fbf9f6";
                  }
                }}
              >
                {submitting ? "Submitting Request..." : "Request Account"}
              </button>

              <div className="flex items-center gap-4">
                <div
                  className="flex-1 h-px"
                  style={{ backgroundColor: "#e4e2df" }}
                />
                <span
                  className="text-[10px] uppercase tracking-[0.15em]"
                  style={{ color: "#B5ADA3" }}
                >
                  or
                </span>
                <div
                  className="flex-1 h-px"
                  style={{ backgroundColor: "#e4e2df" }}
                />
              </div>

              <ContinueWithGoogle role="seller" />

              <p
                className="text-center text-[11px]"
                style={{ color: "#B5ADA3" }}
              >
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="transition-colors duration-200"
                  style={{
                    color: "#7A6E63",
                    textDecoration: "underline",
                    textUnderlineOffset: "3px",
                  }}
                >
                  Sign in
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default SellerRegister;
