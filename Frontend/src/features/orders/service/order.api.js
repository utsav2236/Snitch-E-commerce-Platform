import axios from "axios";

const orderApiInstance = axios.create({
  baseURL: "/api/orders",
  withCredentials: true,
});

const offerApiInstance = axios.create({
  baseURL: "/api/offers",
  withCredentials: true,
});

const reviewApiInstance = axios.create({
  baseURL: "/api/reviews",
  withCredentials: true,
});

export async function createCodOrder({ addressId, offerCode }) {
  const response = await orderApiInstance.post("/cod", {
    addressId,
    offerCode,
  });
  return response.data;
}

export async function fetchMyOrders() {
  const response = await orderApiInstance.get("/my");
  return response.data;
}

export async function fetchOrderById(orderId) {
  const response = await orderApiInstance.get(`/${orderId}`);
  return response.data;
}

export async function cancelOrder(orderId) {
  const response = await orderApiInstance.patch(`/${orderId}/cancel`);
  return response.data;
}

export async function fetchActiveOffers() {
  const response = await offerApiInstance.get("/active");
  return response.data;
}

export const getActiveOffers = fetchActiveOffers;

export async function validateOfferCode({ code, cartTotal }) {
  const response = await offerApiInstance.post("/validate", {
    code,
    cartTotal,
  });
  return response.data;
}

export async function fetchProductReviews(productId) {
  const response = await reviewApiInstance.get(`/product/${productId}`);
  return response.data;
}

export async function submitReview({ productId, orderId, rating, comment }) {
  const response = await reviewApiInstance.post("/", {
    productId,
    orderId,
    rating,
    comment,
  });
  return response.data;
}
