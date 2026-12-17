import express from "express";
import multer from "multer";
import { authenticateAdmin } from "../middlewares/auth.middleware.js";
import {
  getDashboardStats,
  getCustomers,
  deleteCustomer,
  getSellers,
  updateSellerStatus,
  deleteSeller,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAdminProducts,
  deleteAdminProduct,
  getOrders,
  updateOrderStatus,
  getOffers,
  createOffer,
  updateOffer,
  toggleOffer,
  deleteOffer,
  getReviews,
  deleteReview,
} from "../controllers/admin.controller.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

const router = express.Router();

router.use(authenticateAdmin);

router.get("/dashboard", getDashboardStats);

router.get("/customers", getCustomers);
router.delete("/customers/:id", deleteCustomer);

router.get("/sellers", getSellers);
router.patch("/sellers/:id/status", updateSellerStatus);
router.delete("/sellers/:id", deleteSeller);

router.get("/categories", getCategories);
router.post("/categories", upload.single("image"), createCategory);
router.put("/categories/:id", upload.single("image"), updateCategory);
router.delete("/categories/:id", deleteCategory);

router.get("/products", getAdminProducts);
router.delete("/products/:id", deleteAdminProduct);

router.get("/orders", getOrders);
router.patch("/orders/:id/status", updateOrderStatus);

router.get("/offers", getOffers);
router.post("/offers", createOffer);
router.put("/offers/:id", updateOffer);
router.patch("/offers/:id/toggle", toggleOffer);
router.delete("/offers/:id", deleteOffer);

router.get("/reviews", getReviews);
router.delete("/reviews/:id", deleteReview);

export default router;
