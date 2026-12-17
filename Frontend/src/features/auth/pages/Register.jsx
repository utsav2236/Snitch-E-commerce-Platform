import React from "react";
import { Link, useNavigate } from "react-router";
import Footer from "../../Shared/Components/Footer";

const Register = () => {
  const navigate = useNavigate();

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
                Everyday
                <br />
                <em>style.</em>
              </p>
              <p
                className="text-sm font-light leading-relaxed max-w-xs"
                style={{ color: "rgba(255,255,255,0.65)" }}
              >
                Join SNITCH to shop curated apparel or partner with us as a
                verified seller.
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

            <div className="mb-10">
              <p
                className="text-[10px] uppercase tracking-[0.22em] mb-4 font-medium"
                style={{ color: "#C9A96E" }}
              >
                WELCOME TO SNITCH
              </p>
              <h1
                className="text-[2.6rem] xl:text-5xl font-light leading-[1.1] mb-4"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: "#1b1c1a",
                }}
              >
                Hi, there...
              </h1>
              <p className="text-sm leading-relaxed" style={{ color: "#7A6E63" }}>
                Choose how you would like to join SNITCH.
              </p>
            </div>

            <div className="flex flex-col gap-3.5">
              <button
                type="button"
                onClick={() => navigate("/buyer-register")}
                className="w-full py-4 px-6 text-[11px] uppercase tracking-[0.22em] font-medium transition-all duration-300 cursor-pointer text-center"
                style={{
                  backgroundColor: "#1b1c1a",
                  color: "#fbf9f6",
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
                Continue as Buyer
              </button>

              <button
                type="button"
                onClick={() => navigate("/seller-register")}
                className="w-full py-4 px-6 text-[11px] uppercase tracking-[0.22em] font-medium border transition-all duration-300 cursor-pointer text-center"
                style={{
                  backgroundColor: "#ffffff",
                  borderColor: "#d0c5b5",
                  color: "#1b1c1a",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#C9A96E";
                  e.currentTarget.style.backgroundColor = "#f5f3f0";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#d0c5b5";
                  e.currentTarget.style.backgroundColor = "#ffffff";
                }}
              >
                Continue as SNITCH Seller
              </button>
            </div>

            <p
              className="text-center text-[11px] mt-10"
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
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Register;
