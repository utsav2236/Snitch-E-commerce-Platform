import { setError, setLoading, setUser } from "../state/auth.slice";
import {
  register,
  registerSeller,
  completeSellerRegistration,
  login,
  adminLogin,
  logout,
  getMe,
  updateProfile,
} from "../service/auth.api";

import { useDispatch } from "react-redux";

export const useAuth = () => {
  const dispatch = useDispatch();

  async function handleRegister({ email, contact, password, fullname }) {
    const data = await register({
      email,
      contact,
      password,
      fullname,
    });

    dispatch(setUser(data.user));
    return data.user;
  }

  async function handleRegisterSeller(formData) {
    const data = await registerSeller(formData);
    return data;
  }

  async function handleCompleteSellerRegistration(formData) {
    const data = await completeSellerRegistration(formData);
    dispatch(setUser(null));
    return data;
  }

  async function handleLogin({ email, password }) {
    const data = await login({ email, password });
    dispatch(setUser(data.user));
    return {
      ...data.user,
      needsIdProof: Boolean(data.needsIdProof),
    };
  }

  async function handleAdminLogin({ email, password }) {
    const data = await adminLogin({ email, password });
    dispatch(setUser(data.user));
    return data.user;
  }

  async function handleLogout() {
    try {
      await logout();
    } finally {
      dispatch(setUser(null));
    }
  }

  async function handleGetMe() {
    try {
      dispatch(setLoading(true));
      const data = await getMe();
      dispatch(setUser(data.user));
    } catch (err) {
      console.log(err);
    } finally {
      dispatch(setLoading(false));
    }
  }

  async function handleUpdateProfile(profileData) {
    const data = await updateProfile(profileData);
    dispatch(setUser(data.user));
    return data.user;
  }

  return {
    handleRegister,
    handleRegisterSeller,
    handleCompleteSellerRegistration,
    handleLogin,
    handleAdminLogin,
    handleLogout,
    handleGetMe,
    handleUpdateProfile,
  };
};
