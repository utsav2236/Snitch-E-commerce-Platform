import axios from "axios";

const authApiInstance = axios.create({
  baseURL: "/api/auth",
  withCredentials: true,
});

export async function register({
  email,
  contact,
  password,
  fullname,
}) {
  const response = await authApiInstance.post("/register", {
    email,
    contact,
    password,
    fullname,
  });
  return response.data;
}

export async function registerSeller(formData) {
  const response = await authApiInstance.post("/register-seller", formData);
  return response.data;
}

export async function completeSellerRegistration(formData) {
  const response = await authApiInstance.post(
    "/seller/complete-registration",
    formData,
  );
  return response.data;
}

export async function login({ email, password }) {
  const response = await authApiInstance.post("/login", {
    email,
    password,
  });

  return response.data;
}

export async function adminLogin({ email, password }) {
  const response = await authApiInstance.post("/admin/login", {
    email,
    password,
  });

  return response.data;
}

export async function logout() {
  const response = await authApiInstance.post("/logout");

  return response.data;
}

export async function forgotPassword({ email, fullname, newPassword }) {
  const response = await authApiInstance.post("/forgot-password", {
    email,
    fullname,
    newPassword,
  });

  return response.data;
}

export async function getMe() {
  const response = await authApiInstance.get("/me");

  return response.data;
}

export async function updateProfile(profileData) {
  const response = await authApiInstance.put("/profile", profileData);

  return response.data;
}

export async function lookupPincode(pincode) {
  const response = await authApiInstance.get(`/pincode/${pincode}`);

  return response.data;
}
