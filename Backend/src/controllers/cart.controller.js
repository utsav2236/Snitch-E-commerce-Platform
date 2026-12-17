import cartModel from "../models/cart.model.js";
import productModel from "../models/product.model.js";
import orderModel from "../models/order.model.js";
import { stockOfVariant } from "../dao/product.dao.js";
import { createOrder } from "../services/payment.service.js";
import { getCartDetails } from "../dao/cart.dao.js";
import paymentModel from "../models/payment.model.js";
import { validatePaymentVerification } from "razorpay/dist/utils/razorpay-utils.js";
import { config } from "../config/config.js";
import {
  CheckoutError,
  prepareCheckoutData,
  decrementStockAndClearCart,
} from "./order.controller.js";

export const addToCart = async (req, res) => {
  const { productId, variantId } = req.params;
  const { quantity = 1 } = req.body;

  const product = await productModel.findOne({
    _id: productId,
    "variants._id": variantId,
  });

  if (!product) {
    return res.status(404).json({
      message: "Product or variant not found",
      success: false,
    });
  }

  const selectedVariant = product.variants.find(
    (v) => v._id.toString() === variantId,
  );
  const itemPrice = selectedVariant?.price?.amount
    ? selectedVariant.price
    : product.price;

  const stock = await stockOfVariant(productId, variantId);

  const cart =
    (await cartModel.findOne({ user: req.user._id })) ||
    (await cartModel.create({ user: req.user._id }));

  const isProductAlreadyInCart = cart.items.some(
    (item) =>
      item.product.toString() === productId &&
      item.variant?.toString() === variantId,
  );

  if (isProductAlreadyInCart) {
    const quantityInCart = cart.items.find(
      (item) =>
        item.product.toString() === productId &&
        item.variant?.toString() === variantId,
    ).quantity;
    if (quantityInCart + quantity > stock) {
      return res.status(400).json({
        message: `Only ${stock} items left in stock. and you already have ${quantityInCart} items in your cart`,
        success: false,
      });
    }

    await cartModel.findOneAndUpdate(
      {
        user: req.user._id,
        "items.product": productId,
        "items.variant": variantId,
      },
      { $inc: { "items.$.quantity": quantity } },
      { returnDocument: "after" },
    );

    return res.status(200).json({
      message: "Cart updated successfully",
      success: true,
    });
  }

  if (quantity > stock) {
    return res.status(400).json({
      message: `Only ${stock} items left in stock`,
      success: false,
    });
  }

  cart.items.push({
    product: productId,
    variant: variantId,
    quantity,
    price: itemPrice,
  });

  await cart.save();

  return res.status(200).json({
    message: "Product added to cart successfully",
    success: true,
  });
};

export const getCart = async (req, res) => {
  const user = req.user;

  let cart = await getCartDetails(user._id);

  if (!cart) {
    const newCart = await cartModel.create({ user: user._id });
    cart = {
      _id: newCart._id,
      items: [],
      totalPrice: 0,
      currency: "INR",
    };
  }

  return res.status(200).json({
    message: "Cart fetched successfully",
    success: true,
    cart,
  });
};

export const incrementCartItemQuantity = async (req, res) => {
  const { productId, variantId } = req.params;

  const product = await productModel.findOne({
    _id: productId,
    "variants._id": variantId,
  });

  if (!product) {
    return res.status(404).json({
      message: "Product or variant not found",
      success: false,
    });
  }

  const cart = await cartModel.findOne({ user: req.user._id });

  if (!cart) {
    return res.status(404).json({
      message: "Cart not found",
      success: false,
    });
  }

  const stock = await stockOfVariant(productId, variantId);

  const itemQuantityInCart =
    cart.items.find(
      (item) =>
        item.product.toString() === productId &&
        item.variant?.toString() === variantId,
    )?.quantity || 0;

  if (itemQuantityInCart + 1 > stock) {
    return res.status(400).json({
      message: `Only ${stock} items left in stock. and you already have ${itemQuantityInCart} items in your cart`,
      success: false,
    });
  }

  await cartModel.findOneAndUpdate(
    {
      user: req.user._id,
      "items.product": productId,
      "items.variant": variantId,
    },
    { $inc: { "items.$.quantity": 1 } },
    { returnDocument: "after" },
  );

  const updatedCart = await getCartDetails(req.user._id);

  return res.status(200).json({
    message: "Cart item quantity incremented successfully",
    success: true,
    cart: updatedCart,
  });
};

export const decrementCartItemQuantity = async (req, res) => {
  const { productId, variantId } = req.params;

  const cart = await cartModel.findOne({ user: req.user._id });

  if (!cart) {
    return res.status(404).json({
      message: "Cart not found",
      success: false,
    });
  }

  const itemIndex = cart.items.findIndex(
    (item) =>
      item.product.toString() === productId &&
      item.variant?.toString() === variantId,
  );

  if (itemIndex === -1) {
    return res.status(404).json({
      message: "Item not found in cart",
      success: false,
    });
  }

  if (cart.items[itemIndex].quantity <= 1) {
    cart.items.splice(itemIndex, 1);
  } else {
    cart.items[itemIndex].quantity -= 1;
  }

  await cart.save();

  const updatedCart = await getCartDetails(req.user._id);

  return res.status(200).json({
    message: "Cart item quantity decremented successfully",
    success: true,
    cart: updatedCart,
  });
};

export const removeCartItem = async (req, res) => {
  const { productId, variantId } = req.params;

  const cart = await cartModel.findOne({ user: req.user._id });

  if (!cart) {
    return res.status(404).json({
      message: "Cart not found",
      success: false,
    });
  }

  const initialLength = cart.items.length;
  cart.items = cart.items.filter(
    (item) =>
      !(
        item.product.toString() === productId &&
        item.variant?.toString() === variantId
      ),
  );

  if (cart.items.length === initialLength) {
    return res.status(404).json({
      message: "Item not found in cart",
      success: false,
    });
  }

  await cart.save();

  const updatedCart = await getCartDetails(req.user._id);

  return res.status(200).json({
    message: "Item removed from cart successfully",
    success: true,
    cart: updatedCart,
  });
};

export const createOrderController = async (req, res) => {
  try {
    const {
      addressId,
      address,
      offerCode,
      paymentMethod = "UPI",
    } = req.body;
    const allowedMethod = paymentMethod === "Card" ? "Card" : "UPI";

    const checkout = await prepareCheckoutData({
      userId: req.user._id,
      addressId,
      address,
      offerCode,
    });

    if (checkout.finalAmount < 1) {
      return res.status(400).json({
        message: "Order total must be at least 1 for online payment",
        success: false,
      });
    }

    const rzpOrder = await createOrder({
      amount: checkout.finalAmount,
      currency: checkout.cart.currency || "INR",
    });

    const snapshotItems = checkout.paymentOrderItems.map((pItem, idx) => {
      const oItem = checkout.orderItems[idx] || {};
      return {
        ...pItem,
        seller: oItem.seller,
        size: oItem.size || "",
        color: oItem.color || "",
        attributes: oItem.attributes || {},
      };
    });

    await paymentModel.create({
      user: req.user._id,
      seller: checkout.primarySeller,
      shippingAddress: checkout.shippingAddress,
      offerCode: checkout.appliedOfferCode,
      discountAmount: checkout.discountAmount,
      razorpay: {
        orderId: rzpOrder.id,
      },
      price: {
        amount: checkout.finalAmount,
        currency: checkout.cart.currency || "INR",
      },
      paymentMethod: allowedMethod,
      paymentStatus: "Pending",
      status: "pending",
      orderItems: snapshotItems,
    });

    return res.status(200).json({
      message: "Order created successfully",
      success: true,
      order: rzpOrder,
      razorpayKeyId: config.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return res.status(error.statusCode).json({
        message: error.message,
        success: false,
      });
    }
    console.log(error);
    return res.status(500).json({
      message: "Failed to create payment order",
      success: false,
    });
  }
};

export const verifyOrderController = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    const payment = await paymentModel.findOne({
      "razorpay.orderId": razorpay_order_id,
      user: req.user._id,
      status: "pending",
    });

    if (!payment) {
      return res.status(400).json({
        message: "Payment not found",
        success: false,
      });
    }

    const isPaymentValid = validatePaymentVerification(
      {
        order_id: razorpay_order_id,
        payment_id: razorpay_payment_id,
      },
      razorpay_signature,
      config.RAZORPAY_KEY_SECRET,
    );

    if (!isPaymentValid) {
      payment.status = "failed";
      payment.paymentStatus = "Failed";
      await payment.save();

      return res.status(400).json({
        message: "Payment verification failed",
        success: false,
      });
    }

    const mappedOrderItems = (payment.orderItems || []).map((item) => ({
      product: item.productId,
      variant: item.variantId,
      seller: item.seller,
      productName: item.title,
      quantity: item.quantity,
      size: item.size || "",
      color: item.color || "",
      attributes: item.attributes || {},
      unitPrice: item.price?.amount || 0,
      image: item.images?.[0]?.url || "",
    }));

    const createdOrder = await orderModel.create({
      customer: payment.user,
      seller: payment.seller || mappedOrderItems[0]?.seller,
      items: mappedOrderItems,
      totalAmount: payment.price.amount,
      discountAmount: payment.discountAmount || 0,
      offerCode: payment.offerCode,
      shippingAddress: payment.shippingAddress || "Address on file",
      orderStatus: "Confirmed",
    });

    payment.order = createdOrder._id;
    payment.status = "paid";
    payment.paymentStatus = "Paid";
    payment.transactionId = razorpay_payment_id;
    payment.paidAt = new Date();
    payment.razorpay.paymentId = razorpay_payment_id;
    payment.razorpay.signature = razorpay_signature;

    await payment.save();

    await decrementStockAndClearCart({
      items: mappedOrderItems,
      userId: payment.user,
    });

    return res.status(200).json({
      message: "Payment verified successfully",
      success: true,
      orderId: createdOrder._id,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};
