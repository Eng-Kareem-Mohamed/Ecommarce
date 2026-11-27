"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAngleRight,
  faBolt,
  faCartPlus,
  faCheck,
  faChevronLeft,
  faChevronRight,
  faHeart as faHeartSolid,
  faInfoCircle,
  faMinus,
  faPen,
  faPlus,
  faRotateLeft,
  faShareNodes,
  faShieldHalved,
  faSpinner,
  faStar,
  faTrash,
  faTruck,
} from "@fortawesome/free-solid-svg-icons";
import { faHeart as faHeartRegular } from "@fortawesome/free-regular-svg-icons";
import {
  createProductReview,
  deleteReview,
  getProductById,
  getProductReviews,
  getProducts,
  getReviewById,
  updateReview,
} from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { ProductCard, RatingStars } from "@/components/ProductCard";
import { FeaturesBar } from "@/components/FeaturesBar";
import type { Product, ProductReview } from "@/types/api";

type TabKey = "details" | "reviews" | "shipping";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  return <ProductDetailsInner key={id} id={id} />;
}

function ProductDetailsInner({ id }: { id: string }) {
  const router = useRouter();
  const { token, userId, isAuthenticated } = useAuth();
  const { cart, addItem, updateQuantity } = useCart();
  const { isInWishlist, toggleWishlist, mutatingId } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedImage, setSelectedImage] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<TabKey>("details");
  const [addingCart, setAddingCart] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);

  // Reviews CRUD states
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editRating, setEditRating] = useState(5);
  const [savingEdit, setSavingEdit] = useState(false);
  const [inspectedReview, setInspectedReview] = useState<ProductReview | null>(null);

  // Related carousel window offset
  const [relatedOffset, setRelatedOffset] = useState(0);

  const loadReviews = useCallback(async (productId: string) => {
    try {
      const res = await getProductReviews(productId);
      setReviews(res.data || []);
    } catch {
      setReviews([]);
    }
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;

    Promise.all([
      getProductById(id),
      getProductReviews(id).catch(() => ({ data: [] as ProductReview[] })),
    ])
      .then(async ([prodRes, revRes]) => {
        if (!active) return;
        const prod = prodRes.data;
        setProduct(prod);
        setSelectedImage(prod.imageCover || prod.images?.[0] || "");
        setReviews(revRes.data || prod.reviews || []);

        if (prod.category?._id) {
          try {
            const relRes = await getProducts({
              "category[in]": prod.category._id,
              limit: 12,
            });
            if (active) {
              setRelated(
                (relRes.data || []).filter((item) => item._id !== prod._id)
              );
            }
          } catch {
            if (active) setRelated([]);
          }
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Product could not be loaded");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    return Array.from(
      new Set([product.imageCover, ...(product.images || [])])
    ).filter(Boolean);
  }, [product]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 py-10">
        <div className="container-fresh space-y-6">
          <div className="h-5 w-64 rounded bg-gray-200 animate-pulse" />
          <div className="bg-white rounded-2xl p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 border border-gray-100">
            <div className="lg:col-span-5 aspect-square rounded-2xl bg-gray-100 animate-pulse" />
            <div className="lg:col-span-7 space-y-4">
              <div className="h-6 w-36 bg-gray-100 rounded animate-pulse" />
              <div className="h-10 w-3/4 bg-gray-100 rounded animate-pulse" />
              <div className="h-24 w-full bg-gray-100 rounded animate-pulse" />
              <div className="h-12 w-full bg-gray-100 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50/50 py-16">
        <div className="container-fresh max-w-lg text-center bg-white rounded-2xl border border-gray-100 p-10 shadow-xs space-y-4">
          <h1 className="text-2xl font-bold text-[#101828]">Product Not Found</h1>
          <p className="text-sm text-gray-500">
            {error || "The requested product does not exist or is no longer available."}
          </p>
          <Link
            href="/products"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors"
          >
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

  const productId = product._id || product.id || id;
  const hasDiscount =
    typeof product.priceAfterDiscount === "number" &&
    product.priceAfterDiscount > 0 &&
    product.priceAfterDiscount < product.price;
  const effectivePrice = hasDiscount
    ? product.priceAfterDiscount!
    : product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;
  const inStock = product.quantity > 0;
  const wishlisted = isInWishlist(productId);
  const togglingWish = mutatingId === productId;

  async function syncSelectedQtyToCart(): Promise<boolean> {
    if (!isAuthenticated) {
      toast.error("Please sign in first to add items to your cart");
      router.push("/login");
      return false;
    }

    const existingItem = cart?.products?.find(
      (item) => (item.product?._id || item.product?.id) === productId
    );
    const existingCount = existingItem?.count || 0;

    const ok = await addItem(productId);
    if (!ok) return false;

    if (qty > 1) {
      await updateQuantity(productId, existingCount + qty);
    }
    return true;
  }

  async function handleAddToCart() {
    setAddingCart(true);
    try {
      await syncSelectedQtyToCart();
    } finally {
      setAddingCart(false);
    }
  }

  async function handleBuyNow() {
    setBuyingNow(true);
    try {
      const ok = await syncSelectedQtyToCart();
      if (ok) {
        router.push("/checkout");
      }
    } finally {
      setBuyingNow(false);
    }
  }

  async function handleShare() {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Product link copied to clipboard");
    } catch {
      toast.info(window.location.href);
    }
  }

  async function handleCreateReview(e: React.FormEvent) {
    e.preventDefault();
    if (!token) {
      toast.error("Please sign in to submit a review");
      router.push("/login");
      return;
    }
    if (!reviewText.trim()) {
      toast.error("Please write your review comment");
      return;
    }
    setSubmittingReview(true);
    try {
      await createProductReview(token, productId, {
        review: reviewText.trim(),
        rating: reviewRating,
      });
      toast.success("Review submitted successfully");
      setReviewText("");
      setReviewRating(5);
      await loadReviews(productId);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit review");
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleInspectReview(reviewId: string) {
    if (inspectedReview?._id === reviewId) {
      setInspectedReview(null);
      return;
    }
    try {
      const res = await getReviewById(reviewId);
      setInspectedReview(res.data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to load review details");
    }
  }

  async function handleSaveEdit(reviewId: string) {
    if (!token || !editText.trim()) return;
    setSavingEdit(true);
    try {
      await updateReview(token, reviewId, {
        review: editText.trim(),
        rating: editRating,
      });
      toast.success("Review updated");
      setEditingReviewId(null);
      await loadReviews(productId);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update review");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDeleteReview(reviewId: string) {
    if (!token) return;
    try {
      await deleteReview(token, reviewId);
      toast.success("Review deleted");
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete review");
    }
  }

  const visibleRelated = related.slice(relatedOffset, relatedOffset + 5);
  const canPrevRelated = relatedOffset > 0;
  const canNextRelated = relatedOffset + 5 < related.length;

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-gray-100 py-3.5">
        <div className="container-fresh">
          <nav className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-500">
            <Link href="/" className="hover:text-primary-600 transition-colors">
              Home
            </Link>
            {product.category && (
              <>
                <FontAwesomeIcon icon={faAngleRight} className="w-3 h-3 text-gray-400" />
                <Link
                  href={`/categories/${product.category._id}`}
                  className="hover:text-primary-600 transition-colors"
                >
                  {product.category.name}
                </Link>
              </>
            )}
            {product.subcategory?.[0] && (
              <>
                <FontAwesomeIcon icon={faAngleRight} className="w-3 h-3 text-gray-400" />
                <Link
                  href={`/search?subcategory=${product.subcategory[0]._id}`}
                  className="hover:text-primary-600 transition-colors"
                >
                  {product.subcategory[0].name}
                </Link>
              </>
            )}
            <FontAwesomeIcon icon={faAngleRight} className="w-3 h-3 text-gray-400" />
            <span className="text-[#101828] font-medium truncate max-w-xs sm:max-w-md">
              {product.title}
            </span>
          </nav>
        </div>
      </div>

      {/* Main Product Section */}
      <div className="container-fresh py-8">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Image Gallery */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative aspect-square w-full rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center p-6 overflow-hidden">
              {hasDiscount && (
                <span className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-red-500 text-white text-xs font-bold shadow-xs">
                  -{discountPct}%
                </span>
              )}
              <img
                src={selectedImage || product.imageCover}
                alt={product.title}
                className="w-full h-full object-contain max-h-[420px]"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {galleryImages.map((imgUrl, idx) => {
                  const active = (selectedImage || product.imageCover) === imgUrl;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImage(imgUrl)}
                      className={`size-20 rounded-xl bg-gray-50 p-2 shrink-0 flex items-center justify-center overflow-hidden transition-all ${
                        active
                          ? "border-2 border-primary-600 ring-2 ring-primary-100"
                          : "border border-gray-200 hover:border-primary-300"
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.title} view ${idx + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Info & Actions */}
          <div className="lg:col-span-7 flex flex-col">
            {/* Category & Brand Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {product.category && (
                <Link
                  href={`/categories/${product.category._id}`}
                  className="px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold hover:bg-primary-100 transition-colors"
                >
                  {product.category.name}
                </Link>
              )}
              {product.brand && (
                <Link
                  href={`/brands/${product.brand._id}`}
                  className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold hover:bg-gray-200 transition-colors"
                >
                  {product.brand.name}
                </Link>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#101828] mt-3 leading-tight">
              {product.title}
            </h1>

            {/* Ratings + Sold */}
            <div className="flex flex-wrap items-center gap-3 mt-3">
              <RatingStars rating={product.ratingsAverage} />
              <span className="text-sm font-semibold text-[#101828]">
                {product.ratingsAverage?.toFixed(1)}
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("reviews");
                  document.getElementById("product-tabs")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                className="text-sm text-gray-500 hover:text-primary-600 transition-colors"
              >
                ({product.ratingsQuantity} reviews)
              </button>
              <span className="text-gray-300">•</span>
              <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-full">
                {product.sold ?? 0} sold
              </span>
            </div>

            {/* Price */}
            <div className="flex flex-wrap items-baseline gap-3 mt-5">
              <span className="text-3xl font-bold text-[#101828]">
                {effectivePrice.toLocaleString()} EGP
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    {product.price.toLocaleString()} EGP
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-600 text-xs font-bold">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            {/* Stock Indicator */}
            <div className="mt-3">
              {inStock ? (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold">
                  <span className="size-2 rounded-full bg-primary-500" />
                  <span>In Stock</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-semibold">
                  <span className="size-2 rounded-full bg-red-500" />
                  <span>Out of Stock</span>
                </span>
              )}
            </div>

            {/* Description */}
            <p className="mt-5 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-5 whitespace-pre-line">
              {product.description}
            </p>

            {/* Quantity & Total Price Box */}
            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-sm font-semibold text-[#101828]">Quantity</span>
                <div className="inline-flex items-center rounded-xl border border-gray-200 bg-gray-50 p-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    className="size-9 rounded-lg flex items-center justify-center text-gray-600 hover:bg-white hover:shadow-xs disabled:opacity-40 transition-all"
                    aria-label="Decrease quantity"
                  >
                    <FontAwesomeIcon icon={faMinus} className="w-3 h-3" />
                  </button>
                  <span className="w-10 text-center font-bold text-sm text-[#101828]">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(Math.max(1, product.quantity), q + 1))
                    }
                    disabled={qty >= product.quantity}
                    className="size-9 rounded-lg flex items-center justify-center text-primary-600 hover:bg-white hover:shadow-xs disabled:opacity-40 transition-all"
                    aria-label="Increase quantity"
                  >
                    <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                  </button>
                </div>
                <span className="text-xs text-gray-500">
                  {product.quantity} available
                </span>
              </div>

              <div className="rounded-xl bg-gray-50 border border-gray-100 px-4 py-3 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">Total Price:</span>
                <span className="text-xl font-bold text-primary-600">
                  {(effectivePrice * qty).toLocaleString()} EGP
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!inStock || addingCart || buyingNow}
                  onClick={handleAddToCart}
                  className="h-12 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-60"
                >
                  <FontAwesomeIcon
                    icon={addingCart ? faSpinner : faCartPlus}
                    spin={addingCart}
                    className="w-4 h-4"
                  />
                  <span>{addingCart ? "Adding..." : "Add to Cart"}</span>
                </button>

                <button
                  type="button"
                  disabled={!inStock || addingCart || buyingNow}
                  onClick={handleBuyNow}
                  className="h-12 rounded-xl bg-[#101828] hover:bg-gray-800 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-60"
                >
                  <FontAwesomeIcon
                    icon={buyingNow ? faSpinner : faBolt}
                    spin={buyingNow}
                    className="w-4 h-4"
                  />
                  <span>{buyingNow ? "Processing..." : "Buy Now"}</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleWishlist(productId)}
                  disabled={togglingWish}
                  className={`flex-1 h-11 rounded-xl border font-medium text-sm flex items-center justify-center gap-2 transition-colors ${
                    wishlisted
                      ? "border-red-200 bg-red-50 text-red-600"
                      : "border-gray-200 bg-white text-gray-700 hover:border-red-200 hover:text-red-500"
                  }`}
                >
                  <FontAwesomeIcon
                    icon={wishlisted ? faHeartSolid : faHeartRegular}
                    className="w-4 h-4"
                  />
                  <span>
                    {wishlisted ? "Saved in Wishlist" : "Add to Wishlist"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share product"
                  className="h-11 px-4 rounded-xl border border-gray-200 bg-white text-gray-600 hover:border-primary-300 hover:text-primary-600 flex items-center justify-center gap-2 text-sm font-medium transition-colors"
                >
                  <FontAwesomeIcon icon={faShareNodes} className="w-4 h-4" />
                  <span className="hidden sm:inline">Share</span>
                </button>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="mt-6 pt-5 border-t border-gray-100 grid grid-cols-3 gap-3">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                  <FontAwesomeIcon icon={faTruck} className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#101828]">Free Delivery</p>
                  <p className="text-[11px] text-gray-500">Orders over 500 EGP</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                  <FontAwesomeIcon icon={faRotateLeft} className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#101828]">30 Days Return</p>
                  <p className="text-[11px] text-gray-500">Money back</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                  <FontAwesomeIcon icon={faShieldHalved} className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#101828]">Secure Payment</p>
                  <p className="text-[11px] text-gray-500">100% protected</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Tabbed Panel */}
        <div
          id="product-tabs"
          className="bg-white rounded-2xl border border-gray-100 shadow-xs mt-8 overflow-hidden"
        >
          <div className="flex border-b border-gray-100 overflow-x-auto">
            {(
              [
                { key: "details", label: "Product Details" },
                { key: "reviews", label: `Reviews (${reviews.length})` },
                { key: "shipping", label: "Shipping & Returns" },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-6 py-4 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                    active
                      ? "border-primary-600 text-primary-600 bg-primary-50/30"
                      : "border-transparent text-gray-500 hover:text-[#101828]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-6 sm:p-8">
            {activeTab === "details" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-[#101828] mb-2">
                    About this Product
                  </h2>
                  <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                    {product.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded-2xl bg-gray-50 p-5 border border-gray-100 space-y-3">
                    <h3 className="font-bold text-sm text-[#101828]">
                      Product Information
                    </h3>
                    <dl className="space-y-2.5 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Category</dt>
                        <dd className="font-medium text-[#101828]">
                          {product.category?.name || "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Subcategory</dt>
                        <dd className="font-medium text-[#101828]">
                          {product.subcategory?.[0]?.name || "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Brand</dt>
                        <dd className="font-medium text-[#101828]">
                          {product.brand?.name || "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Items Sold</dt>
                        <dd className="font-medium text-[#101828]">
                          {product.sold ?? 0}+ sold
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-500">Availability</dt>
                        <dd className="font-medium text-primary-700">
                          {product.quantity} units in stock
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="rounded-2xl bg-gray-50 p-5 border border-gray-100 space-y-3">
                    <h3 className="font-bold text-sm text-[#101828]">Key Features</h3>
                    <ul className="space-y-2.5 text-sm text-gray-600">
                      {[
                        "100% Authentic & Verified Product",
                        "Fast 24–48 Hour Express Delivery",
                        "14-Day Hassle-Free Return Guarantee",
                        "Quality Checked Before Dispatch",
                      ].map((feat) => (
                        <li key={feat} className="flex items-center gap-2.5">
                          <span className="size-5 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center shrink-0">
                            <FontAwesomeIcon icon={faCheck} className="w-2.5 h-2.5" />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="space-y-8">
                {/* Summary + Write Review Form */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-4 rounded-2xl bg-gray-50 border border-gray-100 p-6 text-center space-y-2">
                    <div className="text-4xl font-bold text-[#101828]">
                      {product.ratingsAverage?.toFixed(1)}
                    </div>
                    <div className="flex justify-center">
                      <RatingStars rating={product.ratingsAverage} />
                    </div>
                    <p className="text-xs text-gray-500">
                      Based on {reviews.length || product.ratingsQuantity} customer reviews
                    </p>
                  </div>

                  <div className="lg:col-span-8 rounded-2xl border border-gray-100 p-6 bg-white">
                    <h3 className="font-bold text-base text-[#101828] mb-3">
                      Write a Customer Review
                    </h3>
                    {isAuthenticated ? (
                      <form onSubmit={handleCreateReview} className="space-y-4">
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-gray-600 font-medium">
                            Your Rating:
                          </span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setReviewRating(star)}
                                className="p-1 text-lg transition-transform hover:scale-110"
                                aria-label={`Rate ${star} stars`}
                              >
                                <FontAwesomeIcon
                                  icon={faStar}
                                  className={`w-5 h-5 ${
                                    star <= reviewRating
                                      ? "text-amber-400"
                                      : "text-gray-200"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <textarea
                          rows={3}
                          value={reviewText}
                          onChange={(e) => setReviewText(e.target.value)}
                          placeholder="Share your thoughts on product quality, fit, and delivery..."
                          className="w-full rounded-xl border border-gray-200 p-3 text-sm text-[#101828] focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                        />

                        <button
                          type="submit"
                          disabled={submittingReview}
                          className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 inline-flex items-center gap-2"
                        >
                          {submittingReview && (
                            <FontAwesomeIcon
                              icon={faSpinner}
                              spin
                              className="w-3.5 h-3.5"
                            />
                          )}
                          <span>Submit Review</span>
                        </button>
                      </form>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-4 py-2">
                        <p className="text-sm text-gray-500">
                          Sign in to rate this product and share your feedback.
                        </p>
                        <Link
                          href="/login"
                          className="px-4 py-2 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors"
                        >
                          Sign In to Review
                        </Link>
                      </div>
                    )}
                  </div>
                </div>

                {/* Reviews List */}
                <div className="space-y-4">
                  <h3 className="font-bold text-base text-[#101828]">
                    Customer Reviews ({reviews.length})
                  </h3>

                  {reviews.length === 0 ? (
                    <p className="text-sm text-gray-500 py-6 text-center bg-gray-50 rounded-xl">
                      No reviews yet. Be the first to review this product!
                    </p>
                  ) : (
                    reviews.map((rev) => {
                      const isOwner = Boolean(userId && rev.user?._id === userId);
                      const isEditing = editingReviewId === rev._id;
                      const initial = (rev.user?.name || "U").charAt(0).toUpperCase();

                      return (
                        <div
                          key={rev._id}
                          className="rounded-2xl border border-gray-100 p-5 bg-white space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="size-10 rounded-full bg-primary-100 text-primary-700 font-bold text-sm flex items-center justify-center shrink-0">
                                {initial}
                              </div>
                              <div>
                                <p className="font-semibold text-sm text-[#101828]">
                                  {rev.user?.name || "Customer"}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <RatingStars rating={rev.rating} />
                                  {rev.createdAt && (
                                    <span className="text-xs text-gray-400">
                                      {new Date(rev.createdAt).toLocaleDateString()}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleInspectReview(rev._id)}
                                className="px-2.5 py-1 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:border-primary-300 hover:text-primary-600 inline-flex items-center gap-1"
                              >
                                <FontAwesomeIcon icon={faInfoCircle} className="w-3 h-3" />
                                <span>Details</span>
                              </button>

                              {isOwner && !isEditing && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingReviewId(rev._id);
                                      setEditText(rev.review);
                                      setEditRating(rev.rating);
                                    }}
                                    className="px-2.5 py-1 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:border-primary-300 hover:text-primary-600 inline-flex items-center gap-1"
                                  >
                                    <FontAwesomeIcon icon={faPen} className="w-3 h-3" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteReview(rev._id)}
                                    className="px-2.5 py-1 rounded-lg border border-red-200 text-xs font-medium text-red-600 hover:bg-red-50 inline-flex items-center gap-1"
                                  >
                                    <FontAwesomeIcon icon={faTrash} className="w-3 h-3" />
                                    <span>Delete</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {isEditing ? (
                            <div className="space-y-3 pt-2">
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <button
                                    key={s}
                                    type="button"
                                    onClick={() => setEditRating(s)}
                                    className="p-0.5"
                                  >
                                    <FontAwesomeIcon
                                      icon={faStar}
                                      className={`w-4 h-4 ${
                                        s <= editRating ? "text-amber-400" : "text-gray-200"
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                              <textarea
                                rows={2}
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 p-2.5 text-sm focus:border-primary-500 focus:outline-none"
                              />
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={savingEdit}
                                  onClick={() => handleSaveEdit(rev._id)}
                                  className="px-4 py-1.5 rounded-lg bg-primary-600 text-white text-xs font-semibold hover:bg-primary-700"
                                >
                                  {savingEdit ? "Saving..." : "Save Changes"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingReviewId(null)}
                                  className="px-4 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm text-gray-700 leading-relaxed">
                              {rev.review}
                            </p>
                          )}

                          {inspectedReview?._id === rev._id && (
                            <div className="rounded-xl bg-gray-50 border border-gray-200 p-3 text-xs text-gray-600 flex flex-wrap gap-4">
                              <span>
                                <strong>Review ID:</strong> {inspectedReview._id}
                              </span>
                              <span>
                                <strong>Verified Rating:</strong> {inspectedReview.rating}/5
                              </span>
                              {inspectedReview.updatedAt && (
                                <span>
                                  <strong>Updated:</strong>{" "}
                                  {new Date(inspectedReview.updatedAt).toLocaleString()}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {activeTab === "shipping" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-primary-50/50 border border-primary-100 p-5 space-y-2">
                  <h3 className="font-bold text-sm text-[#101828]">
                    Delivery &amp; Shipping Policy
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Orders placed before 2:00 PM are dispatched the same business day.
                    Standard delivery takes 1–3 business days across Egypt. Free shipping
                    applies automatically on orders over 500 EGP.
                  </p>
                </div>

                <div className="rounded-2xl bg-gray-50 border border-gray-100 p-5 space-y-2">
                  <h3 className="font-bold text-sm text-[#101828]">
                    Returns &amp; Refunds
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    You can return any unused item in its original packaging within 14 days
                    of delivery (up to 30 days for manufacturing defects) for a full refund or
                    replacement.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom You May Also Like */}
        {related.length > 0 && (
          <section className="mt-12 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-1.5 h-7 rounded-full bg-primary-600" />
                <h2 className="text-2xl font-bold text-[#101828]">
                  You May Also Like
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!canPrevRelated}
                  onClick={() => setRelatedOffset((o) => Math.max(0, o - 1))}
                  className="size-10 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:border-primary-500 hover:text-primary-600 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  aria-label="Previous related products"
                >
                  <FontAwesomeIcon icon={faChevronLeft} className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!canNextRelated}
                  onClick={() =>
                    setRelatedOffset((o) =>
                      Math.min(Math.max(0, related.length - 5), o + 1)
                    )
                  }
                  className="size-10 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:border-primary-500 hover:text-primary-600 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  aria-label="Next related products"
                >
                  <FontAwesomeIcon icon={faChevronRight} className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
              {visibleRelated.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      <FeaturesBar />
    </div>
  );
}
