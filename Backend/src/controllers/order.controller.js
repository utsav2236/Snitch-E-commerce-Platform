import mongoose from "mongoose";
import orderModel from "../models/order.model.js";
import paymentModel from "../models/payment.model.js";
import productModel from "../models/product.model.js";
import cartModel from "../models/cart.model.js";
import offerModel from "../models/offer.model.js";
import userModel from "../models/user.model.js";
import { getCartDetails } from "../dao/cart.dao.js";
import { isOfferWithinDates } from "./offer.controller.js";
import {
  validateAndNormalizeAddress,
  formatVerifiedAddress,
} from "../services/pincode.service.js";

export class CheckoutError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function prepareCheckoutData({
  userId,
  addressId,
  address,
  offerCode,
}) {
  let verifiedShippingAddress = "";

  if (addressId) {
    const buyer = await userModel.findById(userId);
    const savedAddr = (buyer?.addresses || []).find(
      (a) => String(a._id) === String(addressId),
    );
    if (!savedAddr) {
      throw new CheckoutError(
        "Selected delivery address not found. Please choose or add a valid address.",
        400,
      );
    }
    const check = validateAndNormalizeAddress(savedAddr);
    if (!check.valid) {
      throw new CheckoutError(
        `Selected address needs verification: ${check.message}`,
        400,
      );
    }
    verifiedShippingAddress = formatVerifiedAddress(check.address);
  } else if (address && typeof address === "object") {
    const check = validateAndNormalizeAddress(address);
    if (!check.valid) {
      throw new CheckoutError(check.message, 400);
    }
    verifiedShippingAddress = formatVerifiedAddress(check.address);
  } else {
    throw new CheckoutError(
      "Please select or add a verified delivery address with a valid Indian pincode.",
      400,
    );
  }

  const cart = await getCartDetails(userId);
  if (!cart || !cart.items || cart.items.length === 0) {
    throw new CheckoutError("Cart is empty", 400);
  }

  for (const item of cart.items) {
    const productDoc = await productModel.findOne({
      _id: item.product._id,
      "variants._id": item.variant,
    });
    if (!productDoc) {
      throw new CheckoutError(
        `${item.product.title || "Product"} is no longer available`,
        400,
      );
    }
    const variantDoc = productDoc.variants.id(item.variant);
    if (!variantDoc || variantDoc.stock < item.quantity) {
      throw new CheckoutError(
        `Insufficient stock for ${item.product.title} (${variantDoc?.stock ?? 0} available)`,
        400,
      );
    }
  }

  let discountAmount = 0;
  let appliedOfferCode;

  if (offerCode && String(offerCode).trim()) {
    const normalizedCode = String(offerCode).trim().toUpperCase();
    const offer = await offerModel.findOne({ code: normalizedCode });
    const now = new Date();
    if (!offer || !offer.isActive || !isOfferWithinDates(offer, now)) {
      throw new CheckoutError("Offer code is invalid or expired", 400);
    }
    discountAmount = Math.min(offer.discountValue, cart.totalPrice);
    appliedOfferCode = offer.code;
  }

  const finalAmount = Math.max(0, cart.totalPrice - discountAmount);

  const orderItems = cart.items.map((item) => {
    const variant = item.product.variants || {};
    const attrs = variant.attributes || {};
    const variantPrice = variant.price;
    const unitPriceObj = variantPrice?.amount
      ? variantPrice
      : item.product.price;
    const itemImages = variant.images?.length
      ? variant.images
      : item.product.images;

    return {
      product: item.product._id,
      variant: item.variant,
      seller: item.product.seller,
      productName: item.product.title,
      quantity: item.quantity,
      size: attrs.size || attrs.Size || "",
      color: attrs.color || attrs.Color || "",
      attributes: attrs,
      unitPrice: unitPriceObj.amount,
      image: itemImages?.[0]?.url || "",
    };
  });

  const paymentOrderItems = cart.items.map((item) => {
    const variant = item.product.variants || {};
    const variantPrice = variant.price;
    const unitPriceObj = variantPrice?.amount
      ? variantPrice
      : item.product.price;
    const itemImages = variant.images?.length
      ? variant.images
      : item.product.images;

    return {
      title: item.product.title,
      productId: item.product._id,
      variantId: item.variant,
      quantity: item.quantity,
      images: itemImages,
      description: item.product.description,
      price: {
        amount: unitPriceObj.amount,
        currency: unitPriceObj.currency || "INR",
      },
    };
  });

  return {
    cart,
    shippingAddress: verifiedShippingAddress,
    discountAmount,
    appliedOfferCode,
    finalAmount,
    orderItems,
    paymentOrderItems,
    primarySeller: orderItems[0]?.seller,
  };
}

export async function decrementStockAndClearCart({ items, userId }) {
  for (const item of items) {
    const productId = item.product || item.productId;
    const variantId = item.variant || item.variantId;
    if (productId && variantId) {
      await productModel.updateOne(
        { _id: productId, "variants._id": variantId },
        { $inc: { "variants.$.stock": -item.quantity } },
      );
    }
  }
  await cartModel.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
}

async function restoreVariantStock(items) {
  for (const item of items) {
    if (item.product && item.variant) {
      await productModel.updateOne(
        { _id: item.product, "variants._id": item.variant },
        { $inc: { "variants.$.stock": item.quantity } },
      );
    }
  }
}

export const createCodOrder = async (req, res) => {
  try {
    const { addressId, address, offerCode } = req.body;
    const checkout = await prepareCheckoutData({
      userId: req.user._id,
      addressId,
      address,
      offerCode,
    });

    const order = await orderModel.create({
      customer: req.user._id,
      seller: checkout.primarySeller,
      items: checkout.orderItems,
      totalAmount: checkout.finalAmount,
      discountAmount: checkout.discountAmount,
      offerCode: checkout.appliedOfferCode,
      shippingAddress: checkout.shippingAddress,
      orderStatus: "Pending",
    });

    const payment = await paymentModel.create({
      order: order._id,
      user: req.user._id,
      price: {
        amount: checkout.finalAmount,
        currency: checkout.cart.currency || "INR",
      },
      paymentMethod: "COD",
      paymentStatus: "Pending",
      status: "pending",
      orderItems: checkout.paymentOrderItems,
    });

    await decrementStockAndClearCart({
      items: checkout.orderItems,
      userId: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully with Cash on Delivery",
      order,
      payment,
    });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return res
        .status(error.statusCode)
        .json({ success: false, message: error.message });
    }
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await orderModel
      .find({ customer: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const orderIds = orders.map((o) => o._id);
    const payments = await paymentModel
      .find({ order: { $in: orderIds } })
      .lean();

    const paymentMap = new Map(
      payments.map((p) => [p.order?.toString(), p]),
    );

    const enrichedOrders = orders.map((order) => {
      const payment = paymentMap.get(order._id.toString());
      return {
        ...order,
        payment: payment
          ? {
              paymentMethod: payment.paymentMethod,
              paymentStatus: payment.paymentStatus,
              transactionId:
                payment.transactionId || payment.razorpay?.paymentId,
              paidAt: payment.paidAt,
            }
          : null,
      };
    });

    return res.status(200).json({
      success: true,
      orders: enrichedOrders,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid order ID" });
    }

    const order = await orderModel
      .findById(id)
      .populate("customer", "fullname email")
      .lean();

    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    if (
      order.customer?._id?.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const payment = await paymentModel.findOne({ order: order._id }).lean();

    return res.status(200).json({
      success: true,
      order: {
        ...order,
        payment: payment
          ? {
              paymentMethod: payment.paymentMethod,
              paymentStatus: payment.paymentStatus,
              transactionId:
                payment.transactionId || payment.razorpay?.paymentId,
              paidAt: payment.paidAt,
            }
          : null,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid order ID" });
    }

    const order = await orderModel.findOne({
      _id: id,
      customer: req.user._id,
    });

    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    if (order.orderStatus !== "Pending" && order.orderStatus !== "Confirmed") {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel order with status "${order.orderStatus}"`,
      });
    }

    order.orderStatus = "Cancelled";
    await order.save();
    await restoreVariantStock(order.items);

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getSellerOrders = async (req, res) => {
  try {
    const sellerId = req.user._id;
    const orders = await orderModel
      .find({
        $or: [{ seller: sellerId }, { "items.seller": sellerId }],
      })
      .populate("customer", "fullname email contact")
      .sort({ createdAt: -1 })
      .lean();

    const orderIds = orders.map((o) => o._id);
    const payments = await paymentModel
      .find({ order: { $in: orderIds } })
      .lean();

    const paymentMap = new Map(
      payments.map((p) => [p.order?.toString(), p]),
    );

    const enrichedOrders = orders.map((order) => {
      const payment = paymentMap.get(order._id.toString());
      return {
        ...order,
        payment: payment
          ? {
              paymentMethod: payment.paymentMethod,
              paymentStatus: payment.paymentStatus,
              transactionId:
                payment.transactionId || payment.razorpay?.paymentId,
              paidAt: payment.paidAt,
            }
          : null,
      };
    });

    return res.status(200).json({
      success: true,
      orders: enrichedOrders,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
