import cartModel from "../models/cart.model.js";
import mongoose from "mongoose";

export async function getCartDetails(userId) {
  const existingCart = await cartModel.findOne({ user: userId });

  if (!existingCart) {
    return null;
  }

  if (!existingCart.items || existingCart.items.length === 0) {
    return {
      _id: existingCart._id,
      items: [],
      totalPrice: 0,
      currency: "INR",
    };
  }

  const aggregated = await cartModel.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
      },
    },
    { $unwind: { path: "$items" } },
    {
      $lookup: {
        from: "products",
        localField: "items.product",
        foreignField: "_id",
        as: "items.product",
      },
    },
    { $unwind: { path: "$items.product" } },
    {
      $unwind: { path: "$items.product.variants" },
    },
    {
      $match: {
        $expr: {
          $eq: ["$items.variant", "$items.product.variants._id"],
        },
      },
    },
    {
      $addFields: {
        itemPrice: {
          price: {
            $multiply: [
              "$items.quantity",
              {
                $ifNull: [
                  "$items.product.variants.price.amount",
                  "$items.product.price.amount",
                ],
              },
            ],
          },
          currency: {
            $ifNull: [
              "$items.product.variants.price.currency",
              { $ifNull: ["$items.product.price.currency", "INR"] },
            ],
          },
        },
      },
    },
    {
      $group: {
        _id: "$_id",
        totalPrice: { $sum: "$itemPrice.price" },
        currency: {
          $first: "$itemPrice.currency",
        },
        items: { $push: "$items" },
      },
    },
  ]);

  if (!aggregated[0]) {
    return {
      _id: existingCart._id,
      items: [],
      totalPrice: 0,
      currency: "INR",
    };
  }

  return aggregated[0];
}
