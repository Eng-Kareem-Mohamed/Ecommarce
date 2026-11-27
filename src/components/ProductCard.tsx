"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHeart as faHeartSolid,
  faEye,
  faPlus,
  faStar,
  faStarHalfStroke,
  faArrowsRotate,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import {
  faHeart as faHeartRegular,
  faStar as faStarRegular,
} from "@fortawesome/free-regular-svg-icons";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import type { Product } from "@/types/api";

export function RatingStars({ rating }: { rating: number }) {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (rating >= i) {
      stars.push(
        <FontAwesomeIcon key={i} icon={faStar} className="w-3.5 h-3.5 text-[#fdc700]" />
      );
    } else if (rating >= i - 0.5) {
      stars.push(
        <FontAwesomeIcon key={i} icon={faStarHalfStroke} className="w-3.5 h-3.5 text-[#fdc700]" />
      );
    } else {
      stars.push(
        <FontAwesomeIcon key={i} icon={faStarRegular} className="w-3.5 h-3.5 text-gray-300" />
      );
    }
  }
  return <div className="flex items-center gap-0.5">{stars}</div>;
}

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { addItem, mutatingProductId } = useCart();
  const { isInWishlist, toggleWishlist, mutatingId } = useWishlist();

  const productId = product._id || product.id || "";
  const inWishlist = isInWishlist(productId);
  const isAddingCart = mutatingProductId === productId;
  const isTogglingWish = mutatingId === productId;

  const hasDiscount =
    typeof product.priceAfterDiscount === "number" &&
    product.priceAfterDiscount > 0 &&
    product.priceAfterDiscount < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - (product.priceAfterDiscount || 0)) / product.price) * 100)
    : 0;
  const effectivePrice = hasDiscount ? product.priceAfterDiscount! : product.price;

  async function handleAddCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      await addItem(productId);
      router.push("/login");
      return;
    }
    await addItem(productId);
  }

  async function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      await toggleWishlist(productId);
      router.push("/login");
      return;
    }
    await toggleWishlist(productId);
  }

  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md hover:border-primary-200 transition-all overflow-hidden flex flex-col group">
      {/* Product Image & Floating Actions */}
      <div className="relative h-60 bg-white overflow-hidden">
        <Link href={`/products/${productId}`} className="block w-full h-full p-4">
          <img
            src={product.imageCover}
            alt={product.title}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {hasDiscount && (
          <span className="absolute top-3 left-3 bg-[#fb2c36] text-white text-xs font-bold px-2 py-0.5 rounded-md">
            -{discountPct}%
          </span>
        )}

        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleWishlist}
            disabled={isTogglingWish}
            aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
            className={`size-8 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center transition-colors cursor-pointer ${
              inWishlist
                ? "text-[#fb2c36] bg-red-50"
                : "text-gray-500 hover:text-[#fb2c36]"
            }`}
          >
            <FontAwesomeIcon
              icon={isTogglingWish ? faSpinner : inWishlist ? faHeartSolid : faHeartRegular}
              className={`w-3.5 h-3.5 ${isTogglingWish ? "animate-spin" : ""}`}
            />
          </button>

          <Link
            href={`/products/${productId}`}
            aria-label="Compare or inspect product"
            className="size-8 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center text-gray-500 hover:text-primary-600 transition-colors"
          >
            <FontAwesomeIcon icon={faArrowsRotate} className="w-3.5 h-3.5" />
          </Link>

          <Link
            href={`/products/${productId}`}
            aria-label="View product details"
            className="size-8 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center text-gray-500 hover:text-primary-600 transition-colors"
          >
            <FontAwesomeIcon icon={faEye} className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Product Body */}
      <div className="p-4 flex flex-col flex-1 border-t border-gray-50">
        <span className="text-xs text-gray-500 mb-1 truncate">
          {product.category?.name || "FreshCart"}
        </span>

        <Link
          href={`/products/${productId}`}
          className="text-sm font-semibold text-[#101828] hover:text-primary-600 transition-colors line-clamp-2 min-h-[40px] mb-1.5"
        >
          {product.title}
        </Link>

        <div className="flex items-center gap-1.5 mb-3">
          <RatingStars rating={product.ratingsAverage || 0} />
          <span className="text-xs text-gray-500">
            {product.ratingsAverage ?? 0} ({product.ratingsQuantity ?? 0})
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-lg font-bold text-[#101828]">
              {effectivePrice.toLocaleString()} EGP
            </span>
            {hasDiscount && (
              <span className="text-xs text-gray-400 line-through">
                {product.price.toLocaleString()} EGP
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddCart}
            disabled={isAddingCart}
            aria-label="Add to cart"
            className="size-10 rounded-full bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white flex items-center justify-center shadow-sm shadow-primary-600/20 transition-colors shrink-0 cursor-pointer"
          >
            <FontAwesomeIcon
              icon={isAddingCart ? faSpinner : faPlus}
              className={`w-4 h-4 ${isAddingCart ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
