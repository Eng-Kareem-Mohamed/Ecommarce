"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faCartShopping,
  faCheckCircle,
  faLock,
  faMinus,
  faPlus,
  faShieldHalved,
  faSpinner,
  faTag,
  faTrash,
  faTruck,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { FeaturesBar } from "@/components/FeaturesBar";

export default function CartPage() {
  const { isAuthenticated } = useAuth();
  const {
    cart,
    numOfCartItems,
    totalCartPrice,
    totalAfterDiscount,
    isLoading,
    mutatingProductId,
    updateQuantity,
    removeItem,
    clearAllCart,
    applyCoupon,
  } = useCart();

  const [couponOpen, setCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [clearing, setClearing] = useState(false);

  const items = cart?.products || [];
  const hasDiscountedTotal =
    typeof totalAfterDiscount === "number" &&
    totalAfterDiscount > 0 &&
    totalAfterDiscount < totalCartPrice;
  const effectiveSubtotal = hasDiscountedTotal ? totalAfterDiscount! : totalCartPrice;
  const freeShipping = effectiveSubtotal >= 500;
  const shippingCost = items.length === 0 || freeShipping ? 0 : 50;
  const grandTotal = effectiveSubtotal + shippingCost;
  const freeShippingRemaining = Math.max(0, 500 - effectiveSubtotal);

  async function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    try {
      const ok = await applyCoupon(couponCode.trim());
      if (ok) {
        setCouponCode("");
      }
    } finally {
      setApplyingCoupon(false);
    }
  }

  async function handleClearCart() {
    setClearing(true);
    try {
      await clearAllCart();
    } finally {
      setClearing(false);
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
          <span className="text-[#101828] font-medium">Shopping Cart</span>
        </nav>

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div
            className="size-12 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
            style={{
              backgroundImage:
                "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
            }}
          >
            <FontAwesomeIcon icon={faCartShopping} className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#101828]">
              Shopping Cart
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              You have{" "}
              <span className="font-semibold text-primary-600">
                {numOfCartItems} {numOfCartItems === 1 ? "item" : "items"}
              </span>{" "}
              in your cart
            </p>
          </div>
        </div>

        {/* Auth / Loading / Empty / Items */}
        {!isAuthenticated ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-xs max-w-xl mx-auto space-y-4">
            <div className="size-16 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto">
              <FontAwesomeIcon icon={faCartShopping} className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#101828]">
              Sign in to view your cart
            </h2>
            <p className="text-sm text-gray-500">
              Your shopping cart syncs directly with your FreshCart account across devices.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link
                href="/login"
                className="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/products"
                className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-sm font-semibold transition-colors"
              >
                Browse Products
              </Link>
            </div>
          </div>
        ) : isLoading && items.length === 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <div
                  key={i}
                  className="h-44 rounded-2xl bg-white border border-gray-100 animate-pulse"
                />
              ))}
            </div>
            <div className="lg:col-span-4 h-80 rounded-2xl bg-white border border-gray-100 animate-pulse" />
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-xs max-w-xl mx-auto space-y-4">
            <div className="size-16 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
              <FontAwesomeIcon icon={faCartShopping} className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#101828]">Your cart is empty</h2>
            <p className="text-sm text-gray-500">
              Looks like you haven&apos;t added any products yet. Discover trending offers
              now.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors shadow-xs"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Items Column */}
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => {
                const prod = item.product;
                const pid = prod?._id || prod?.id || item._id;
                const busy = mutatingProductId === pid;
                const lineTotal = item.count * item.price;

                return (
                  <div
                    key={item._id}
                    className="rounded-2xl bg-white border border-gray-100 p-5 shadow-xs flex flex-col sm:flex-row gap-5"
                  >
                    {/* Thumbnail */}
                    <Link
                      href={`/products/${pid}`}
                      className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-xl bg-gray-50 border border-gray-100 p-2 flex items-center justify-center shrink-0 overflow-hidden"
                    >
                      {prod?.imageCover ? (
                        <img
                          src={prod.imageCover}
                          alt={prod.title || "Cart product"}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <FontAwesomeIcon
                          icon={faCartShopping}
                          className="w-8 h-8 text-gray-300"
                        />
                      )}
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-primary-600 text-white text-[10px] font-bold">
                        In Stock
                      </span>
                    </Link>

                    {/* Content */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1.5 min-w-0">
                          <Link
                            href={`/products/${pid}`}
                            className="font-bold text-base text-[#101828] hover:text-primary-600 transition-colors line-clamp-2 block"
                          >
                            {prod?.title || "Product"}
                          </Link>

                          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                            {prod?.category?.name && (
                              <span className="px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 font-medium">
                                {prod.category.name}
                              </span>
                            )}
                            <span>• SKU: {pid.slice(-6).toUpperCase()}</span>
                          </div>

                          <p className="text-sm font-semibold text-primary-600 pt-1">
                            {item.price.toLocaleString()} EGP{" "}
                            <span className="text-xs font-normal text-gray-400">
                              per unit
                            </span>
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-gray-400">Total</p>
                          <p className="text-lg font-bold text-[#101828]">
                            {lineTotal.toLocaleString()} EGP
                          </p>
                        </div>
                      </div>

                      {/* Controls Row */}
                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div className="inline-flex items-center rounded-xl bg-gray-50 border border-gray-200 p-1">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => updateQuantity(pid, item.count - 1)}
                            className="size-8 rounded-lg flex items-center justify-center text-gray-600 hover:bg-white hover:shadow-xs disabled:opacity-40 transition-all"
                            aria-label="Decrease item quantity"
                          >
                            <FontAwesomeIcon icon={faMinus} className="w-3 h-3" />
                          </button>

                          <span className="w-10 text-center text-sm font-bold text-[#101828]">
                            {busy ? (
                              <FontAwesomeIcon
                                icon={faSpinner}
                                spin
                                className="w-3.5 h-3.5 text-primary-600"
                              />
                            ) : (
                              item.count
                            )}
                          </span>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => updateQuantity(pid, item.count + 1)}
                            className="size-8 rounded-lg flex items-center justify-center text-primary-600 hover:bg-white hover:shadow-xs disabled:opacity-40 transition-all"
                            aria-label="Increase item quantity"
                          >
                            <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => removeItem(pid)}
                          aria-label="Remove item from cart"
                          className="size-10 rounded-xl bg-[#fef2f2] border border-[#ffc9c9] text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors disabled:opacity-50"
                        >
                          <FontAwesomeIcon icon={faTrash} className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Footer Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors"
                >
                  <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5" />
                  <span>Continue Shopping</span>
                </Link>

                <button
                  type="button"
                  disabled={clearing}
                  onClick={handleClearCart}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  <FontAwesomeIcon
                    icon={clearing ? faSpinner : faTrash}
                    spin={clearing}
                    className="w-3.5 h-3.5"
                  />
                  <span>Clear all items</span>
                </button>
              </div>
            </div>

            {/* Right Sticky Order Summary */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24">
              <div className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
                <div
                  className="px-6 py-5 text-white"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
                  }}
                >
                  <h2 className="text-lg font-bold">Order Summary</h2>
                  <p className="text-white/85 text-xs mt-0.5">
                    {numOfCartItems} {numOfCartItems === 1 ? "item" : "items"} in your cart
                  </p>
                </div>

                <div className="p-6 space-y-5">
                  {/* Free shipping alert */}
                  {freeShipping ? (
                    <div className="rounded-xl bg-primary-50 border border-primary-100 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-medium text-primary-700">
                      <FontAwesomeIcon
                        icon={faCheckCircle}
                        className="w-4 h-4 shrink-0 text-primary-600"
                      />
                      <span>Free Shipping! You qualify for free delivery</span>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-amber-50 border border-amber-100 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-medium text-amber-800">
                      <FontAwesomeIcon
                        icon={faTruck}
                        className="w-4 h-4 shrink-0 text-amber-600"
                      />
                      <span>
                        Add <strong>{freeShippingRemaining.toLocaleString()} EGP</strong>{" "}
                        more for Free Shipping
                      </span>
                    </div>
                  )}

                  {/* Pricing rows */}
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span className="font-semibold text-[#101828]">
                        {totalCartPrice.toLocaleString()} EGP
                      </span>
                    </div>

                    {hasDiscountedTotal && (
                      <div className="flex items-center justify-between text-primary-600">
                        <span>Coupon Discount</span>
                        <span className="font-semibold">
                          -{(totalCartPrice - totalAfterDiscount!).toLocaleString()} EGP
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-gray-600">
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

                  {/* Coupon Box */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setCouponOpen((v) => !v)}
                      className="w-full py-2.5 px-3 rounded-xl border border-dashed border-gray-300 text-xs font-semibold text-gray-600 hover:border-primary-400 hover:text-primary-600 flex items-center justify-center gap-2 transition-colors"
                    >
                      <FontAwesomeIcon icon={faTag} className="w-3.5 h-3.5" />
                      <span>Apply Promo Code</span>
                    </button>

                    {couponOpen && (
                      <form onSubmit={handleApplyCoupon} className="mt-3 flex gap-2">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="Enter coupon code"
                          className="flex-1 h-10 px-3 rounded-xl border border-gray-200 text-xs text-[#101828] focus:border-primary-500 focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={applyingCoupon || !couponCode.trim()}
                          className="px-4 h-10 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold disabled:opacity-60 transition-colors"
                        >
                          {applyingCoupon ? "..." : "Apply"}
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Checkout CTA */}
                  <Link
                    href="/checkout"
                    className="w-full h-12 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition-opacity"
                    style={{
                      backgroundImage:
                        "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
                    }}
                  >
                    <FontAwesomeIcon icon={faLock} className="w-3.5 h-3.5" />
                    <span>Secure Checkout</span>
                  </Link>

                  <div className="flex items-center justify-center gap-4 text-[11px] text-gray-500 pt-1">
                    <span className="flex items-center gap-1">
                      <FontAwesomeIcon
                        icon={faShieldHalved}
                        className="w-3 h-3 text-primary-600"
                      />
                      Secure Payment
                    </span>
                    <span className="text-gray-300">|</span>
                    <span className="flex items-center gap-1">
                      <FontAwesomeIcon
                        icon={faTruck}
                        className="w-3 h-3 text-primary-600"
                      />
                      Fast Delivery
                    </span>
                  </div>

                  <div className="text-center pt-1">
                    <Link
                      href="/products"
                      className="text-xs font-semibold text-gray-500 hover:text-primary-600 transition-colors"
                    >
                      &larr; Continue Shopping
                    </Link>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>

      <FeaturesBar />
    </div>
  );
}
