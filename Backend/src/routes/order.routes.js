import express from "express";
import {
  authenticateUser,
  authenticateSeller,
} from "../middlewares/auth.middleware.js";
import {
  createCodOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getSellerOrders,
} from "../controllers/order.controller.js";

const router = express.Router();

router.get("/seller", authenticateSeller, getSellerOrders);

router.post("/cod", authenticateUser, createCodOrder);
router.get("/my", authenticateUser, getMyOrders);
router.get("/:id", authenticateUser, getOrderById);
router.patch("/:id/cancel", authenticateUser, cancelOrder);

export default router;
