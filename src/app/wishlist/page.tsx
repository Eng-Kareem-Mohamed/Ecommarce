"use client";

import React from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faCartPlus,
  faHeart,
  faSpinner,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { FeaturesBar } from "@/components/FeaturesBar";

export default function WishlistPage() {
  const { isAuthenticated } = useAuth();
  const { addItem, mutatingProductId } = useCart();
  const { items, count, isLoading, mutatingId, removeItem } = useWishlist();

  return (
    <div className="min-h-screen bg-[#f9fafb]">
      <div className="container-fresh py-8 md:py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-primary-600 transition-colors">
            Home
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-[#101828] font-medium">Wishlist</span>
        </nav>

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="size-12 rounded-xl bg-red-50 border border-red-100 text-red-500 flex items-center justify-center shrink-0">
            <FontAwesomeIcon icon={faHeart} className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#101828]">
              My Wishlist
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {count} {count === 1 ? "item" : "items"} saved
            </p>
          </div>
        </div>

        {/* Body */}
        {!isAuthenticated ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-xs max-w-xl mx-auto space-y-4">
            <div className="size-16 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto">
              <FontAwesomeIcon icon={faHeart} className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#101828]">
              Sign in to view your wishlist
            </h2>
            <p className="text-sm text-gray-500">
              Save your favorite items and move them to your cart whenever you are ready.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
            >
              Sign In
            </Link>
          </div>
        ) : isLoading && items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 rounded-xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-xs max-w-xl mx-auto space-y-4">
            <div className="size-16 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
              <FontAwesomeIcon icon={faHeart} className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#101828]">
              Your wishlist is empty
            </h2>
            <p className="text-sm text-gray-500">
              Tap the heart icon on any product card to save it for later.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
            {/* Desktop Table Header */}
            <div className="hidden md:grid grid-cols-12 px-6 py-4 bg-gray-50/70 border-b border-gray-100 text-xs font-semibold uppercase tracking-wider text-gray-500">
              <div className="col-span-5">Product</div>
              <div className="col-span-2">Price</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-3 text-right">Actions</div>
            </div>

            <div className="divide-y divide-gray-100">
              {items.map((item) => {
                const pid = item._id || item.id || "";
                const hasDiscount =
                  typeof item.priceAfterDiscount === "number" &&
                  item.priceAfterDiscount > 0 &&
                  item.priceAfterDiscount < item.price;
                const finalPrice = hasDiscount
                  ? item.priceAfterDiscount!
                  : item.price;
                const inStock = item.quantity > 0;
                const addingCart = mutatingProductId === pid;
                const removing = mutatingId === pid;

                return (
                  <div
                    key={pid}
                    className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center px-5 sm:px-6 py-5 hover:bg-gray-50/40 transition-colors"
                  >
                    {/* Product */}
                    <div className="md:col-span-5 flex items-center gap-4 min-w-0">
                      <Link
                        href={`/products/${pid}`}
                        className="size-20 rounded-xl bg-gray-50 border border-gray-100 p-2 flex items-center justify-center shrink-0 overflow-hidden"
                      >
                        <img
                          src={item.imageCover}
                          alt={item.title}
                          className="w-full h-full object-contain"
                        />
                      </Link>
                      <div className="min-w-0">
                        <Link
                          href={`/products/${pid}`}
                          className="font-semibold text-sm text-[#101828] hover:text-primary-600 transition-colors line-clamp-2 block"
                        >
                          {item.title}
                        </Link>
                        {item.category?.name && (
                          <p className="text-xs text-gray-500 mt-1">
                            {item.category.name}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Price */}
                    <div className="md:col-span-2 flex md:block items-baseline gap-2">
                      <p className="font-bold text-sm text-[#101828]">
                        {finalPrice.toLocaleString()} EGP
                      </p>
                      {hasDiscount && (
                        <p className="text-xs text-gray-400 line-through">
                          {item.price.toLocaleString()} EGP
                        </p>
                      )}
                    </div>

                    {/* Status */}
                    <div className="md:col-span-2">
                      {inStock ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold">
                          <span className="size-1.5 rounded-full bg-primary-500" />
                          In Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 text-red-600 text-xs font-semibold">
                          <span className="size-1.5 rounded-full bg-red-500" />
                          Out of Stock
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="md:col-span-3 flex items-center md:justify-end gap-2">
                      <button
                        type="button"
                        disabled={!inStock || addingCart}
                        onClick={() => addItem(pid)}
                        className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold transition-colors disabled:opacity-60"
                      >
                        <FontAwesomeIcon
                          icon={addingCart ? faSpinner : faCartPlus}
                          spin={addingCart}
                          className="w-3.5 h-3.5"
                        />
                        <span>Add to Cart</span>
                      </button>

                      <button
                        type="button"
                        disabled={removing}
                        onClick={() => removeItem(pid)}
                        aria-label="Remove from wishlist"
                        className="size-10 rounded-xl border border-gray-200 bg-white text-gray-500 hover:border-red-200 hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors disabled:opacity-50"
                      >
                        <FontAwesomeIcon
                          icon={removing ? faSpinner : faTrash}
                          spin={removing}
                          className="w-3.5 h-3.5"
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5" />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>

      <FeaturesBar />
    </div>
  );
}
