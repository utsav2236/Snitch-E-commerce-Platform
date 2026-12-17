import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router";

const NotFound = () => {
  const user = useSelector((state) => state.auth.user);

  const backTarget =
    user?.role === "seller"
      ? { to: "/seller/dashboard", label: "Back to Dashboard" }
      : user?.role === "admin"
        ? { to: "/admin/dashboard", label: "Back to Dashboard" }
        : { to: "/", label: "Back to Home" };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <h1
        className="text-5xl md:text-6xl font-medium tracking-wide leading-tight mb-3"
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          color: "#1b1c1a",
        }}
      >
        404 — NOT FOUND
      </h1>

      <h2
        className="text-xl md:text-2xl font-light mb-5"
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          color: "#745a27",
        }}
      >
        Page Not Found
      </h2>

      <div
        className="w-14 h-px mb-6"
        style={{ backgroundColor: "#C9A96E" }}
      />

      <p
        className="max-w-md text-sm leading-relaxed mb-10"
        style={{ color: "#7A6E63" }}
      >
        The page you are looking for does not exist or has been moved.
      </p>

      <Link
        to={backTarget.to}
        className="px-10 py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300"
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
        {backTarget.label}
      </Link>
    </div>
  );
};

export default NotFound;
