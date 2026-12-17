import mongoose from "mongoose";
import userModel from "../models/user.model.js";
import productModel from "../models/product.model.js";
import categoryModel from "../models/category.model.js";
import orderModel from "../models/order.model.js";
import paymentModel from "../models/payment.model.js";
import offerModel from "../models/offer.model.js";
import reviewModel from "../models/review.model.js";
import cartModel from "../models/cart.model.js";
import wishlistModel from "../models/wishlist.model.js";
import { uploadFile } from "../services/storage.service.js";

const VALID_ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
];
const VALID_PAYMENT_STATUSES = ["Pending", "Paid", "Failed", "Refunded"];

function escapeRegex(value) {
  return value.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export const getDashboardStats = async (_req, res) => {
  try {
    const [
      totalCustomers,
      totalSellers,
      pendingSellers,
      totalProducts,
      totalCategories,
      totalOrders,
      activeOffers,
      totalReviews,
      recentOrders,
    ] = await Promise.all([
      userModel.countDocuments({ role: "buyer" }),
      userModel.countDocuments({
        role: "seller",
        sellerStatus: { $nin: ["pending", "declined"] },
      }),
      userModel.countDocuments({ role: "seller", sellerStatus: "pending" }),
      productModel.countDocuments(),
      categoryModel.countDocuments(),
      orderModel.countDocuments(),
      offerModel.countDocuments({ isActive: true }),
      reviewModel.countDocuments(),
      orderModel
        .find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("customer", "fullname email")
        .lean(),
    ]);

    let totalRevenue = 0;

    if (totalOrders > 0) {
      const revenueAgg = await orderModel.aggregate([
        { $match: { orderStatus: { $ne: "Cancelled" } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]);
      totalRevenue = revenueAgg[0]?.total || 0;
    }

    return res.status(200).json({
      success: true,
      stats: {
        totalCustomers,
        totalSellers,
        pendingSellers,
        totalProducts,
        totalCategories,
        totalOrders,
        activeOffers,
        totalReviews,
        totalRevenue,
      },
      recentOrders,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getCustomers = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = { role: "buyer" };

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ fullname: regex }, { email: regex }];
    }

    const customers = await userModel
      .find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      customers,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid customer ID" });
    }

    const user = await userModel.findById(id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "Customer not found" });
    }

    if (user.role === "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Cannot delete admin accounts" });
    }

    if (user.role !== "buyer") {
      return res
        .status(400)
        .json({ success: false, message: "User is not a customer" });
    }

    await Promise.all([
      userModel.findByIdAndDelete(id),
      cartModel.deleteMany({ user: id }),
      wishlistModel.deleteMany({ customer: id }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getSellers = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = { role: "seller" };

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ fullname: regex }, { email: regex }, { storeName: regex }];
    }

    const [sellers, productCounts] = await Promise.all([
      userModel.find(filter).select("-password").sort({ createdAt: -1 }).lean(),
      productModel.aggregate([
        { $group: { _id: "$seller", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(
      productCounts.map((entry) => [entry._id?.toString(), entry.count]),
    );

    const statusOrder = { pending: 0, approved: 1, declined: 2 };

    const enrichedSellers = sellers
      .map((seller) => ({
        ...seller,
        sellerStatus: seller.sellerStatus || "approved",
        idProof: seller.idProof || "",
        productCount: countMap.get(seller._id.toString()) || 0,
      }))
      .sort((a, b) => {
        const rankA = statusOrder[a.sellerStatus] ?? 1;
        const rankB = statusOrder[b.sellerStatus] ?? 1;
        if (rankA !== rankB) return rankA - rankB;
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });

    return res.status(200).json({
      success: true,
      sellers: enrichedSellers,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateSellerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid seller ID" });
    }

    if (status !== "approved" && status !== "declined") {
      return res.status(400).json({
        success: false,
        message: "Status must be either 'approved' or 'declined'",
      });
    }

    const seller = await userModel.findById(id).select("-password");
    if (!seller) {
      return res
        .status(404)
        .json({ success: false, message: "Seller not found" });
    }

    if (seller.role !== "seller") {
      return res
        .status(400)
        .json({ success: false, message: "User is not a seller" });
    }

    seller.sellerStatus = status;
    await seller.save();

    return res.status(200).json({
      success: true,
      message: `Seller request ${status} successfully`,
      seller: {
        ...seller.toObject(),
        sellerStatus: seller.sellerStatus,
        idProof: seller.idProof || "",
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteSeller = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid seller ID" });
    }

    const user = await userModel.findById(id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "Seller not found" });
    }

    if (user.role === "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Cannot delete admin accounts" });
    }

    if (user.role !== "seller") {
      return res
        .status(400)
        .json({ success: false, message: "User is not a seller" });
    }

    await Promise.all([
      userModel.findByIdAndDelete(id),
      productModel.deleteMany({ seller: id }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Seller deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getCategories = async (_req, res) => {
  try {
    const [categories, productCounts] = await Promise.all([
      categoryModel.find().sort({ name: 1 }).lean(),
      productModel.aggregate([
        { $match: { category: { $ne: null } } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(
      productCounts.map((entry) => [entry._id?.toString(), entry.count]),
    );

    const enrichedCategories = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(cat._id.toString()) || 0,
    }));

    return res.status(200).json({
      success: true,
      categories: enrichedCategories,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, image } = req.body;
    if (!name || !name.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Category name is required" });
    }

    const trimmedName = name.trim();
    const existing = await categoryModel.findOne({
      name: new RegExp(`^${escapeRegex(trimmedName)}$`, "i"),
    });
    if (existing) {
      return res
        .status(400)
        .json({ success: false, message: "Category already exists" });
    }

    let imageUrl = image?.trim() || undefined;
    if (req.file) {
      const uploaded = await uploadFile({
        buffer: req.file.buffer,
        fileName: req.file.originalname,
        folder: "snitch/categories",
      });
      imageUrl = uploaded.url;
    }

    const category = await categoryModel.create({
      name: trimmedName,
      image: imageUrl,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category: { ...category.toObject(), productCount: 0 },
    });
  } catch (error) {
    console.log(error);
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ success: false, message: "Category already exists" });
    }
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid category ID" });
    }

    const category = await categoryModel.findById(id);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }

    const { name, image } = req.body;
    if (name !== undefined) {
      if (!name.trim()) {
        return res
          .status(400)
          .json({ success: false, message: "Category name cannot be empty" });
      }
      const trimmedName = name.trim();
      const duplicate = await categoryModel.findOne({
        _id: { $ne: id },
        name: new RegExp(`^${escapeRegex(trimmedName)}$`, "i"),
      });
      if (duplicate) {
        return res
          .status(400)
          .json({ success: false, message: "Category name already exists" });
      }
      category.name = trimmedName;
    }

    if (req.file) {
      const uploaded = await uploadFile({
        buffer: req.file.buffer,
        fileName: req.file.originalname,
        folder: "snitch/categories",
      });
      category.image = uploaded.url;
    } else if (image !== undefined) {
      category.image = image.trim() || undefined;
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    console.log(error);
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ success: false, message: "Category name already exists" });
    }
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid category ID" });
    }

    const category = await categoryModel.findByIdAndDelete(id);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }

    await productModel.updateMany(
      { category: id },
      { $unset: { category: "" } },
    );

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getAdminProducts = async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ title: regex }, { description: regex }];
    }

    if (category && isValidId(category)) {
      filter.category = category;
    }

    const products = await productModel
      .find(filter)
      .populate("seller", "fullname storeName email")
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteAdminProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid product ID" });
    }

    const product = await productModel.findByIdAndDelete(id);
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getOrders = async (_req, res) => {
  try {
    const orders = await orderModel
      .find()
      .populate("customer", "fullname email")
      .populate("seller", "fullname storeName email")
      .populate("items.seller", "fullname storeName email")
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
              _id: payment._id,
              paymentMethod: payment.paymentMethod,
              paymentStatus: payment.paymentStatus,
              transactionId: payment.transactionId || payment.razorpay?.paymentId,
              paidAt: payment.paidAt,
              status: payment.status,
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

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus, paymentStatus } = req.body;

    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid order ID" });
    }

    if (orderStatus !== undefined && !VALID_ORDER_STATUSES.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid orderStatus. Allowed: ${VALID_ORDER_STATUSES.join(", ")}`,
      });
    }

    if (
      paymentStatus !== undefined &&
      !VALID_PAYMENT_STATUSES.includes(paymentStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: `Invalid paymentStatus. Allowed: ${VALID_PAYMENT_STATUSES.join(", ")}`,
      });
    }

    const order = await orderModel.findById(id);
    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    if (orderStatus !== undefined) {
      const previousStatus = order.orderStatus;
      if (
        (previousStatus === "Pending" || previousStatus === "Confirmed") &&
        orderStatus === "Cancelled"
      ) {
        for (const item of order.items || []) {
          if (item.product && item.variant) {
            await productModel.updateOne(
              { _id: item.product, "variants._id": item.variant },
              { $inc: { "variants.$.stock": item.quantity } },
            );
          }
        }
      }
      order.orderStatus = orderStatus;
      await order.save();
    }

    let updatedPayment = await paymentModel.findOne({ order: id });
    if (paymentStatus !== undefined && updatedPayment) {
      updatedPayment.paymentStatus = paymentStatus;
      if (paymentStatus === "Paid") {
        updatedPayment.status = "paid";
        updatedPayment.paidAt = updatedPayment.paidAt || new Date();
      } else if (paymentStatus === "Failed") {
        updatedPayment.status = "failed";
      } else if (paymentStatus === "Pending") {
        updatedPayment.status = "pending";
      }
      await updatedPayment.save();
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
      payment: updatedPayment,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getOffers = async (_req, res) => {
  try {
    const offers = await offerModel
      .find()
      .populate("admin", "fullname email")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      offers,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const createOffer = async (req, res) => {
  try {
    const {
      code,
      title,
      description,
      discountValue,
      startDate,
      endDate,
      isActive,
    } = req.body;

    if (!code || !code.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Offer code is required" });
    }
    if (!title || !title.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Offer title is required" });
    }

    const parsedDiscount = Number(discountValue);
    if (
      discountValue === undefined ||
      Number.isNaN(parsedDiscount) ||
      parsedDiscount < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Discount value must be a non-negative number",
      });
    }

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Start date and end date are required",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid date format" });
    }

    if (end <= start) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date",
      });
    }

    const normalizedCode = code.trim().toUpperCase();
    const existing = await offerModel.findOne({ code: normalizedCode });
    if (existing) {
      return res
        .status(400)
        .json({ success: false, message: "Offer code already exists" });
    }

    const offer = await offerModel.create({
      admin: req.user._id,
      code: normalizedCode,
      title: title.trim(),
      description: description?.trim(),
      discountValue: parsedDiscount,
      startDate: start,
      endDate: end,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    const populatedOffer = await offerModel
      .findById(offer._id)
      .populate("admin", "fullname email")
      .lean();

    return res.status(201).json({
      success: true,
      message: "Offer created successfully",
      offer: populatedOffer,
    });
  } catch (error) {
    console.log(error);
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ success: false, message: "Offer code already exists" });
    }
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateOffer = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid offer ID" });
    }

    const offer = await offerModel.findById(id);
    if (!offer) {
      return res
        .status(404)
        .json({ success: false, message: "Offer not found" });
    }

    const {
      code,
      title,
      description,
      discountValue,
      startDate,
      endDate,
      isActive,
    } = req.body;

    const nextStart = startDate ? new Date(startDate) : offer.startDate;
    const nextEnd = endDate ? new Date(endDate) : offer.endDate;

    if (Number.isNaN(nextStart.getTime()) || Number.isNaN(nextEnd.getTime())) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid date format" });
    }

    if (nextEnd <= nextStart) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date",
      });
    }

    if (code !== undefined) {
      const normalizedCode = code.trim().toUpperCase();
      if (!normalizedCode) {
        return res
          .status(400)
          .json({ success: false, message: "Offer code cannot be empty" });
      }
      const duplicate = await offerModel.findOne({
        _id: { $ne: id },
        code: normalizedCode,
      });
      if (duplicate) {
        return res
          .status(400)
          .json({ success: false, message: "Offer code already exists" });
      }
      offer.code = normalizedCode;
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res
          .status(400)
          .json({ success: false, message: "Offer title cannot be empty" });
      }
      offer.title = title.trim();
    }

    if (description !== undefined) {
      offer.description = description.trim();
    }

    if (discountValue !== undefined) {
      const parsedDiscount = Number(discountValue);
      if (Number.isNaN(parsedDiscount) || parsedDiscount < 0) {
        return res.status(400).json({
          success: false,
          message: "Discount value must be a non-negative number",
        });
      }
      offer.discountValue = parsedDiscount;
    }

    offer.startDate = nextStart;
    offer.endDate = nextEnd;

    if (isActive !== undefined) {
      offer.isActive = Boolean(isActive);
    }

    await offer.save();

    const populatedOffer = await offerModel
      .findById(offer._id)
      .populate("admin", "fullname email")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Offer updated successfully",
      offer: populatedOffer,
    });
  } catch (error) {
    console.log(error);
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ success: false, message: "Offer code already exists" });
    }
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const toggleOffer = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid offer ID" });
    }

    const offer = await offerModel.findById(id);
    if (!offer) {
      return res
        .status(404)
        .json({ success: false, message: "Offer not found" });
    }

    offer.isActive = !offer.isActive;
    await offer.save();

    return res.status(200).json({
      success: true,
      message: `Offer ${offer.isActive ? "activated" : "deactivated"} successfully`,
      offer,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteOffer = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid offer ID" });
    }

    const offer = await offerModel.findByIdAndDelete(id);
    if (!offer) {
      return res
        .status(404)
        .json({ success: false, message: "Offer not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Offer deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getReviews = async (_req, res) => {
  try {
    const reviews = await reviewModel
      .find()
      .populate("customer", "fullname email")
      .populate("product", "title")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid review ID" });
    }

    const review = await reviewModel.findByIdAndDelete(id);
    if (!review) {
      return res
        .status(404)
        .json({ success: false, message: "Review not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
