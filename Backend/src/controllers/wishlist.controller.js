import mongoose from "mongoose";
import wishlistModel from "../models/wishlist.model.js";
import productModel from "../models/product.model.js";

const populateOptions = {
  path: "productIds",
  populate: { path: "category", select: "name" },
};

export const getWishlist = async (req, res) => {
  try {
    let wishlist = await wishlistModel
      .findOne({ customer: req.user._id })
      .populate(populateOptions);

    if (!wishlist) {
      wishlist = await wishlistModel.create({
        customer: req.user._id,
        productIds: [],
      });
    }

    return res.status(200).json({
      success: true,
      wishlist,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const toggleWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid product ID" });
    }

    const product = await productModel.findById(productId);
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }

    let wishlist = await wishlistModel.findOne({ customer: req.user._id });
    if (!wishlist) {
      wishlist = await wishlistModel.create({
        customer: req.user._id,
        productIds: [],
      });
    }

    const exists = wishlist.productIds.some(
      (id) => id.toString() === productId,
    );

    let inWishlist = false;
    if (exists) {
      wishlist.productIds = wishlist.productIds.filter(
        (id) => id.toString() !== productId,
      );
      inWishlist = false;
    } else {
      wishlist.productIds.push(productId);
      inWishlist = true;
    }

    await wishlist.save();
    await wishlist.populate(populateOptions);

    return res.status(200).json({
      success: true,
      message: inWishlist ? "Added to wishlist" : "Removed from wishlist",
      wishlist,
      inWishlist,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
