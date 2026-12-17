import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../../auth/hook/useAuth";
import { clearCart } from "../../cart/state/cart.slice";

const Nav = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const cartItems = useSelector((state) => state.cart?.items);
  const { handleLogout } = useAuth();

  const cartCount = (cartItems || []).reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0,
  );

  const onSignOut = async () => {
    await handleLogout();
    dispatch(clearCart());
    navigate("/login");
  };

  return (
    <nav
      className="px-6 sm:px-8 lg:px-16 xl:px-24 pt-8 pb-6 flex flex-wrap items-center justify-between gap-4 border-b"
      style={{ borderColor: "#e4e2df", backgroundColor: "#fbf9f6" }}
    >
      <Link
        to={
          user?.role === "seller" &&
          (!user.sellerStatus || user.sellerStatus === "approved")
            ? "/seller/dashboard"
            : "/"
        }
        className="text-xl sm:text-2xl font-medium tracking-[0.35em] uppercase hover:opacity-80 transition-opacity"
        style={{ fontFamily: "'Cormorant Garamond', serif", color: "#C9A96E" }}
      >
        SNITCH.
      </Link>

      <div
        className="flex flex-wrap gap-5 sm:gap-6 items-center text-[10px] uppercase tracking-[0.2em] font-medium"
        style={{ color: "#7A6E63" }}
      >
        {user ? (
          <>
            {user.role === "buyer" && (
              <>
                <Link
                  to="/"
                  className="transition-colors hover:text-[#C9A96E]"
                >
                  Home
                </Link>
                <Link
                  to="/wishlist"
                  className="transition-colors hover:text-[#C9A96E]"
                >
                  Wishlist
                </Link>
                <Link
                  to="/orders"
                  className="transition-colors hover:text-[#C9A96E]"
                >
                  Orders
                </Link>
                <Link
                  to="/profile"
                  className="transition-colors hover:text-[#C9A96E]"
                >
                  Profile
                </Link>
                <Link
                  to="/cart"
                  className="relative flex items-center hover:opacity-70 transition-opacity"
                  style={{ color: "#1b1c1a" }}
                  aria-label="Shopping cart"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                  {cartCount > 0 && (
                    <span
                      className="absolute -top-2 -right-2 flex items-center justify-center rounded-full text-white"
                      style={{
                        backgroundColor: "#C9A96E",
                        width: "16px",
                        height: "16px",
                        fontSize: "9px",
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 600,
                        letterSpacing: 0,
                      }}
                    >
                      {cartCount > 9 ? "9+" : cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            {user.role === "seller" &&
              (!user.sellerStatus || user.sellerStatus === "approved") && (
                <>
                  <Link
                    to="/seller/dashboard"
                    className="transition-colors hover:text-[#C9A96E]"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/seller/create-product"
                    className="transition-colors hover:text-[#C9A96E]"
                  >
                    New Listing
                  </Link>
                  <Link
                    to="/seller/orders"
                    className="transition-colors hover:text-[#C9A96E]"
                  >
                    Orders
                  </Link>
                  <Link
                    to="/seller/profile"
                    className="transition-colors hover:text-[#C9A96E]"
                  >
                    Store Profile
                  </Link>
                </>
              )}

            {user.role === "seller" &&
              user.sellerStatus === "pending" &&
              !user.idProof && (
                <Link
                  to="/seller-complete-registration"
                  className="transition-colors hover:text-[#C9A96E]"
                >
                  Complete Registration
                </Link>
              )}

            {user.role === "admin" && (
              <span style={{ color: "#1b1c1a" }}>{user.fullname}</span>
            )}

            <button
              type="button"
              onClick={onSignOut}
              className="transition-colors hover:text-[#1b1c1a] cursor-pointer uppercase tracking-[0.2em]"
              style={{ color: "#7A6E63" }}
            >
              Sign Out
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="transition-colors hover:text-[#C9A96E]"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="transition-colors hover:text-[#C9A96E]"
            >
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Nav;
