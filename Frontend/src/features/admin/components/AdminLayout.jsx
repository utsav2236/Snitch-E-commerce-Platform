import React, { useState } from "react";
import { NavLink, Link, Outlet, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useAuth } from "../../auth/hook/useAuth";
import Footer from "../../Shared/Components/Footer";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/admin/dashboard" },
  { label: "Customers", to: "/admin/customers" },
  { label: "Sellers", to: "/admin/sellers" },
  { label: "Categories", to: "/admin/categories" },
  { label: "Products", to: "/admin/products" },
  { label: "Orders & Payments", to: "/admin/orders" },
  { label: "Offers", to: "/admin/offers" },
  { label: "Reviews", to: "/admin/reviews" },
];

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = useSelector((state) => state.auth.user);
  const { handleLogout } = useAuth();
  const navigate = useNavigate();

  const onSignOut = async () => {
    await handleLogout();
    navigate("/snitch-admin");
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between px-6 py-8">
      <div>
        <div className="mb-10 pb-6 border-b border-[#e4e2df]">
          <Link
            to="/admin/dashboard"
            onClick={() => setSidebarOpen(false)}
            className="block text-xl font-medium tracking-[0.35em] uppercase"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#C9A96E",
            }}
          >
            SNITCH.
          </Link>
          <p
            className="mt-1.5 text-[9px] uppercase tracking-[0.28em] font-medium"
            style={{ color: "#7A6E63" }}
          >
            Admin Panel
          </p>
        </div>

        <nav className="flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 text-[11px] uppercase tracking-[0.18em] transition-all duration-200 border-l-2 ${
                  isActive
                    ? "border-[#C9A96E] bg-[#ffffff] text-[#1b1c1a] font-medium"
                    : "border-transparent text-[#7A6E63] hover:text-[#1b1c1a] hover:bg-[#ffffff]/60"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: "#C9A96E" }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="pt-6 mt-8 border-t border-[#e4e2df] space-y-4">
        <div>
          <p
            className="text-xs font-medium truncate"
            style={{ color: "#1b1c1a" }}
          >
            {user?.fullname || "SNITCH Admin"}
          </p>
          <p
            className="text-[11px] truncate"
            style={{ color: "#7A6E63" }}
          >
            {user?.email}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onSignOut}
            className="w-full py-2.5 px-3 text-center text-[10px] uppercase tracking-[0.2em] transition-colors cursor-pointer"
            style={{
              backgroundColor: "#1b1c1a",
              color: "#fbf9f6",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#745a27";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#1b1c1a";
            }}
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
        color: "#1b1c1a",
      }}
    >
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-[#f5f3f0] border-b border-[#e4e2df]">
        <div>
          <span
            className="text-base font-medium tracking-[0.35em] uppercase"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#C9A96E",
            }}
          >
            SNITCH.
          </span>
          <span
            className="ml-3 text-[9px] uppercase tracking-[0.22em]"
            style={{ color: "#7A6E63" }}
          >
            Admin
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] border border-[#e4e2df] bg-[#ffffff] text-[#1b1c1a]"
        >
          {sidebarOpen ? "Close" : "Menu"}
        </button>
      </header>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-[#1b1c1a]/30"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-72 h-full bg-[#f5f3f0] border-r border-[#e4e2df] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      <aside className="hidden lg:block w-68 shrink-0 bg-[#f5f3f0] border-r border-[#e4e2df] sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <main className="flex-1 px-6 sm:px-10 lg:px-14 py-10 lg:py-12">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default AdminLayout;
