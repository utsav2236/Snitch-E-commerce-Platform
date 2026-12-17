import {
  addItem,
  getCart,
  incrementCartItemApi,
  decrementCartItemApi,
  removeCartItemApi,
  createCartOrder,
  verifyCartOrder,
} from "../service/cart.api";
import { useDispatch } from "react-redux";
import { setCart, clearCart } from "../state/cart.slice";

export const useCart = () => {
  const dispatch = useDispatch();

  async function handleAddItem({ productId, variantId }) {
    const data = await addItem({ productId, variantId });
    return data;
  }

  async function handleGetCart() {
    const data = await getCart();
    dispatch(setCart(data.cart));
    return data.cart;
  }

  async function handleIncrementCartItem({ productId, variantId }) {
    const data = await incrementCartItemApi({ productId, variantId });
    if (data.cart) {
      dispatch(setCart(data.cart));
    }
    return data.cart;
  }

  async function handleDecrementCartItem({ productId, variantId }) {
    const data = await decrementCartItemApi({ productId, variantId });
    if (data.cart) {
      dispatch(setCart(data.cart));
    }
    return data.cart;
  }

  async function handleRemoveCartItem({ productId, variantId }) {
    const data = await removeCartItemApi({ productId, variantId });
    if (data.cart) {
      dispatch(setCart(data.cart));
    }
    return data.cart;
  }

  function handleClearCart() {
    dispatch(clearCart());
  }

  async function handleCreateCartOrder({
    addressId,
    offerCode,
    paymentMethod,
  }) {
    const data = await createCartOrder({
      addressId,
      offerCode,
      paymentMethod,
    });
    return data;
  }

  async function handleVerifyCartOrder({
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  }) {
    const data = await verifyCartOrder({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });
    return data;
  }

  return {
    handleAddItem,
    handleGetCart,
    handleIncrementCartItem,
    handleDecrementCartItem,
    handleRemoveCartItem,
    handleClearCart,
    handleCreateCartOrder,
    handleVerifyCartOrder,
  };
};
