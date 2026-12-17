import { createBrowserRouter, Navigate } from "react-router";
import Register from "../features/auth/pages/Register";
import BuyerRegister from "../features/auth/pages/BuyerRegister";
import SellerRegister from "../features/auth/pages/SellerRegister";
import SellerCompleteRegistration from "../features/auth/pages/SellerCompleteRegistration";
import SellerStatus from "../features/auth/pages/SellerStatus";
import Login from "../features/auth/pages/Login";
import CreateProduct from "../features/products/pages/CreateProduct";
import Dashboard from "../features/products/pages/Dashboard";
import Protected from "../features/auth/components/Protected";
import Home from "../features/products/pages/Home";
import ProductDetail from "../features/products/pages/ProductDetail";
import SellerProductDetails from "../features/products/pages/SellerProductDetails";
import SellerOrders from "../features/seller/pages/SellerOrders";
import SellerProfile from "../features/seller/pages/SellerProfile";
import Cart from "../features/cart/pages/Cart";
import AppLayout from "./AppLayout";
import OrderSuccess from "../features/cart/pages/OrderSuccess";
import Wishlist from "../features/wishlist/pages/Wishlist";
import MyOrders from "../features/orders/pages/MyOrders";
import Profile from "../features/auth/pages/Profile";
import NotFound from "../features/Shared/Pages/NotFound";
import AdminProtected from "../features/admin/components/AdminProtected";
import AdminLayout from "../features/admin/components/AdminLayout";
import AdminLogin from "../features/admin/pages/AdminLogin";
import AdminDashboard from "../features/admin/pages/AdminDashboard";
import AdminCustomers from "../features/admin/pages/AdminCustomers";
import AdminSellers from "../features/admin/pages/AdminSellers";
import AdminCategories from "../features/admin/pages/AdminCategories";
import AdminProducts from "../features/admin/pages/AdminProducts";
import AdminOrders from "../features/admin/pages/AdminOrders";
import AdminOffers from "../features/admin/pages/AdminOffers";
import AdminReviews from "../features/admin/pages/AdminReviews";

export const routes = createBrowserRouter([
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/buyer-register",
    element: <BuyerRegister />,
  },
  {
    path: "/seller-register",
    element: <SellerRegister />,
  },
  {
    path: "/seller-complete-registration",
    element: <SellerCompleteRegistration />,
  },
  {
    path: "/seller-status",
    element: <SellerStatus />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/snitch-admin",
    element: <AdminLogin />,
  },
  {
    path: "/admin",
    element: (
      <AdminProtected>
        <AdminLayout />
      </AdminProtected>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/admin/dashboard" replace />,
      },
      {
        path: "dashboard",
        element: <AdminDashboard />,
      },
      {
        path: "customers",
        element: <AdminCustomers />,
      },
      {
        path: "sellers",
        element: <AdminSellers />,
      },
      {
        path: "categories",
        element: <AdminCategories />,
      },
      {
        path: "products",
        element: <AdminProducts />,
      },
      {
        path: "orders",
        element: <AdminOrders />,
      },
      {
        path: "offers",
        element: <AdminOffers />,
      },
      {
        path: "reviews",
        element: <AdminReviews />,
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
  {
    element: <AppLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/product/:productId",
        element: <ProductDetail />,
      },
      {
        path: "/cart",
        element: (
          <Protected>
            <Cart />
          </Protected>
        ),
      },
      {
        path: "/order-success",
        element: <OrderSuccess />,
      },
      {
        path: "/wishlist",
        element: (
          <Protected role="buyer">
            <Wishlist />
          </Protected>
        ),
      },
      {
        path: "/orders",
        element: (
          <Protected role="buyer">
            <MyOrders />
          </Protected>
        ),
      },
      {
        path: "/profile",
        element: (
          <Protected role="buyer">
            <Profile />
          </Protected>
        ),
      },
      {
        path: "/seller",
        children: [
          {
            path: "/seller/create-product",
            element: (
              <Protected role="seller">
                <CreateProduct />
              </Protected>
            ),
          },
          {
            path: "/seller/dashboard",
            element: (
              <Protected role="seller">
                <Dashboard />
              </Protected>
            ),
          },
          {
            path: "/seller/product/:productId",
            element: (
              <Protected role="seller">
                <SellerProductDetails />
              </Protected>
            ),
          },
          {
            path: "/seller/orders",
            element: (
              <Protected role="seller">
                <SellerOrders />
              </Protected>
            ),
          },
          {
            path: "/seller/profile",
            element: (
              <Protected role="seller">
                <SellerProfile />
              </Protected>
            ),
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
