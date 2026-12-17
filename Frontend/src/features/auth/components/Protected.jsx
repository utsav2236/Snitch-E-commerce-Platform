import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router";

const Protected = ({ children, role = "buyer" }) => {
  const user = useSelector((state) => state.auth.user);
  const loading = useSelector((state) => state.auth.loading);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (user.role === "seller") {
    if (user.sellerStatus === "pending") {
      return (
        <Navigate
          to={
            !user.idProof
              ? "/seller-complete-registration"
              : "/seller-status?status=pending"
          }
          replace
        />
      );
    }
    if (user.sellerStatus === "declined") {
      return <Navigate to="/seller-status?status=declined" replace />;
    }
  }

  if (user.role !== role) {
    return <Navigate to="/" />;
  }

  return children;
};

export default Protected;
