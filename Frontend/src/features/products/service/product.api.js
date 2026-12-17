import axios from "axios";

const productApiInstance = axios.create({
  baseURL: "/api/products",
  withCredentials: true,
});

export async function createProduct(formData) {
  const response = await productApiInstance.post("/", formData);

  return response.data;
}

export async function getSellerProduct() {
  const response = await productApiInstance.get("/seller");
  return response.data;
}

export async function getSellerSummary() {
  const response = await productApiInstance.get("/seller/summary");
  return response.data;
}

export async function getAllProducts({ search = "", category = "" } = {}) {
  const params = {};
  if (search && search.trim()) params.search = search.trim();
  if (category) params.category = category;
  const response = await productApiInstance.get("/", { params });
  return response.data;
}

export async function getPublicCategories() {
  const response = await axios.get("/api/categories", {
    withCredentials: true,
  });
  return response.data;
}

export async function getProductById(productId) {
  const response = await productApiInstance.get(`/detail/${productId}`);
  return response.data;
}

export async function updateProduct(productId, payload) {
  const response = await productApiInstance.put(`/${productId}`, payload);
  return response.data;
}

export async function deleteProduct(productId) {
  const response = await productApiInstance.delete(`/${productId}`);
  return response.data;
}

export async function addProductVariant(productId, newProductVariant) {
  const formData = new FormData();

  (newProductVariant.images || []).forEach((image) => {
    if (image?.file) {
      formData.append("images", image.file);
    }
  });

  formData.append("stock", newProductVariant.stock ?? 0);

  if (
    newProductVariant.price !== undefined &&
    newProductVariant.price !== null &&
    newProductVariant.price !== "" &&
    !Number.isNaN(Number(newProductVariant.price))
  ) {
    formData.append("priceAmount", Number(newProductVariant.price));
  }

  if (newProductVariant.priceCurrency) {
    formData.append("priceCurrency", newProductVariant.priceCurrency);
  }

  formData.append("attributes", JSON.stringify(newProductVariant.attributes || {}));

  const response = await productApiInstance.post(
    `/${productId}/variants`,
    formData,
  );

  return response.data;
}

export async function updateVariantStock(productId, variantId, stock) {
  const response = await productApiInstance.patch(
    `/${productId}/variants/${variantId}/stock`,
    { stock },
  );
  return response.data;
}

export async function deleteProductVariant(productId, variantId) {
  const response = await productApiInstance.delete(
    `/${productId}/variants/${variantId}`,
  );
  return response.data;
}
