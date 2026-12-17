import mongoose from "mongoose";
import reviewModel from "../models/review.model.js";
import orderModel from "../models/order.model.js";

export const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid product ID" });
    }

    const reviews = await reviewModel
      .find({ product: productId })
      .populate("customer", "fullname")
      .sort({ createdAt: -1 })
      .lean();

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
              totalReviews
            ).toFixed(1),
          )
        : 0;

    return res.status(200).json({
      success: true,
      reviews,
      averageRating,
      totalReviews,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const createReview = async (req, res) => {
  try {
    const { productId, orderId, rating, comment } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(productId) ||
      !mongoose.Types.ObjectId.isValid(orderId)
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Valid productId and orderId are required" });
    }

    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be an integer between 1 and 5",
      });
    }

    const order = await orderModel.findOne({
      _id: orderId,
      customer: req.user._id,
    });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found for this customer",
      });
    }

    const hasProduct = order.items.some(
      (item) => item.product?.toString() === productId,
    );
    if (!hasProduct) {
      return res.status(400).json({
        success: false,
        message: "This product is not part of the specified order",
      });
    }

    const existing = await reviewModel.findOne({
      customer: req.user._id,
      product: productId,
      order: orderId,
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this product for this order",
      });
    }

    const review = await reviewModel.create({
      customer: req.user._id,
      product: productId,
      order: orderId,
      rating: numericRating,
      comment: comment?.trim(),
    });

    await review.populate("customer", "fullname");

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      review,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
