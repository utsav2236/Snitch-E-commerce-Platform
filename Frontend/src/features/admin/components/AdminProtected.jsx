import React from "react";
import { useSelector } from "react-redux";
import NotFound from "../../Shared/Pages/NotFound";
import AccessDenied from "../../Shared/Pages/AccessDenied";

const AdminProtected = ({ children }) => {
  const user = useSelector((state) => state.auth.user);
  const loading = useSelector((state) => state.auth.loading);

  if (loading) {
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

  if (!user) {
    return <NotFound />;
  }

  if (user.role !== "admin") {
    return <AccessDenied />;
  }

  return children;
};

export default AdminProtected;
