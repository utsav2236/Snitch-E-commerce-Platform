import {
  createProduct,
  getSellerProduct,
  getSellerSummary,
  getAllProducts,
  getPublicCategories,
  getProductById,
  updateProduct,
  deleteProduct,
  addProductVariant,
  updateVariantStock,
  deleteProductVariant,
} from "../service/product.api";

import { useDispatch } from "react-redux";
import { setSellerProducts, setProducts } from "../state/product.slice";

export const useProduct = () => {
  const dispatch = useDispatch();

  async function handleCreateProduct(formData) {
    const data = await createProduct(formData);
    return data.product;
  }

  async function handleGetSellerProducts() {
    const data = await getSellerProduct();
    dispatch(setSellerProducts(data.products));
    return data.products;
  }

  async function handleGetSellerSummary() {
    const data = await getSellerSummary();
    return data.summary;
  }

  async function handleGetAllProducts(filters = {}) {
    const data = await getAllProducts(filters);
    dispatch(setProducts(data.products));
    return data.products;
  }

  async function handleGetCategories() {
    const data = await getPublicCategories();
    return data.categories || [];
  }

  async function handleGetProductById(productId) {
    const data = await getProductById(productId);
    return data.product;
  }

  async function handleUpdateProduct(productId, payload) {
    const data = await updateProduct(productId, payload);
    return data.product;
  }

  async function handleDeleteProduct(productId) {
    const data = await deleteProduct(productId);
    return data;
  }

  async function handleAddProductVariant(productId, newProductVariant) {
    const data = await addProductVariant(productId, newProductVariant);
    return data;
  }

  async function handleUpdateVariantStock(productId, variantId, stock) {
    const data = await updateVariantStock(productId, variantId, stock);
    return data.product;
  }

  async function handleDeleteProductVariant(productId, variantId) {
    const data = await deleteProductVariant(productId, variantId);
    return data.product;
  }

  return {
    handleCreateProduct,
    handleGetSellerProducts,
    handleGetSellerSummary,
    handleGetAllProducts,
    handleGetCategories,
    handleGetProductById,
    handleUpdateProduct,
    handleDeleteProduct,
    handleAddProductVariant,
    handleUpdateVariantStock,
    handleDeleteProductVariant,
  };
};
