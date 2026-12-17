import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { routes } from "./app.routes";
import { useSelector } from "react-redux";
import "./App.css";
import { useAuth } from "../features/auth/hook/useAuth";
import { useCart } from "../features/cart/hook/useCart";

const App = () => {
  const { handleGetMe } = useAuth();
  const { handleGetCart } = useCart();

  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    handleGetMe();
  }, []);

  useEffect(() => {
    if (user?.role === "buyer") {
      handleGetCart().catch((err) => console.error(err));
    }
  }, [user?.id, user?.role]);

  return (
    <>
      <RouterProvider router={routes} />
    </>
  );
};

export default App;
