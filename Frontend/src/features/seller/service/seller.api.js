import axios from "axios";

const sellerOrderApiInstance = axios.create({
  baseURL: "/api/orders",
  withCredentials: true,
});

export async function fetchSellerOrders() {
  const response = await sellerOrderApiInstance.get("/seller");
  return response.data;
}
