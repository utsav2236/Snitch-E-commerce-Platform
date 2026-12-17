import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useCart } from "../hook/useCart";
import { useAuth } from "../../auth/hook/useAuth";
import { Link, useNavigate } from "react-router";
import { useRazorpay } from "react-razorpay";
import {
  createCodOrder,
  getActiveOffers,
  validateOfferCode,
} from "../../orders/service/order.api";
import AddressForm from "../../Shared/Components/AddressForm";

const tokens = {
  surface: "#fbf9f6",
  surfaceLow: "#f5f3f0",
  surfaceLowest: "#ffffff",
  surfaceHigh: "#eae8e5",
  surfaceHighest: "#e4e2df",
  onSurface: "#1b1c1a",
  onSurfaceVariant: "#4d463a",
  secondary: "#7A6E63",
  muted: "#B5ADA3",
  primary: "#C9A96E",
  primaryDark: "#745a27",
  outlineVariant: "#d0c5b5",
  outline: "#7f7668",
};

const Cart = () => {
  const cart = useSelector((state) => state.cart);
  const user = useSelector((state) => state.auth.user);
  const { handleUpdateProfile } = useAuth();
  const {
    handleGetCart,
    handleIncrementCartItem,
    handleDecrementCartItem,
    handleRemoveCartItem,
    handleClearCart,
    handleCreateCartOrder,
    handleVerifyCartOrder,
  } = useCart();

  const navigate = useNavigate();
  const { Razorpay } = useRazorpay();

  const [cartError, setCartError] = useState("");
  const [busyItemKey, setBusyItemKey] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [availableOffers, setAvailableOffers] = useState([]);
  const [appliedOffer, setAppliedOffer] = useState(null);
  const [promoMessage, setPromoMessage] = useState("");
  const [promoError, setPromoError] = useState("");
  const [applyingPromo, setApplyingPromo] = useState(false);

  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [modalError, setModalError] = useState("");
  const [paymentMode, setPaymentMode] = useState("ONLINE");
  const [onlineMethod, setOnlineMethod] = useState("UPI");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  useEffect(() => {
    handleGetCart().catch((err) => console.error(err));
    getActiveOffers()
      .then((res) => setAvailableOffers(res?.offers || []))
      .catch(() => setAvailableOffers([]));
  }, []);

  useEffect(() => {
    const addresses = user?.addresses || [];
    if (addresses.length === 0) {
      setSelectedAddressId(null);
      return;
    }

    const stillExists = addresses.some(
      (a) => String(a._id) === String(selectedAddressId),
    );
    if (!stillExists) {
      const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(defaultAddr?._id ? String(defaultAddr._id) : null);
    }
  }, [user?.addresses]);

  const subtotal = Number(cart?.totalPrice) || 0;
  const currency = cart?.currency || "INR";
  const discountAmount = appliedOffer
    ? Math.min(Number(appliedOffer.discountValue) || 0, subtotal)
    : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount);

  const getDisplayImage = (product, variant) => {
    if (variant?.images?.length) return variant.images[0].url;
    if (product?.images?.length) return product.images[0].url;
    return null;
  };

  const formatCurrency = (amount, curr = "INR") =>
    `${curr} ${Number(amount || 0).toLocaleString("en-IN")}`;

  const onIncrement = async (productId, variantId) => {
    const key = `${productId}-${variantId}`;
    try {
      setCartError("");
      setBusyItemKey(key);
      await handleIncrementCartItem({ productId, variantId });
    } catch (err) {
      setCartError(
        err.response?.data?.message || "Could not increase quantity.",
      );
    } finally {
      setBusyItemKey("");
    }
  };

  const onDecrement = async (productId, variantId) => {
    const key = `${productId}-${variantId}`;
    try {
      setCartError("");
      setBusyItemKey(key);
      await handleDecrementCartItem({ productId, variantId });
    } catch (err) {
      setCartError(
        err.response?.data?.message || "Could not decrease quantity.",
      );
    } finally {
      setBusyItemKey("");
    }
  };

  const onRemove = async (productId, variantId) => {
    const key = `${productId}-${variantId}`;
    try {
      setCartError("");
      setBusyItemKey(key);
      await handleRemoveCartItem({ productId, variantId });
    } catch (err) {
      setCartError(err.response?.data?.message || "Could not remove item.");
    } finally {
      setBusyItemKey("");
    }
  };

  const applyPromoCode = async (rawCode) => {
    const trimmed = String(rawCode || "").trim();
    setPromoError("");
    setPromoMessage("");

    if (!trimmed) {
      setPromoError("Please enter a promo code.");
      return;
    }

    try {
      setApplyingPromo(true);
      const res = await validateOfferCode({
        code: trimmed,
        cartTotal: subtotal,
      });
      setAppliedOffer(res.offer);
      setPromoMessage(
        `Applied ${res.offer.code} — saved ${formatCurrency(res.discountAmount, currency)}.`,
      );
    } catch (err) {
      setAppliedOffer(null);
      setPromoError(
        err.response?.data?.message || "Invalid or expired promo code.",
      );
    } finally {
      setApplyingPromo(false);
    }
  };

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    await applyPromoCode(promoInput);
  };

  const handleSelectOffer = async (offer) => {
    if (!offer?.code || appliedOffer?.code === offer.code || applyingPromo) {
      return;
    }
    const normalizedCode = String(offer.code).trim().toUpperCase();
    setPromoInput(normalizedCode);
    await applyPromoCode(normalizedCode);
  };

  const handleRemovePromo = () => {
    setAppliedOffer(null);
    setPromoInput("");
    setPromoMessage("");
    setPromoError("");
  };

  const handleAddNewAddressSubmit = async (newAddress) => {
    if (!user) return;
    try {
      setSavingAddress(true);
      setModalError("");
      const existingAddresses = user.addresses || [];
      const shouldBeDefault =
        existingAddresses.length === 0 || Boolean(newAddress.isDefault);
      const nextAddresses = existingAddresses.map((addr) =>
        shouldBeDefault ? { ...addr, isDefault: false } : addr,
      );
      nextAddresses.push({
        ...newAddress,
        isDefault: shouldBeDefault,
      });

      const updatedUser = await handleUpdateProfile({
        fullname: user.fullname,
        contact: user.contact,
        addresses: nextAddresses,
      });

      const savedList = updatedUser?.addresses || [];
      const createdAddr = savedList[savedList.length - 1];
      if (createdAddr?._id) {
        setSelectedAddressId(String(createdAddr._id));
      }
      setIsAddingAddress(false);
      setCheckoutError("");
    } catch (err) {
      setModalError(
        err.response?.data?.message || "Failed to save delivery address.",
      );
    } finally {
      setSavingAddress(false);
    }
  };

  async function handleCheckout() {
    setCheckoutError("");

    if (!selectedAddressId) {
      setCheckoutError("Please select or add a delivery address.");
      return;
    }

    const selectedAddress = (user?.addresses || []).find(
      (a) => String(a._id) === String(selectedAddressId),
    );

    if (paymentMode === "COD") {
      try {
        setPlacingOrder(true);
        const res = await createCodOrder({
          addressId: selectedAddressId,
          offerCode: appliedOffer?.code,
        });
        handleClearCart();
        navigate(`/order-success?order_id=${res.order._id}`);
      } catch (err) {
        setCheckoutError(
          err.response?.data?.message || "Failed to place COD order.",
        );
      } finally {
        setPlacingOrder(false);
      }
      return;
    }

    try {
      setPlacingOrder(true);
      const data = await handleCreateCartOrder({
        addressId: selectedAddressId,
        offerCode: appliedOffer?.code,
        paymentMethod: onlineMethod,
      });

      const rzpOrder = data.order;
      const options = {
        key: data.razorpayKeyId,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        name: "SNITCH",
        description: "SNITCH Order Checkout",
        order_id: rzpOrder.id,
        handler: async (response) => {
          try {
            const verifyRes = await handleVerifyCartOrder(response);
            if (verifyRes.success) {
              handleClearCart();
              navigate(`/order-success?order_id=${verifyRes.orderId}`);
            }
          } catch (verifyErr) {
            setCheckoutError(
              verifyErr.response?.data?.message ||
                "Payment verification failed.",
            );
          }
        },
        prefill: {
          name: selectedAddress?.fullName || user?.fullname || "",
          email: user?.email || "",
          contact: selectedAddress?.phone || user?.contact || "",
        },
        theme: {
          color: tokens.primary,
        },
      };

      const razorpayInstance = new Razorpay(options);
      razorpayInstance.open();
    } catch (err) {
      setCheckoutError(
        err.response?.data?.message || "Unable to initiate online payment.",
      );
    } finally {
      setPlacingOrder(false);
    }
  }

  if (!cart?.items?.length) {
    return (
      <div
        className="min-h-[80vh] flex flex-col items-center justify-center gap-6 px-8"
        style={{
          backgroundColor: tokens.surface,
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <p
          className="text-5xl md:text-6xl font-light leading-tight text-center"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: tokens.onSurface,
          }}
        >
          Your cart is empty.
        </p>
        <p
          className="text-[10px] uppercase tracking-[0.22em]"
          style={{ color: tokens.muted }}
        >
          Add items to get started
        </p>
        <Link
          to="/"
          className="mt-4 px-10 py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300"
          style={{
            backgroundColor: tokens.onSurface,
            color: tokens.surface,
          }}
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen pb-24 selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: tokens.surface,
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 xl:px-24 pt-12 lg:pt-20">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-start">
          <div className="w-full lg:w-[60%]">
            <div className="mb-10">
              <h1
                className="font-light leading-[1.05] mb-2"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: tokens.onSurface,
                  fontSize: "clamp(2.5rem, 5vw, 3.5rem)",
                }}
              >
                Shopping Cart
              </h1>
              <p
                className="text-[10px] uppercase tracking-[0.24em] font-medium"
                style={{ color: tokens.muted }}
              >
                {cart.items.length}{" "}
                {cart.items.length === 1 ? "item" : "items"}
              </p>
            </div>

            {cartError && (
              <div
                className="mb-6 px-4 py-3 text-xs border"
                style={{
                  color: "#ba1a1a",
                  backgroundColor: "rgba(186, 26, 26, 0.06)",
                  borderColor: "rgba(186, 26, 26, 0.25)",
                }}
              >
                {cartError}
              </div>
            )}

            <div className="flex flex-col gap-6">
              {cart.items.map((item) => {
                const product = item.product;
                const productId = product?._id;
                const variantId = item.variant;
                const itemKey = `${productId}-${variantId}`;
                const variantDetail = product?.variants || null;
                const imageUrl = getDisplayImage(product, variantDetail);

                const effectivePrice = variantDetail?.price?.amount
                  ? variantDetail.price
                  : product?.price;
                const savedPrice = item.price;
                const attributes = variantDetail?.attributes ?? {};
                const stock = variantDetail?.stock;
                const isBusy = busyItemKey === itemKey;

                return (
                  <div
                    key={itemKey}
                    className="flex gap-6 md:gap-8 p-6 md:p-8 transition-all duration-300"
                    style={{ backgroundColor: tokens.surfaceLow }}
                  >
                    <div
                      className="flex-shrink-0 overflow-hidden"
                      style={{
                        width: "clamp(100px, 15vw, 150px)",
                        aspectRatio: "4/5",
                        backgroundColor: tokens.surfaceHighest,
                      }}
                    >
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={product?.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div
                          className="w-full h-full"
                          style={{ backgroundColor: tokens.surfaceHigh }}
                        />
                      )}
                    </div>

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h2
                          className="font-light leading-tight mb-3"
                          style={{
                            fontFamily: "'Cormorant Garamond', serif",
                            fontSize: "clamp(1.2rem, 2.5vw, 1.6rem)",
                            color: tokens.onSurface,
                          }}
                        >
                          {product?.title}
                        </h2>

                        {Object.keys(attributes).length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-3">
                            {Object.entries(attributes).map(([key, val]) => (
                              <span
                                key={key}
                                className="px-3 py-1 text-[9px] uppercase tracking-[0.18em] font-medium"
                                style={{
                                  backgroundColor: tokens.primary,
                                  color: "#fff",
                                }}
                              >
                                {key}: {val}
                              </span>
                            ))}
                          </div>
                        )}

                        <p
                          className="text-[11px] uppercase tracking-[0.2em] font-medium mb-1"
                          style={{ color: tokens.onSurface }}
                        >
                          {effectivePrice
                            ? formatCurrency(
                                effectivePrice.amount,
                                effectivePrice.currency,
                              )
                            : "—"}
                        </p>

                        {stock !== undefined && (
                          <p
                            className="text-[10px] uppercase tracking-[0.15em] mb-3"
                            style={{ color: tokens.muted }}
                          >
                            {stock > 0 ? `${stock} in stock` : "Out of stock"}
                          </p>
                        )}

                        {savedPrice?.amount &&
                          effectivePrice?.amount &&
                          savedPrice.amount !== effectivePrice.amount && (
                            <p
                              className={`text-[10px] uppercase tracking-[0.15em] mb-3 font-medium ${
                                savedPrice.amount > effectivePrice.amount
                                  ? "text-green-800"
                                  : "text-red-700"
                              }`}
                            >
                              {savedPrice.amount > effectivePrice.amount
                                ? `Updated price: ${formatCurrency(effectivePrice.amount, effectivePrice.currency)} (save ${Math.abs(effectivePrice.amount - savedPrice.amount)})`
                                : `Price updated by +${Math.abs(effectivePrice.amount - savedPrice.amount)}`}
                            </p>
                          )}
                      </div>

                      <div className="flex items-center justify-between flex-wrap gap-4 pt-2">
                        <div
                          className="flex items-center"
                          style={{
                            border: `1px solid ${tokens.outlineVariant}`,
                          }}
                        >
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onDecrement(productId, variantId)}
                            className="w-9 h-9 flex items-center justify-center text-sm font-light transition-colors hover:opacity-60 cursor-pointer disabled:opacity-40"
                            style={{
                              color: tokens.onSurface,
                              borderRight: `1px solid ${tokens.outlineVariant}`,
                            }}
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span
                            className="w-10 text-center text-[11px] tracking-[0.12em] font-medium select-none"
                            style={{ color: tokens.onSurface }}
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onIncrement(productId, variantId)}
                            className="w-9 h-9 flex items-center justify-center text-sm font-light transition-colors hover:opacity-60 cursor-pointer disabled:opacity-40"
                            style={{
                              color: tokens.onSurface,
                              borderLeft: `1px solid ${tokens.outlineVariant}`,
                            }}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onRemove(productId, variantId)}
                          className="text-[10px] uppercase tracking-[0.22em] font-medium transition-all duration-200 hover:underline hover:opacity-70 cursor-pointer disabled:opacity-40"
                          style={{ color: "#ba1a1a" }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="w-full lg:w-[40%] lg:sticky lg:top-24">
            <div
              className="p-8 space-y-6"
              style={{
                backgroundColor: tokens.surfaceLowest,
                border: `1px solid ${tokens.surfaceHighest}`,
                boxShadow: "0 20px 40px rgba(27,28,26,0.04)",
              }}
            >
              <h2
                className="font-light"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: "1.75rem",
                  color: tokens.onSurface,
                }}
              >
                Checkout Summary
              </h2>

              <div
                style={{ height: 1, backgroundColor: tokens.surfaceHighest }}
              />

              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] font-medium mb-2 text-[#7A6E63]">
                  Promo Code
                </label>
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) =>
                      setPromoInput(e.target.value.toUpperCase())
                    }
                    disabled={Boolean(appliedOffer)}
                    placeholder="ENTER CODE"
                    className="flex-1 bg-transparent border-b border-[#d0c5b5] py-2 text-xs uppercase outline-none focus:border-[#C9A96E]"
                  />
                  {appliedOffer ? (
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="px-4 py-2 text-[10px] uppercase tracking-[0.18em] border border-[#e4e2df] text-[#ba1a1a] cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={applyingPromo}
                      className="px-4 py-2 text-[10px] uppercase tracking-[0.18em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {applyingPromo ? "..." : "Apply"}
                    </button>
                  )}
                </form>
                {promoError && (
                  <p className="mt-2 text-[11px] text-[#ba1a1a]">{promoError}</p>
                )}
                {promoMessage && (
                  <p className="mt-2 text-[11px] text-[#745a27]">
                    {promoMessage}
                  </p>
                )}

                {availableOffers.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <span className="block text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                      Available Offers
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {availableOffers.map((offer) => {
                        const isApplied = appliedOffer?.code === offer.code;
                        const discountText = `${currency} ${Number(
                          offer.discountValue || 0,
                        ).toLocaleString("en-IN")} OFF`;

                        return (
                          <button
                            key={offer._id || offer.code}
                            type="button"
                            disabled={applyingPromo}
                            onClick={() => handleSelectOffer(offer)}
                            className={`inline-flex flex-wrap items-center gap-1.5 px-3 py-1.5 text-[10px] tracking-[0.12em] border transition-colors cursor-pointer disabled:opacity-50 ${
                              isApplied
                                ? "border-[#C9A96E] bg-[#f5f3f0] text-[#1b1c1a] font-medium"
                                : "border-[#e4e2df] text-[#7A6E63] hover:border-[#d0c5b5]"
                            }`}
                          >
                            <span className="uppercase font-medium text-[#1b1c1a]">
                              {offer.code}
                            </span>
                            {offer.title && (
                              <span className="text-[#7A6E63]">
                                · {offer.title}
                              </span>
                            )}
                            <span className="uppercase text-[#745a27]">
                              · {discountText}
                            </span>
                            {isApplied && (
                              <span
                                className="px-1.5 py-0.5 text-[8px] uppercase tracking-[0.14em]"
                                style={{
                                  backgroundColor: "rgba(201, 169, 110, 0.2)",
                                  color: "#745a27",
                                }}
                              >
                                Applied
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Shipping Details
                  </span>
                  <Link
                    to="/profile"
                    className="text-[10px] uppercase tracking-[0.14em] underline text-[#745a27]"
                  >
                    Manage Saved
                  </Link>
                </div>

                {user?.addresses?.length > 0 ? (
                  <div className="space-y-2.5">
                    {user.addresses.map((addr, i) => {
                      const addrId = addr._id ? String(addr._id) : String(i);
                      const isSelected = String(selectedAddressId) === addrId;

                      return (
                        <button
                          key={addrId}
                          type="button"
                          onClick={() => {
                            setSelectedAddressId(addrId);
                            if (checkoutError) setCheckoutError("");
                          }}
                          className={`w-full text-left p-3.5 border transition-colors cursor-pointer ${
                            isSelected
                              ? "border-[#C9A96E] bg-[#f5f3f0]"
                              : "border-[#e4e2df] bg-[#fbf9f6] hover:border-[#d0c5b5]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-xs font-medium text-[#1b1c1a] truncate">
                                {addr.fullName}
                              </span>
                              {addr.isDefault && (
                                <span
                                  className="px-1.5 py-0.5 text-[8px] uppercase tracking-[0.14em] shrink-0"
                                  style={{
                                    backgroundColor: "rgba(201, 169, 110, 0.2)",
                                    color: "#745a27",
                                  }}
                                >
                                  Default
                                </span>
                              )}
                            </div>
                            {isSelected && (
                              <span className="text-[10px] uppercase tracking-[0.14em] text-[#745a27] font-medium shrink-0">
                                ✓ Selected
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#4d463a] mb-0.5">
                            {addr.phone}
                          </p>
                          <p className="text-[11px] text-[#7A6E63] leading-relaxed">
                            {addr.street}, {addr.city}, {addr.state} -{" "}
                            {addr.pincode}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 border border-dashed border-[#d0c5b5] bg-[#fbf9f6] text-center">
                    <p className="text-xs text-[#7A6E63]">
                      No saved shipping addresses yet.
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setModalError("");
                    setIsAddingAddress(true);
                  }}
                  className="w-full py-2.5 px-4 text-[10px] uppercase tracking-[0.18em] font-medium border border-[#d0c5b5] bg-[#ffffff] text-[#1b1c1a] hover:border-[#C9A96E] hover:bg-[#f5f3f0] transition-colors cursor-pointer"
                >
                  + Add New Address
                </button>
              </div>

              <div className="space-y-3">
                <label className="block text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                  Payment Method
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMode("ONLINE")}
                    className={`py-2.5 px-3 text-[10px] uppercase tracking-[0.16em] border transition-colors cursor-pointer ${
                      paymentMode === "ONLINE"
                        ? "border-[#1b1c1a] bg-[#1b1c1a] text-[#fbf9f6]"
                        : "border-[#e4e2df] text-[#4d463a]"
                    }`}
                  >
                    Online (Razorpay)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMode("COD")}
                    className={`py-2.5 px-3 text-[10px] uppercase tracking-[0.16em] border transition-colors cursor-pointer ${
                      paymentMode === "COD"
                        ? "border-[#1b1c1a] bg-[#1b1c1a] text-[#fbf9f6]"
                        : "border-[#e4e2df] text-[#4d463a]"
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>

                {paymentMode === "ONLINE" && (
                  <div className="flex gap-3 pt-1">
                    {["UPI", "Card"].map((method) => (
                      <label
                        key={method}
                        className="flex items-center gap-2 text-xs text-[#4d463a] cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="onlineMethod"
                          checked={onlineMethod === method}
                          onChange={() => setOnlineMethod(method)}
                        />
                        <span>{method}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div
                style={{ height: 1, backgroundColor: tokens.surfaceHighest }}
              />

              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-baseline">
                  <span
                    className="text-[10px] uppercase tracking-[0.18em]"
                    style={{ color: tokens.secondary }}
                  >
                    Subtotal
                  </span>
                  <span
                    className="text-xs font-medium"
                    style={{ color: tokens.onSurface }}
                  >
                    {formatCurrency(subtotal, currency)}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between items-baseline">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#745a27]">
                      Discount ({appliedOffer.code})
                    </span>
                    <span className="text-xs font-medium text-[#745a27]">
                      - {formatCurrency(discountAmount, currency)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between items-baseline">
                  <span
                    className="text-[10px] uppercase tracking-[0.18em]"
                    style={{ color: tokens.secondary }}
                  >
                    Shipping
                  </span>
                  <span
                    className="text-[10px] uppercase tracking-[0.1em]"
                    style={{
                      color: subtotal >= 15000 ? "#5a7a5a" : tokens.muted,
                    }}
                  >
                    {subtotal >= 15000
                      ? "Complimentary"
                      : "Complimentary over INR 15,000"}
                  </span>
                </div>
              </div>

              <div
                style={{ height: 1, backgroundColor: tokens.surfaceHighest }}
              />

              <div className="flex justify-between items-baseline">
                <span
                  className="text-[10px] uppercase tracking-[0.22em] font-medium"
                  style={{ color: tokens.onSurface }}
                >
                  Total
                </span>
                <span
                  className="text-base uppercase tracking-[0.18em] font-medium"
                  style={{ color: tokens.onSurface }}
                >
                  {formatCurrency(grandTotal, currency)}
                </span>
              </div>

              {checkoutError && (
                <div
                  className="px-4 py-3 text-xs border space-y-2"
                  style={{
                    color: "#ba1a1a",
                    backgroundColor: "rgba(186, 26, 26, 0.06)",
                    borderColor: "rgba(186, 26, 26, 0.25)",
                  }}
                >
                  <p>{checkoutError}</p>
                  <Link
                    to="/profile"
                    className="inline-block text-[10px] uppercase tracking-[0.16em] underline text-[#745a27]"
                  >
                    Edit saved addresses in Profile
                  </Link>
                </div>
              )}

              <button
                type="button"
                disabled={placingOrder}
                onClick={handleCheckout}
                className="w-full py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300 cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: tokens.onSurface,
                  color: tokens.surface,
                }}
              >
                {placingOrder
                  ? "Processing..."
                  : paymentMode === "COD"
                    ? "Place COD Order"
                    : "Proceed to Pay"}
              </button>

              <button
                type="button"
                onClick={() => navigate("/")}
                className="w-full py-3.5 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300 cursor-pointer"
                style={{
                  backgroundColor: "transparent",
                  border: `1px solid ${tokens.outlineVariant}`,
                  color: tokens.onSurface,
                }}
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>

      {isAddingAddress && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1b1c1a]/50 px-4 py-8"
          onClick={() => {
            if (!savingAddress) setIsAddingAddress(false);
          }}
        >
          <div
            className="w-full max-w-lg bg-[#ffffff] border border-[#e4e2df] p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e4e2df]">
              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.22em] font-medium mb-1"
                  style={{ color: "#C9A96E" }}
                >
                  Verified Delivery
                </p>
                <h3
                  className="text-2xl font-light"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    color: "#1b1c1a",
                  }}
                >
                  Add New Address
                </h3>
              </div>
              <button
                type="button"
                disabled={savingAddress}
                onClick={() => setIsAddingAddress(false)}
                className="px-3 py-1 text-[10px] uppercase tracking-[0.18em] border border-[#e4e2df] text-[#7A6E63] hover:text-[#1b1c1a] cursor-pointer disabled:opacity-50"
              >
                Close
              </button>
            </div>

            {modalError && (
              <div
                className="px-4 py-3 text-xs border"
                style={{
                  color: "#ba1a1a",
                  backgroundColor: "rgba(186, 26, 26, 0.06)",
                  borderColor: "rgba(186, 26, 26, 0.25)",
                }}
              >
                {modalError}
              </div>
            )}

            <AddressForm
              submitLabel="Save & Deliver Here"
              showDefaultCheckbox={true}
              defaultChecked={!(user?.addresses?.length > 0)}
              submitting={savingAddress}
              onSubmit={handleAddNewAddressSubmit}
              onCancel={() => setIsAddingAddress(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
