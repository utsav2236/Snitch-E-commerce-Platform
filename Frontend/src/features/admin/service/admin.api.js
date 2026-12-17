import axios from "axios";

const adminApiInstance = axios.create({
  baseURL: "/api/admin",
  withCredentials: true,
});

export async function fetchDashboard() {
  const response = await adminApiInstance.get("/dashboard");
  return response.data;
}

export async function fetchCustomers(search = "") {
  const response = await adminApiInstance.get("/customers", {
    params: search ? { search } : {},
  });
  return response.data;
}

export async function deleteCustomer(id) {
  const response = await adminApiInstance.delete(`/customers/${id}`);
  return response.data;
}

export async function fetchSellers(search = "") {
  const response = await adminApiInstance.get("/sellers", {
    params: search ? { search } : {},
  });
  return response.data;
}

export async function updateSellerStatus(sellerId, status) {
  const response = await adminApiInstance.patch(
    `/sellers/${sellerId}/status`,
    { status },
  );
  return response.data;
}

export async function deleteSeller(id) {
  const response = await adminApiInstance.delete(`/sellers/${id}`);
  return response.data;
}

export async function fetchCategories() {
  const response = await adminApiInstance.get("/categories");
  return response.data;
}

export async function createCategory(data) {
  const response = await adminApiInstance.post("/categories", data);
  return response.data;
}

export async function updateCategory(id, data) {
  const response = await adminApiInstance.put(`/categories/${id}`, data);
  return response.data;
}

export async function deleteCategory(id) {
  const response = await adminApiInstance.delete(`/categories/${id}`);
  return response.data;
}

export async function fetchAdminProducts({ search = "", category = "" } = {}) {
  const params = {};
  if (search) params.search = search;
  if (category) params.category = category;
  const response = await adminApiInstance.get("/products", { params });
  return response.data;
}

export async function deleteAdminProduct(id) {
  const response = await adminApiInstance.delete(`/products/${id}`);
  return response.data;
}

export async function fetchOrders() {
  const response = await adminApiInstance.get("/orders");
  return response.data;
}

export async function updateOrderStatus(id, { orderStatus, paymentStatus }) {
  const payload = {};
  if (orderStatus !== undefined) payload.orderStatus = orderStatus;
  if (paymentStatus !== undefined) payload.paymentStatus = paymentStatus;
  const response = await adminApiInstance.patch(`/orders/${id}/status`, payload);
  return response.data;
}

export async function fetchOffers() {
  const response = await adminApiInstance.get("/offers");
  return response.data;
}

export async function createOffer(data) {
  const response = await adminApiInstance.post("/offers", data);
  return response.data;
}

export async function updateOffer(id, data) {
  const response = await adminApiInstance.put(`/offers/${id}`, data);
  return response.data;
}

export async function toggleOffer(id) {
  const response = await adminApiInstance.patch(`/offers/${id}/toggle`);
  return response.data;
}

export async function deleteOffer(id) {
  const response = await adminApiInstance.delete(`/offers/${id}`);
  return response.data;
}

export async function fetchReviews() {
  const response = await adminApiInstance.get("/reviews");
  return response.data;
}

export async function deleteReview(id) {
  const response = await adminApiInstance.delete(`/reviews/${id}`);
  return response.data;
}
