import express from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import {
  getProductReviews,
  createReview,
} from "../controllers/review.controller.js";

const router = express.Router();

router.get("/product/:productId", getProductReviews);
router.post("/", authenticateUser, createReview);

export default router;
