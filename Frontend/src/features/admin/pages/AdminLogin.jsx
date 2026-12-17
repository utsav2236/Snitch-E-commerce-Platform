import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useAuth } from "../../auth/hook/useAuth";
import AccessDenied from "../../Shared/Pages/AccessDenied";
import Footer from "../../Shared/Components/Footer";

const AdminLogin = () => {
  const { handleAdminLogin } = useAuth();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const authLoading = useSelector((state) => state.auth.loading);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loginError, setLoginError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (authLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center selection:bg-[#C9A96E]/30"
        style={{
          backgroundColor: "#fbf9f6",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <p
          className="text-[10px] uppercase tracking-[0.25em] font-medium animate-pulse"
          style={{ color: "#B5ADA3" }}
        >
          Verifying credentials...
        </p>
      </div>
    );
  }

  if (user) {
    if (user.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <AccessDenied />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (loginError) setLoginError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email.trim()) {
      setLoginError("Email is required");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setLoginError("Please enter a valid email address");
      return;
    }
    if (!formData.password.trim()) {
      setLoginError("Password is required");
      return;
    }

    try {
      setSubmitting(true);
      setLoginError("");
      await handleAdminLogin({
        email: formData.email,
        password: formData.password,
      });
      navigate("/admin/dashboard");
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Authentication failed. Admin credentials required.";
      setLoginError(message);
    } finally {
      setSubmitting(false);
    }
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
        style={{ backgroundColor: "#1b1c1a" }}
      >
        <img
          src="/snitch_editorial_warm.png"
          alt="Snitch Editorial"
          className="absolute inset-0 w-full h-full object-cover object-top opacity-40"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(27,28,26,0.92) 0%, rgba(27,24,20,0.45) 55%, rgba(27,28,26,0.75) 100%)",
          }}
        />
        <div className="relative z-10 p-14 flex flex-col justify-between w-full">
          <div>
            <span
              className="text-2xl sm:text-3xl font-medium tracking-[0.35em] uppercase"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#C9A96E",
              }}
            >
              SNITCH.
            </span>
          </div>

          <div>
            <p
              className="text-5xl xl:text-6xl font-light leading-[1.08] text-white mb-5"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              SNITCH Admin.
            </p>
            <p
              className="text-sm font-light leading-relaxed max-w-xs"
              style={{ color: "rgba(255,255,255,0.65)" }}
            >
              Manage products, orders, users, and promotional offers.
            </p>
          </div>
        </div>
      </div>

      <div
        className="w-full lg:w-1/2 flex items-center justify-center flex-1 px-8 sm:px-14 lg:px-20 py-16"
        style={{ backgroundColor: "#fbf9f6" }}
      >
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-12">
            <span
              className="text-2xl tracking-[0.35em] uppercase"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#C9A96E",
              }}
            >
              SNITCH.
            </span>
          </div>

          <div className="mb-14">
            <h1
              className="text-[2.6rem] xl:text-5xl font-light leading-[1.1]"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              Admin Login
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-10">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="admin-email"
                className="text-[10px] uppercase tracking-[0.18em] font-medium"
                style={{ color: "#7A6E63" }}
              >
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Enter Admin Email"
                className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300"
                style={{
                  color: "#1b1c1a",
                  borderBottom: "1px solid #d0c5b5",
                }}
                onFocus={(e) => (e.target.style.borderBottomColor = "#C9A96E")}
                onBlur={(e) => (e.target.style.borderBottomColor = "#d0c5b5")}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="admin-password"
                className="text-[10px] uppercase tracking-[0.18em] font-medium"
                style={{ color: "#7A6E63" }}
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Enter Admin Password"
                className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300"
                style={{
                  color: "#1b1c1a",
                  borderBottom: "1px solid #d0c5b5",
                }}
                onFocus={(e) => (e.target.style.borderBottomColor = "#C9A96E")}
                onBlur={(e) => (e.target.style.borderBottomColor = "#d0c5b5")}
              />
            </div>

            {loginError && (
              <div
                className="text-xs px-4 py-3 border"
                style={{
                  color: "#ba1a1a",
                  backgroundColor: "rgba(186, 26, 26, 0.06)",
                  borderColor: "rgba(186, 26, 26, 0.25)",
                }}
              >
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300 mt-2 cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: "#1b1c1a",
                color: "#fbf9f6",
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
              {submitting ? "Signing in..." : "Enter Admin"}
            </button>
          </form>
        </div>
      </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminLogin;
