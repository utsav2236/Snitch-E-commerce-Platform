import express from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import {
  getWishlist,
  toggleWishlist,
} from "../controllers/wishlist.controller.js";

const router = express.Router();

router.use(authenticateUser);

router.get("/", getWishlist);
router.post("/toggle/:productId", toggleWishlist);

export default router;
