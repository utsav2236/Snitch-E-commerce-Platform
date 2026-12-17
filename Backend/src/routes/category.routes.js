import express from "express";
import categoryModel from "../models/category.model.js";

const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const categories = await categoryModel.find().sort({ name: 1 });
    return res.status(200).json({
      message: "Categories fetched successfully",
      success: true,
      categories,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
});

export default router;
