import express from "express";
import { authenticateSeller } from "../middlewares/auth.middleware.js";
import {
  createProduct,
  getAllProducts,
  getSellerProducts,
  getSellerSummary,
  getProductDetails,
  addProductVariant,
  updateProduct,
  deleteProduct,
  updateVariantStock,
  deleteProductVariant,
} from "../controllers/product.controller.js";
import { createProductValidator } from "../validator/product.validator.js";
import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

const router = express.Router();

router.post(
  "/",
  authenticateSeller,
  upload.array("images", 7),
  createProductValidator,
  createProduct,
);

router.get("/seller", authenticateSeller, getSellerProducts);

router.get("/seller/summary", authenticateSeller, getSellerSummary);

router.get("/", getAllProducts);

router.get("/detail/:id", getProductDetails);

router.put("/:id", authenticateSeller, updateProduct);

router.delete("/:id", authenticateSeller, deleteProduct);

router.post(
  "/:productId/variants",
  authenticateSeller,
  upload.array("images", 7),
  addProductVariant,
);

router.patch(
  "/:productId/variants/:variantId/stock",
  authenticateSeller,
  updateVariantStock,
);

router.delete(
  "/:productId/variants/:variantId",
  authenticateSeller,
  deleteProductVariant,
);

export default router;
