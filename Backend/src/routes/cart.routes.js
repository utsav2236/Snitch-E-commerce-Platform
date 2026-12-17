import express from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import {
  validateAddToCart,
  validateIncrementCartItemQuantity,
} from "../validator/cart.validator.js";
import {
  addToCart,
  getCart,
  incrementCartItemQuantity,
  decrementCartItemQuantity,
  removeCartItem,
  createOrderController,
  verifyOrderController,
} from "../controllers/cart.controller.js";

const router = express.Router();

router.post(
  "/add/:productId/:variantId",
  authenticateUser,
  validateAddToCart,
  addToCart,
);

router.get("/", authenticateUser, getCart);

router.patch(
  "/quantity/increment/:productId/:variantId",
  authenticateUser,
  validateIncrementCartItemQuantity,
  incrementCartItemQuantity,
);

router.patch(
  "/quantity/decrement/:productId/:variantId",
  authenticateUser,
  validateIncrementCartItemQuantity,
  decrementCartItemQuantity,
);

router.delete(
  "/remove/:productId/:variantId",
  authenticateUser,
  validateIncrementCartItemQuantity,
  removeCartItem,
);

router.post("/payment/create/order", authenticateUser, createOrderController);

router.post("/payment/verify/order", authenticateUser, verifyOrderController);

export default router;
