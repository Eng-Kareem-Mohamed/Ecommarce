"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faBookmark,
  faCheckCircle,
  faCreditCard,
  faInfoCircle,
  faLocationDot,
  faLock,
  faMoneyBillWave,
  faPlus,
  faReceipt,
  faRotateLeft,
  faShieldHalved,
  faSpinner,
  faTruck,
} from "@fortawesome/free-solid-svg-icons";
import {
  addAddress,
  createCashOrder,
  createCheckoutSession,
  getAddressById,
  getAddresses,
} from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { FeaturesBar } from "@/components/FeaturesBar";
import type { UserAddress } from "@/types/api";

const shippingSchema = z.object({
  city: z.string().trim().min(2, "Please enter your delivery city"),
  details: z
    .string()
    .trim()
    .min(5, "Please provide full street, building, and apartment details"),
  phone: z
    .string()
    .trim()
    .regex(
      /^01[0125][0-9]{8}$/,
      "Enter a valid 11-digit Egyptian mobile number (e.g. 01012345678)"
    ),
});

export default function CheckoutPage() {
  const router = useRouter();
  const { token, user, isAuthenticated } = useAuth();
  const {
    cart,
    cartId,
    numOfCartItems,
    totalCartPrice,
    totalAfterDiscount,
    isLoading: cartLoading,
    refreshCart,
  } = useCart();

  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [loadedAddressToken, setLoadedAddressToken] = useState<string | null>(null);
  const loadingAddresses = Boolean(token) && loadedAddressToken !== token;

  const [city, setCity] = useState("");
  const [details, setDetails] = useState("");
  const [phone, setPhone] = useState(() => user?.phone || "");
  const [saveNewAddress, setSaveNewAddress] = useState(false);
  const [addressLabel, setAddressLabel] = useState("Home");

  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card">("cash");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    getAddresses(token)
      .then((res) => {
        if (!active) return;
        const list = res.data || [];
        setSavedAddresses(list);
        if (list.length > 0) {
          const first = list[0];
          setSelectedAddressId(first._id);
          setCity(first.city || "");
          setDetails(first.details || "");
          setPhone(first.phone || "");
        } else if (user?.phone) {
          setPhone((prev) => prev || user.phone || "");
        }
      })
      .catch(() => {
        if (active) setSavedAddresses([]);
      })
      .finally(() => {
        if (active) setLoadedAddressToken(token);
      });
    return () => {
      active = false;
    };
  }, [token, user?.phone]);

  async function handleSelectAddress(addr: UserAddress) {
    setSelectedAddressId(addr._id);
    setCity(addr.city || "");
    setDetails(addr.details || "");
    setPhone(addr.phone || "");
    setFieldErrors({});
    setSaveNewAddress(false);

    if (token) {
      try {
        const fresh = await getAddressById(token, addr._id);
        if (fresh?.data) {
          setCity(fresh.data.city || addr.city);
          setDetails(fresh.data.details || addr.details);
          setPhone(fresh.data.phone || addr.phone);
        }
      } catch {
        // Fallback silently to cached address entry
      }
    }
  }

  function handleUseDifferentAddress() {
    setSelectedAddressId(null);
    setCity("");
    setDetails("");
    setPhone(user?.phone || "");
    setFieldErrors({});
  }

  const items = cart?.products || [];
  const hasDiscountedTotal =
    typeof totalAfterDiscount === "number" &&
    totalAfterDiscount > 0 &&
    totalAfterDiscount < totalCartPrice;
  const effectiveSubtotal = hasDiscountedTotal ? totalAfterDiscount! : totalCartPrice;
  const freeShipping = effectiveSubtotal >= 500;
  const shippingCost = items.length === 0 || freeShipping ? 0 : 50;
  const grandTotal = effectiveSubtotal + shippingCost;

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !cartId) {
      toast.error("Your cart session is unavailable. Please refresh your cart.");
      return;
    }

    const parsed = shippingSchema.safeParse({ city, details, phone });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "form");
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      toast.error("Please review your shipping details");
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const shippingAddress = parsed.data;

      if (!selectedAddressId && saveNewAddress) {
        try {
          await addAddress(token, {
            name: addressLabel.trim() || "Home",
            city: shippingAddress.city,
            details: shippingAddress.details,
            phone: shippingAddress.phone,
          });
        } catch {
          // Non-blocking: order placement still continues if address save fails
        }
      }

      if (paymentMethod === "cash") {
        await createCashOrder(token, cartId, shippingAddress);
        await refreshCart();
        toast.success("Order placed successfully with Cash on Delivery!");
        router.push("/orders");
      } else {
        const origin =
          typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
        const sessionRes = await createCheckoutSession(
          token,
          cartId,
          shippingAddress,
          origin
        );
        const redirectUrl = sessionRes?.session?.url;
        if (!redirectUrl) {
          throw new Error("Stripe checkout URL was not returned");
        }
        toast.success("Redirecting to secure Stripe checkout...");
        window.location.href = redirectUrl;
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to complete checkout"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f9fafb]">
      <div className="container-fresh py-8 md:py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-primary-600 transition-colors">
            Home
          </Link>
          <span className="text-gray-300">/</span>
          <Link href="/cart" className="hover:text-primary-600 transition-colors">
            Cart
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-[#101828] font-medium">Checkout</span>
        </nav>

        {/* Title Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div
              className="size-12 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
              }}
            >
              <FontAwesomeIcon icon={faReceipt} className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#101828]">
                Complete Your Order
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Review your items and complete your purchase
              </p>
            </div>
          </div>

          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5" />
            <span>Back to Cart</span>
          </Link>
        </div>

        {/* Auth or Empty Check */}
        {!isAuthenticated ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-xs max-w-xl mx-auto space-y-4">
            <h2 className="text-xl font-bold text-[#101828]">
              Sign in required for checkout
            </h2>
            <p className="text-sm text-gray-500">
              Please sign in to place your order and choose your payment method.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
            >
              Sign In
            </Link>
          </div>
        ) : !cartLoading && items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-xs max-w-xl mx-auto space-y-4">
            <h2 className="text-xl font-bold text-[#101828]">
              Your cart is currently empty
            </h2>
            <p className="text-sm text-gray-500">
              Add items to your cart before proceeding to checkout.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link
                href="/products"
                className="px-6 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors"
              >
                Shop Products
              </Link>
              <Link
                href="/orders"
                className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors"
              >
                View My Orders
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handlePlaceOrder}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left Forms Column */}
            <div className="lg:col-span-8 space-y-6">
              {/* 1. Shipping Address Card */}
              <div className="rounded-2xl bg-white border border-gray-100 shadow-xs overflow-hidden">
                <div
                  className="px-6 py-4 text-white flex items-center gap-3"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
                  }}
                >
                  <div className="size-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                    <FontAwesomeIcon icon={faLocationDot} className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-bold text-base">Shipping Address</h2>
                    <p className="text-white/85 text-xs">
                      Where should we deliver your order?
                    </p>
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  {/* Saved Addresses Selector */}
                  {loadingAddresses ? (
                    <div className="h-20 rounded-xl bg-gray-100 animate-pulse" />
                  ) : savedAddresses.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Saved Addresses
                        </h3>
                        <Link
                          href="/profile/addresses"
                          className="text-xs font-semibold text-primary-600 hover:underline"
                        >
                          Manage Addresses
                        </Link>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {savedAddresses.map((addr) => {
                          const selected = selectedAddressId === addr._id;
                          return (
                            <button
                              key={addr._id}
                              type="button"
                              onClick={() => handleSelectAddress(addr)}
                              className={`text-left p-3.5 rounded-xl border transition-all ${
                                selected
                                  ? "border-primary-600 bg-primary-50/40 ring-2 ring-primary-500/20"
                                  : "border-gray-200 hover:border-primary-300 bg-white"
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-gray-100 text-[#101828] text-xs font-semibold">
                                  <FontAwesomeIcon
                                    icon={faBookmark}
                                    className="w-2.5 h-2.5 text-primary-600"
                                  />
                                  {addr.name}
                                </span>
                                {selected && (
                                  <FontAwesomeIcon
                                    icon={faCheckCircle}
                                    className="w-4 h-4 text-primary-600"
                                  />
                                )}
                              </div>
                              <p className="text-xs font-semibold text-[#101828]">
                                {addr.city}
                              </p>
                              <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                                {addr.details}
                              </p>
                              <p className="text-[11px] text-gray-400 mt-1">
                                {addr.phone}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={handleUseDifferentAddress}
                        className="w-full py-2.5 rounded-xl border border-dashed border-primary-300 text-primary-600 hover:bg-primary-50/50 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                      >
                        <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                        <span>Use a different address</span>
                      </button>
                    </div>
                  ) : null}

                  {/* Info Notice */}
                  <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-3.5 flex items-start gap-2.5 text-xs text-blue-800">
                    <FontAwesomeIcon
                      icon={faInfoCircle}
                      className="w-4 h-4 text-blue-600 mt-0.5 shrink-0"
                    />
                    <div>
                      <p className="font-semibold">Delivery Information</p>
                      <p className="text-blue-700 mt-0.5">
                        Please ensure someone is available at the address and provide a
                        reachable Egyptian phone number for the courier.
                      </p>
                    </div>
                  </div>

                  {/* Manual Address Inputs */}
                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="checkout-city"
                        className="block text-xs font-semibold text-[#101828] mb-1.5"
                      >
                        City <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="checkout-city"
                        type="text"
                        value={city}
                        onChange={(e) => {
                          setCity(e.target.value);
                          if (selectedAddressId) setSelectedAddressId(null);
                        }}
                        placeholder="e.g., Cairo, Giza, Alexandria"
                        className={`w-full h-11 px-3.5 rounded-xl border text-sm text-[#101828] focus:outline-none focus:ring-2 transition-all ${
                          fieldErrors.city
                            ? "border-red-400 focus:ring-red-200"
                            : "border-gray-200 focus:border-primary-500 focus:ring-primary-500/20"
                        }`}
                      />
                      {fieldErrors.city && (
                        <p className="text-xs text-red-600 mt-1">{fieldErrors.city}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-details"
                        className="block text-xs font-semibold text-[#101828] mb-1.5"
                      >
                        Street Address <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        id="checkout-details"
                        rows={3}
                        value={details}
                        onChange={(e) => {
                          setDetails(e.target.value);
                          if (selectedAddressId) setSelectedAddressId(null);
                        }}
                        placeholder="Street name, building number, floor, and apartment..."
                        className={`w-full p-3.5 rounded-xl border text-sm text-[#101828] focus:outline-none focus:ring-2 transition-all ${
                          fieldErrors.details
                            ? "border-red-400 focus:ring-red-200"
                            : "border-gray-200 focus:border-primary-500 focus:ring-primary-500/20"
                        }`}
                      />
                      {fieldErrors.details && (
                        <p className="text-xs text-red-600 mt-1">
                          {fieldErrors.details}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-phone"
                        className="block text-xs font-semibold text-[#101828] mb-1.5"
                      >
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01012345678"
                        className={`w-full h-11 px-3.5 rounded-xl border text-sm text-[#101828] focus:outline-none focus:ring-2 transition-all ${
                          fieldErrors.phone
                            ? "border-red-400 focus:ring-red-200"
                            : "border-gray-200 focus:border-primary-500 focus:ring-primary-500/20"
                        }`}
                      />
                      <p className="text-[11px] text-gray-400 mt-1">
                        Egyptian numbers only (starts with 010, 011, 012, or 015)
                      </p>
                      {fieldErrors.phone && (
                        <p className="text-xs text-red-600 mt-1">{fieldErrors.phone}</p>
                      )}
                    </div>

                    {!selectedAddressId && (
                      <div className="pt-1 flex flex-wrap items-center gap-4">
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={saveNewAddress}
                            onChange={(e) => setSaveNewAddress(e.target.checked)}
                            className="size-4 rounded border-gray-300 accent-[#16a34a]"
                          />
                          <span>Save this address to my address book</span>
                        </label>

                        {saveNewAddress && (
                          <input
                            type="text"
                            value={addressLabel}
                            onChange={(e) => setAddressLabel(e.target.value)}
                            placeholder="Label (e.g. Home, Office)"
                            className="h-8 px-2.5 rounded-lg border border-gray-200 text-xs text-[#101828] focus:border-primary-500 focus:outline-none"
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Payment Method Card */}
              <div className="rounded-2xl bg-white border border-gray-100 shadow-xs overflow-hidden">
                <div
                  className="px-6 py-4 text-white flex items-center gap-3"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
                  }}
                >
                  <div className="size-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                    <FontAwesomeIcon icon={faCreditCard} className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-bold text-base">Payment Method</h2>
                    <p className="text-white/85 text-xs">
                      Choose how you&apos;d like to pay
                    </p>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  {/* Cash on Delivery Option */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cash")}
                    className={`w-full text-left rounded-2xl border p-4 sm:p-5 flex items-start gap-4 transition-all ${
                      paymentMethod === "cash"
                        ? "border-primary-600 bg-primary-50/40 ring-2 ring-primary-500/20"
                        : "border-gray-200 bg-white hover:border-primary-300"
                    }`}
                  >
                    <div
                      className={`size-11 rounded-xl flex items-center justify-center shrink-0 ${
                        paymentMethod === "cash"
                          ? "bg-primary-600 text-white"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      <FontAwesomeIcon icon={faMoneyBillWave} className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#101828]">
                          Cash on Delivery
                        </span>
                        <span
                          className={`size-5 rounded-full border-2 flex items-center justify-center ${
                            paymentMethod === "cash"
                              ? "border-primary-600"
                              : "border-gray-300"
                          }`}
                        >
                          {paymentMethod === "cash" && (
                            <span className="size-2.5 rounded-full bg-primary-600" />
                          )}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Pay with cash when your order arrives at your doorstep
                      </p>
                    </div>
                  </button>

                  {/* Pay Online (Stripe) Option */}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`w-full text-left rounded-2xl border p-4 sm:p-5 flex items-start gap-4 transition-all ${
                      paymentMethod === "card"
                        ? "border-primary-600 bg-primary-50/40 ring-2 ring-primary-500/20"
                        : "border-gray-200 bg-white hover:border-primary-300"
                    }`}
                  >
                    <div
                      className={`size-11 rounded-xl flex items-center justify-center shrink-0 ${
                        paymentMethod === "card"
                          ? "bg-primary-600 text-white"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      <FontAwesomeIcon icon={faCreditCard} className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#101828]">
                          Pay Online
                        </span>
                        <span
                          className={`size-5 rounded-full border-2 flex items-center justify-center ${
                            paymentMethod === "card"
                              ? "border-primary-600"
                              : "border-gray-300"
                          }`}
                        >
                          {paymentMethod === "card" && (
                            <span className="size-2.5 rounded-full bg-primary-600" />
                          )}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Secure payment with Credit/Debit Card via Stripe
                      </p>
                      <div className="flex items-center gap-2 mt-2.5">
                        <img
                          src="/images/visa.png"
                          alt="Visa"
                          className="h-5 w-auto object-contain"
                        />
                        <img
                          src="/images/mastercard.png"
                          alt="Mastercard"
                          className="h-5 w-auto object-contain"
                        />
                        <img
                          src="/images/amex.png"
                          alt="American Express"
                          className="h-5 w-auto object-contain"
                        />
                      </div>
                    </div>
                  </button>

                  {/* Encrypted Notice */}
                  <div className="rounded-xl bg-primary-50/60 border border-primary-100 p-3.5 flex items-center gap-2.5 text-xs text-primary-800">
                    <FontAwesomeIcon
                      icon={faShieldHalved}
                      className="w-4 h-4 text-primary-600 shrink-0"
                    />
                    <span>
                      <strong>Secure &amp; Encrypted:</strong> Your payment details are
                      protected with 256-bit SSL encryption.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sticky Order Summary */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24">
              <div className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
                <div
                  className="px-6 py-4 text-white flex items-center justify-between"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
                  }}
                >
                  <div>
                    <h2 className="font-bold text-base">Order Summary</h2>
                    <p className="text-white/85 text-xs">
                      {numOfCartItems} {numOfCartItems === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  {/* Scrollable Compact Items */}
                  <div className="max-h-64 overflow-y-auto divide-y divide-gray-100 pr-1">
                    {items.map((item) => {
                      const prod = item.product;
                      return (
                        <div
                          key={item._id}
                          className="py-3 first:pt-0 last:pb-0 flex items-center gap-3"
                        >
                          <div className="size-14 rounded-xl bg-gray-50 border border-gray-100 p-1.5 flex items-center justify-center shrink-0">
                            {prod?.imageCover && (
                              <img
                                src={prod.imageCover}
                                alt={prod.title || "Item"}
                                className="w-full h-full object-contain"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#101828] line-clamp-1">
                              {prod?.title || "Product"}
                            </p>
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              {item.count} &times; {item.price.toLocaleString()} EGP
                            </p>
                          </div>
                          <span className="text-xs font-bold text-[#101828] shrink-0">
                            {(item.count * item.price).toLocaleString()} EGP
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pricing Breakdown */}
                  <div className="pt-4 border-t border-gray-100 space-y-2.5 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span className="font-semibold text-[#101828]">
                        {totalCartPrice.toLocaleString()} EGP
                      </span>
                    </div>

                    {hasDiscountedTotal && (
                      <div className="flex justify-between text-primary-600">
                        <span>Coupon Discount</span>
                        <span className="font-semibold">
                          -{(totalCartPrice - totalAfterDiscount!).toLocaleString()} EGP
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between text-gray-600">
                      <span>Shipping</span>
                      {freeShipping ? (
                        <span className="font-bold text-primary-600">FREE</span>
                      ) : (
                        <span className="font-semibold text-[#101828]">
                          {shippingCost} EGP
                        </span>
                      )}
                    </div>

                    <div className="pt-3 border-t border-dashed border-gray-200 flex items-center justify-between">
                      <span className="font-bold text-base text-[#101828]">Total</span>
                      <span className="font-bold text-xl text-primary-600">
                        {grandTotal.toLocaleString()} EGP
                      </span>
                    </div>
                  </div>

                  {/* Place Order CTA */}
                  <button
                    type="submit"
                    disabled={submitting || items.length === 0}
                    className="w-full h-12 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition-opacity disabled:opacity-60"
                    style={{
                      backgroundImage:
                        "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
                    }}
                  >
                    <FontAwesomeIcon
                      icon={submitting ? faSpinner : faLock}
                      spin={submitting}
                      className="w-3.5 h-3.5"
                    />
                    <span>
                      {submitting
                        ? "Placing Order..."
                        : paymentMethod === "card"
                        ? "Proceed to Online Payment"
                        : "Place Order"}
                    </span>
                  </button>

                  {/* Footer Trust Badges */}
                  <div className="flex items-center justify-center gap-3 text-[11px] text-gray-500 pt-1">
                    <span className="flex items-center gap-1">
                      <FontAwesomeIcon
                        icon={faShieldHalved}
                        className="w-3 h-3 text-primary-600"
                      />
                      Secure
                    </span>
                    <span className="text-gray-300">|</span>
                    <span className="flex items-center gap-1">
                      <FontAwesomeIcon
                        icon={faTruck}
                        className="w-3 h-3 text-primary-600"
                      />
                      Fast Delivery
                    </span>
                    <span className="text-gray-300">|</span>
                    <span className="flex items-center gap-1">
                      <FontAwesomeIcon
                        icon={faRotateLeft}
                        className="w-3 h-3 text-primary-600"
                      />
                      Easy Returns
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </form>
        )}
      </div>

      <FeaturesBar />
    </div>
  );
}
