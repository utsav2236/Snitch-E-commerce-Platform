import express from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import {
  getActiveOffers,
  validateOffer,
} from "../controllers/offer.controller.js";

const router = express.Router();

router.get("/active", getActiveOffers);
router.post("/validate", authenticateUser, validateOffer);

export default router;
