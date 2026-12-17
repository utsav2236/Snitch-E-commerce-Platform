import React, { useState } from "react";
import { useAuth } from "../hook/useAuth";
import { forgotPassword } from "../service/auth.api";
import { Link, useNavigate } from "react-router";
import ContinueWithGoogle from "../components/ContinueWithGoogle";
import Footer from "../../Shared/Components/Footer";

const PasswordEyeIcon = ({ visible }) =>
  visible ? (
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
  );

const Login = () => {
  const { handleLogin } = useAuth();
  const navigate = useNavigate();
  const [loginError, setloginError] = useState("");
  const [loginSuccess, setLoginSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isResetMode, setIsResetMode] = useState(false);
  const [resetForm, setResetForm] = useState({
    email: "",
    fullname: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [resetError, setResetError] = useState("");
  const [resetting, setResetting] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (loginError) {
      setloginError("");
    }
    if (loginSuccess) {
      setLoginSuccess("");
    }
  };

  const handleResetChange = (e) => {
    const { name, value } = e.target;
    setResetForm((prev) => ({ ...prev, [name]: value }));
    if (resetError) {
      setResetError("");
    }
  };

  const openResetMode = () => {
    setIsResetMode(true);
    setloginError("");
    setLoginSuccess("");
    setResetError("");
    setResetForm({
      email: formData.email || "",
      fullname: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const closeResetMode = () => {
    setIsResetMode(false);
    setResetError("");
  };

  const validateForm = () => {
    if (!formData.email.trim()) {
      return "Email is required";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      return "Please enter a valid email address";
    }

    if (!formData.password.trim()) {
      return "Password is required";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();

    if (validationError) {
      setloginError(validationError);
      return;
    }
    try {
      setloginError("");
      setLoginSuccess("");
      const user = await handleLogin({
        email: formData.email,
        password: formData.password,
      });
      if (
        user.needsIdProof ||
        (user.role === "seller" &&
          user.sellerStatus === "pending" &&
          !user.idProof)
      ) {
        navigate("/seller-complete-registration");
      } else if (user.role == "buyer") {
        navigate("/");
      } else if (user.role == "seller") {
        navigate("/seller/dashboard");
      }
    } catch (error) {
      const sellerStatus = error.response?.data?.sellerStatus;
      if (sellerStatus === "pending") {
        navigate("/seller-status?status=pending");
        return;
      }
      if (sellerStatus === "declined") {
        navigate("/seller-status?status=declined");
        return;
      }
      const errorMessage =
        error.response?.data?.errors?.[0]?.msg ||
        error.response?.data?.message ||
        "Invalid credentials. Login failed.";
      setloginError(errorMessage);
      console.error("Login failed", error);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setResetError("");

    const cleanEmail = resetForm.email.trim();
    const cleanFullname = resetForm.fullname.trim();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setResetError("Please enter a valid email address");
      return;
    }
    if (!cleanFullname) {
      setResetError("Registered full name is required");
      return;
    }
    if (!resetForm.newPassword || resetForm.newPassword.length < 6) {
      setResetError("New password must be at least 6 characters long");
      return;
    }
    if (resetForm.newPassword !== resetForm.confirmPassword) {
      setResetError("Passwords do not match");
      return;
    }

    try {
      setResetting(true);
      const data = await forgotPassword({
        email: cleanEmail,
        fullname: cleanFullname,
        newPassword: resetForm.newPassword,
      });
      setFormData({ email: cleanEmail, password: "" });
      setLoginSuccess(
        data?.message || "Password updated successfully. You can now sign in.",
      );
      setResetForm({
        email: "",
        fullname: "",
        newPassword: "",
        confirmPassword: "",
      });
      setIsResetMode(false);
    } catch (error) {
      const errorMessage =
        error.response?.data?.errors?.[0]?.msg ||
        error.response?.data?.message ||
        "Unable to reset password. Please check your details.";
      setResetError(errorMessage);
    } finally {
      setResetting(false);
    }
  };

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
        rel="stylesheet"
      />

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
                letterSpacing: "0.35em",
              }}
            >
              SNITCH.
            </span>
            <div>
              <p
                className="text-5xl xl:text-6xl font-light leading-[1.08] text-white mb-5"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                Welcome
                <br />
                <em>back.</em>
              </p>
              <p
                className="text-sm font-light leading-relaxed max-w-xs"
                style={{ color: "rgba(255,255,255,0.65)" }}
              >
                Sign in to shop new arrivals and manage your orders.
              </p>
            </div>
          </div>
        </div>

        <div
          className="w-full lg:w-1/2 flex items-center justify-center flex-1 px-8 sm:px-14 lg:px-20 py-16"
          style={{ backgroundColor: "#fbf9f6" }}
        >
          <div className="w-full max-w-sm">
            <div className="lg:hidden mb-14">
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

            {isResetMode ? (
              <>
                <div className="mb-12">
                  <p
                    className="text-[10px] uppercase tracking-[0.22em] mb-4 font-medium"
                    style={{ color: "#C9A96E" }}
                  >
                    Account Recovery
                  </p>
                  <h1
                    className="text-[2.6rem] xl:text-5xl font-light leading-[1.1]"
                    style={{
                      fontFamily: "'Cormorant Garamond', serif",
                      color: "#1b1c1a",
                    }}
                  >
                    Reset Password
                  </h1>
                </div>

                <form
                  onSubmit={handleResetSubmit}
                  className="flex flex-col gap-8"
                >
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="reset-email"
                      className="text-[10px] uppercase tracking-[0.18em] font-medium"
                      style={{ color: "#7A6E63" }}
                    >
                      Registered Email
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      name="email"
                      value={resetForm.email}
                      onChange={handleResetChange}
                      required
                      placeholder="hello@example.com"
                      className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300"
                      style={{
                        color: "#1b1c1a",
                        borderBottom: "1px solid #d0c5b5",
                        fontFamily: "'Inter', sans-serif",
                      }}
                      onFocus={(e) =>
                        (e.target.style.borderBottomColor = "#C9A96E")
                      }
                      onBlur={(e) =>
                        (e.target.style.borderBottomColor = "#d0c5b5")
                      }
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="reset-fullname"
                      className="text-[10px] uppercase tracking-[0.18em] font-medium"
                      style={{ color: "#7A6E63" }}
                    >
                      Registered Full Name
                    </label>
                    <input
                      id="reset-fullname"
                      type="text"
                      name="fullname"
                      value={resetForm.fullname}
                      onChange={handleResetChange}
                      required
                      placeholder="Enter your registered full name"
                      className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300"
                      style={{
                        color: "#1b1c1a",
                        borderBottom: "1px solid #d0c5b5",
                        fontFamily: "'Inter', sans-serif",
                      }}
                      onFocus={(e) =>
                        (e.target.style.borderBottomColor = "#C9A96E")
                      }
                      onBlur={(e) =>
                        (e.target.style.borderBottomColor = "#d0c5b5")
                      }
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="reset-new-password"
                      className="text-[10px] uppercase tracking-[0.18em] font-medium"
                      style={{ color: "#7A6E63" }}
                    >
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        id="reset-new-password"
                        type={showNewPassword ? "text" : "password"}
                        name="newPassword"
                        value={resetForm.newPassword}
                        onChange={handleResetChange}
                        required
                        minLength={6}
                        placeholder="At least 6 characters"
                        className="w-full bg-transparent outline-none py-3 pr-10 text-sm transition-colors duration-300"
                        style={{
                          color: "#1b1c1a",
                          borderBottom: "1px solid #d0c5b5",
                          fontFamily: "'Inter', sans-serif",
                        }}
                        onFocus={(e) =>
                          (e.target.style.borderBottomColor = "#C9A96E")
                        }
                        onBlur={(e) =>
                          (e.target.style.borderBottomColor = "#d0c5b5")
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        aria-label={
                          showNewPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-[#7A6E63] hover:text-[#1b1c1a] transition-colors cursor-pointer"
                      >
                        <PasswordEyeIcon visible={showNewPassword} />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="reset-confirm-password"
                      className="text-[10px] uppercase tracking-[0.18em] font-medium"
                      style={{ color: "#7A6E63" }}
                    >
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        id="reset-confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={resetForm.confirmPassword}
                        onChange={handleResetChange}
                        required
                        minLength={6}
                        placeholder="Re-enter new password"
                        className="w-full bg-transparent outline-none py-3 pr-10 text-sm transition-colors duration-300"
                        style={{
                          color: "#1b1c1a",
                          borderBottom: "1px solid #d0c5b5",
                          fontFamily: "'Inter', sans-serif",
                        }}
                        onFocus={(e) =>
                          (e.target.style.borderBottomColor = "#C9A96E")
                        }
                        onBlur={(e) =>
                          (e.target.style.borderBottomColor = "#d0c5b5")
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-[#7A6E63] hover:text-[#1b1c1a] transition-colors cursor-pointer"
                      >
                        <PasswordEyeIcon visible={showConfirmPassword} />
                      </button>
                    </div>
                  </div>

                  {resetError && (
                    <div
                      className="text-xs px-4 py-3 border"
                      style={{
                        color: "#ba1a1a",
                        backgroundColor: "rgba(186, 26, 26, 0.06)",
                        borderColor: "rgba(186, 26, 26, 0.25)",
                      }}
                    >
                      {resetError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={resetting}
                    className="w-full py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300 mt-1 cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "#1b1c1a",
                      color: "#fbf9f6",
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    {resetting ? "Updating..." : "Update Password"}
                  </button>

                  <p className="text-center text-[11px]">
                    <button
                      type="button"
                      onClick={closeResetMode}
                      className="transition-colors duration-200 cursor-pointer underline"
                      style={{
                        color: "#7A6E63",
                        textUnderlineOffset: "3px",
                      }}
                    >
                      Back to Sign In
                    </button>
                  </p>
                </form>
              </>
            ) : (
              <>
                <div className="mb-14">
                  <p
                    className="text-[10px] uppercase tracking-[0.22em] mb-4 font-medium"
                    style={{ color: "#C9A96E" }}
                  >
                    Sign in to SNITCH
                  </p>
                  <h1
                    className="text-[2.6rem] xl:text-5xl font-light leading-[1.1]"
                    style={{
                      fontFamily: "'Cormorant Garamond', serif",
                      color: "#1b1c1a",
                    }}
                  >
                    Sign In
                  </h1>
                </div>

                {loginSuccess && (
                  <div
                    className="mb-8 text-xs px-4 py-3 border"
                    style={{
                      color: "#5a4312",
                      backgroundColor: "rgba(201, 169, 110, 0.14)",
                      borderColor: "#C9A96E",
                    }}
                  >
                    {loginSuccess}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-10">
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="login-email"
                      className="text-[10px] uppercase tracking-[0.18em] font-medium"
                      style={{ color: "#7A6E63" }}
                    >
                      Email Address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="hello@example.com"
                      className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300"
                      style={{
                        color: "#1b1c1a",
                        borderBottom: "1px solid #d0c5b5",
                        fontFamily: "'Inter', sans-serif",
                      }}
                      onFocus={(e) =>
                        (e.target.style.borderBottomColor = "#C9A96E")
                      }
                      onBlur={(e) =>
                        (e.target.style.borderBottomColor = "#d0c5b5")
                      }
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="login-password"
                        className="text-[10px] uppercase tracking-[0.18em] font-medium"
                        style={{ color: "#7A6E63" }}
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={openResetMode}
                        className="text-[10px] uppercase tracking-[0.14em] hover:underline cursor-pointer"
                        style={{ color: "#745a27" }}
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        placeholder="Enter password"
                        className="w-full bg-transparent outline-none py-3 pr-10 text-sm transition-colors duration-300"
                        style={{
                          color: "#1b1c1a",
                          borderBottom: "1px solid #d0c5b5",
                          fontFamily: "'Inter', sans-serif",
                        }}
                        onFocus={(e) =>
                          (e.target.style.borderBottomColor = "#C9A96E")
                        }
                        onBlur={(e) =>
                          (e.target.style.borderBottomColor = "#d0c5b5")
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-[#7A6E63] hover:text-[#1b1c1a] transition-colors cursor-pointer"
                      >
                        <PasswordEyeIcon visible={showPassword} />
                      </button>
                    </div>
                  </div>

                  {loginError && (
                    <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded px-4 py-3">
                      {loginError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300 mt-2 cursor-pointer"
                    style={{
                      backgroundColor: "#1b1c1a",
                      color: "#fbf9f6",
                      fontFamily: "'Inter', sans-serif",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#C9A96E";
                      e.currentTarget.style.color = "#1b1c1a";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#1b1c1a";
                      e.currentTarget.style.color = "#fbf9f6";
                    }}
                  >
                    Sign In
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

                  <ContinueWithGoogle role="login" />

                  <p
                    className="text-center text-[11px]"
                    style={{ color: "#B5ADA3" }}
                  >
                    Don&apos;t have an account?{" "}
                    <Link
                      to="/register"
                      className="transition-colors duration-200"
                      style={{
                        color: "#7A6E63",
                        textDecoration: "underline",
                        textUnderlineOffset: "3px",
                      }}
                    >
                      Sign up
                    </Link>
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
        </div>
        <Footer />
      </div>
    </>
  );
};

export default Login;
