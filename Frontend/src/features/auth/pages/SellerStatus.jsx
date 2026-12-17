import React from "react";
import { Link, useSearchParams } from "react-router";
import Footer from "../../Shared/Components/Footer";

const SellerStatus = () => {
  const [searchParams] = useSearchParams();
  const status = searchParams.get("status") === "declined" ? "declined" : "pending";
  const isDeclined = status === "declined";

  return (
    <div
      className="min-h-screen flex flex-col selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <header className="px-6 sm:px-10 pt-8 pb-4">
        <Link
          to="/"
          className="text-xl sm:text-2xl font-medium tracking-[0.35em] uppercase"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: "#1b1c1a",
          }}
        >
          SNITCH.
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg bg-[#ffffff] border border-[#e4e2df] p-8 sm:p-12 text-center space-y-6">
          <p
            className="text-[10px] uppercase tracking-[0.24em] font-medium"
            style={{ color: isDeclined ? "#ba1a1a" : "#C9A96E" }}
          >
            {isDeclined ? "Application Declined" : "Verification Under Review"}
          </p>

          <h1
            className="text-3xl sm:text-4xl font-light leading-tight"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            {isDeclined
              ? "Your seller request was declined"
              : "Your request is still pending, waiting to approve"}
          </h1>

          <div
            className="w-14 h-px mx-auto"
            style={{ backgroundColor: isDeclined ? "#ba1a1a" : "#C9A96E" }}
          />

          <p className="text-sm leading-relaxed" style={{ color: "#7A6E63" }}>
            {isDeclined
              ? "Your uploaded ID proof could not be verified. Your email and phone number have been released so you can re-apply with a clearer image."
              : "Thank you for submitting your seller application. An Admin is currently reviewing your uploaded ID proof, and your seller dashboard will unlock once approved."}
          </p>

          <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
            {isDeclined ? (
              <Link
                to="/seller-register"
                className="px-7 py-3.5 text-[10px] uppercase tracking-[0.22em] font-medium bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors"
              >
                Re-apply with Clear ID Proof
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-7 py-3.5 text-[10px] uppercase tracking-[0.22em] font-medium bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors"
                >
                  Back to Sign In
                </Link>
                <Link
                  to="/"
                  className="px-7 py-3.5 text-[10px] uppercase tracking-[0.22em] font-medium border border-[#d0c5b5] text-[#1b1c1a] hover:border-[#C9A96E] transition-colors"
                >
                  Explore Store
                </Link>
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SellerStatus;
