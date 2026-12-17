import mongoose from "mongoose";
import productModel from "../models/product.model.js";
import orderModel from "../models/order.model.js";
import { uploadFile } from "../services/storage.service.js";

export const createProduct = async (req, res) => {
  const { title, description, priceAmount, priceCurrency, category } = req.body;
  const seller = req.user;

  const images = await Promise.all(
    (req.files || []).map(async (file) => {
      return await uploadFile({
        buffer: file.buffer,
        fileName: file.originalname,
      });
    }),
  );

  const productData = {
    title,
    description,
    price: {
      amount: priceAmount,
      currency: priceCurrency || "INR",
    },
    images,
    seller: seller._id,
  };

  if (category) {
    productData.category = category;
  }

  const product = await productModel.create(productData);
  res.status(201).json({
    message: "Product created successfully",
    success: true,
    product,
  });
};

export async function getSellerProducts(req, res) {
  const seller = req.user;

  const products = await productModel
    .find({ seller: seller._id })
    .populate("category", "name")
    .sort({ createdAt: -1 });
  res.status(200).json({
    message: "Products fetched successfully",
    success: true,
    products,
  });
}

export async function getSellerSummary(req, res) {
  try {
    const sellerId = req.user._id;
    const [products, orders] = await Promise.all([
      productModel.find({ seller: sellerId }).select("variants").lean(),
      orderModel
        .find({
          $or: [{ seller: sellerId }, { "items.seller": sellerId }],
        })
        .select("seller items orderStatus")
        .lean(),
    ]);

    const totalProducts = products.length;
    let totalVariants = 0;
    let lowStockCount = 0;

    for (const product of products) {
      const variants = product.variants || [];
      totalVariants += variants.length;
      lowStockCount += variants.filter((v) => (Number(v.stock) || 0) <= 5).length;
    }

    const totalOrders = orders.length;
    let totalRevenue = 0;

    for (const order of orders) {
      if (order.orderStatus === "Cancelled") continue;
      for (const item of order.items || []) {
        const itemSellerId = item.seller?.toString() || order.seller?.toString();
        if (itemSellerId === sellerId.toString()) {
          totalRevenue += (Number(item.unitPrice) || 0) * (Number(item.quantity) || 0);
        }
      }
    }

    return res.status(200).json({
      success: true,
      summary: {
        totalProducts,
        totalVariants,
        lowStockCount,
        totalOrders,
        totalRevenue,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function getAllProducts(req, res) {
  const { search, category } = req.query;
  const filter = {};

  if (search && search.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: escapedSearch, $options: "i" } },
      { description: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  if (category && mongoose.Types.ObjectId.isValid(category)) {
    filter.category = category;
  }

  const products = await productModel
    .find(filter)
    .populate("category", "name")
    .populate("seller", "fullname storeName");

  return res.status(200).json({
    message: "Products fetched Successfully",
    success: true,
    products,
  });
}

export async function getProductDetails(req, res) {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      message: "Invalid product ID",
      success: false,
    });
  }

  const product = await productModel
    .findById(id)
    .populate("category", "name")
    .populate("seller", "fullname storeName");

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
      success: false,
    });
  }

  return res.status(200).json({
    message: "Product details fetched successfully",
    success: true,
    product,
  });
}

export async function addProductVariant(req, res) {
  const productId = req.params.productId;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return res.status(400).json({
      message: "Invalid product ID",
      success: false,
    });
  }

  const product = await productModel.findOne({
    _id: productId,
    seller: req.user._id,
  });

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
      success: false,
    });
  }

  const files = req.files;
  const images = [];
  if (files && files.length > 0) {
    const uploadedImages = await Promise.all(
      files.map(async (file) => {
        return await uploadFile({
          buffer: file.buffer,
          fileName: file.originalname,
        });
      }),
    );
    images.push(...uploadedImages);
  }

  let attributes = {};
  try {
    attributes = JSON.parse(req.body.attributes || "{}");
  } catch {
    return res.status(400).json({
      message: "Invalid attributes format",
      success: false,
    });
  }

  const rawStock = req.body.stock;
  const parsedStock =
    rawStock === undefined || rawStock === "" ? 0 : Number(rawStock);
  if (!Number.isFinite(parsedStock) || parsedStock < 0) {
    return res.status(400).json({
      message: "Stock must be a non-negative number",
      success: false,
    });
  }

  let finalPriceAmount = product.price.amount;
  if (
    req.body.priceAmount !== undefined &&
    req.body.priceAmount !== null &&
    req.body.priceAmount !== ""
  ) {
    const parsedPrice = Number(req.body.priceAmount);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        message: "Variant price must be a non-negative number",
        success: false,
      });
    }
    finalPriceAmount = parsedPrice;
  }

  product.variants.push({
    images,
    price: {
      amount: finalPriceAmount,
      currency: req.body.priceCurrency || product.price.currency,
    },
    stock: parsedStock,
    attributes,
  });

  await product.save();
  await product.populate("category", "name");

  return res.status(200).json({
    message: "Product variant added successfully",
    success: true,
    product,
  });
}

export async function updateProduct(req, res) {
  const { id } = req.params;
  const { title, description, priceAmount, priceCurrency, category } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      message: "Invalid product ID",
      success: false,
    });
  }

  const product = await productModel.findOne({
    _id: id,
    seller: req.user._id,
  });

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
      success: false,
    });
  }

  if (title !== undefined) product.title = title;
  if (description !== undefined) product.description = description;
  if (priceAmount !== undefined) {
    const parsedPrice = Number(priceAmount);
    if (
      priceAmount === "" ||
      priceAmount === null ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0
    ) {
      return res.status(400).json({
        message: "Price amount must be a non-negative number",
        success: false,
      });
    }
    product.price.amount = parsedPrice;
  }
  if (priceCurrency !== undefined) product.price.currency = priceCurrency;
  if (category !== undefined) {
    if (category && !mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({
        message: "Invalid category ID",
        success: false,
      });
    }
    product.category = category || undefined;
  }

  await product.save();
  await product.populate("category", "name");

  return res.status(200).json({
    message: "Product updated successfully",
    success: true,
    product,
  });
}

export async function deleteProduct(req, res) {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      message: "Invalid product ID",
      success: false,
    });
  }

  const product = await productModel.findOneAndDelete({
    _id: id,
    seller: req.user._id,
  });

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
      success: false,
    });
  }

  return res.status(200).json({
    message: "Product deleted successfully",
    success: true,
  });
}

export async function updateVariantStock(req, res) {
  const { productId, variantId } = req.params;
  const { stock } = req.body;

  if (
    !mongoose.Types.ObjectId.isValid(productId) ||
    !mongoose.Types.ObjectId.isValid(variantId)
  ) {
    return res.status(400).json({
      message: "Invalid product or variant ID",
      success: false,
    });
  }

  const parsedStock = Number(stock);
  if (stock === undefined || Number.isNaN(parsedStock) || parsedStock < 0) {
    return res.status(400).json({
      message: "Stock must be a non-negative number",
      success: false,
    });
  }

  const product = await productModel.findOne({
    _id: productId,
    seller: req.user._id,
  });

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
      success: false,
    });
  }

  const variant = product.variants.id(variantId);
  if (!variant) {
    return res.status(404).json({
      message: "Variant not found",
      success: false,
    });
  }

  variant.stock = parsedStock;
  await product.save();
  await product.populate("category", "name");

  return res.status(200).json({
    message: "Variant stock updated successfully",
    success: true,
    product,
  });
}

export async function deleteProductVariant(req, res) {
  const { productId, variantId } = req.params;

  if (
    !mongoose.Types.ObjectId.isValid(productId) ||
    !mongoose.Types.ObjectId.isValid(variantId)
  ) {
    return res.status(400).json({
      message: "Invalid product or variant ID",
      success: false,
    });
  }

  const product = await productModel.findOne({
    _id: productId,
    seller: req.user._id,
  });

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
      success: false,
    });
  }

  const variant = product.variants.id(variantId);
  if (!variant) {
    return res.status(404).json({
      message: "Variant not found",
      success: false,
    });
  }

  product.variants.pull({ _id: variantId });
  await product.save();
  await product.populate("category", "name");

  return res.status(200).json({
    message: "Variant deleted successfully",
    success: true,
    product,
  });
}
