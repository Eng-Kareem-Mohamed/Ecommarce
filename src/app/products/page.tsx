"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBoxesStacked,
  faChevronLeft,
  faChevronRight,
  faMagnifyingGlass,
  faSliders,
} from "@fortawesome/free-solid-svg-icons";
import { getProducts } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import { FeaturesBar } from "@/components/FeaturesBar";
import type { PaginationMetadata, Product } from "@/types/api";

const SORT_OPTIONS = [
  { label: "Featured", value: "" },
  { label: "Price: Low to High", value: "price" },
  { label: "Price: High to Low", value: "-price" },
  { label: "Top Rated", value: "-ratingsAverage" },
  { label: "Best Selling", value: "-sold" },
  { label: "Newest Arrivals", value: "-createdAt" },
];

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialPage = Math.max(1, Number(searchParams.get("page") || "1") || 1);
  const initialSort = searchParams.get("sort") || "";

  const [products, setProducts] = useState<Product[]>([]);
  const [metadata, setMetadata] = useState<PaginationMetadata | null>(null);
  const [totalResults, setTotalResults] = useState(0);
  const [page, setPage] = useState(initialPage);
  const [sort, setSort] = useState(initialSort);
  const requestKey = `${page}|${sort}`;
  const [loadedKey, setLoadedKey] = useState("");
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let active = true;
    getProducts({
      limit: 20,
      page,
      sort: sort || undefined,
    })
      .then((res) => {
        if (!active) return;
        setProducts(res.data || []);
        setMetadata(res.metadata || null);
        setTotalResults(res.results || res.data?.length || 0);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [page, sort, requestKey]);

  function updateQuery(nextPage: number, nextSort: string) {
    const sp = new URLSearchParams();
    if (nextPage > 1) sp.set("page", String(nextPage));
    if (nextSort) sp.set("sort", nextSort);
    const qs = sp.toString();
    router.replace(qs ? `/products?${qs}` : "/products", { scroll: false });
  }

  function handleSortChange(nextSort: string) {
    setSort(nextSort);
    setPage(1);
    updateQuery(1, nextSort);
  }

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
    updateQuery(nextPage, sort);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const totalPages = metadata?.numberOfPages || 1;

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Green Gradient Banner */}
      <div
        className="w-full py-14 md:py-16"
        style={{
          backgroundImage:
            "linear-gradient(173deg, #16a34a 0%, #22c55e 50%, #4ade80 100%)",
        }}
      >
        <div className="container-fresh space-y-6">
          <nav className="flex items-center gap-2 text-sm font-medium">
            <Link href="/" className="text-white/75 hover:text-white transition-colors">
              Home
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-white">All Products</span>
          </nav>

          <div className="flex items-center gap-5">
            <div className="size-16 rounded-2xl bg-white/20 backdrop-blur-sm ring-1 ring-white/30 shadow-xl flex items-center justify-center text-white shrink-0">
              <FontAwesomeIcon icon={faBoxesStacked} className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                All Products
              </h1>
              <p className="text-white/85 text-base mt-1">
                Explore our complete product collection
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container-fresh py-10">
        {/* Toolbar */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <span>
              Showing{" "}
              <strong className="text-[#101828] font-semibold">
                {products.length}
              </strong>{" "}
              {totalResults > products.length ? `of ${totalResults} ` : ""}
              products
              {totalPages > 1 ? ` (Page ${page} of ${totalPages})` : ""}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/search"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50/50 transition-colors"
            >
              <FontAwesomeIcon icon={faSliders} className="w-3.5 h-3.5" />
              <span>Filter &amp; Search</span>
            </Link>

            <div className="flex items-center gap-2">
              <label htmlFor="products-sort" className="text-xs font-medium text-gray-500">
                Sort by:
              </label>
              <select
                id="products-sort"
                value={sort}
                onChange={(e) => handleSortChange(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-[#101828] focus:border-primary-500 focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value || "default"} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {Array.from({ length: 15 }).map((_, i) => (
              <div
                key={i}
                className="h-[360px] rounded-2xl bg-white border border-gray-100 animate-pulse"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center space-y-4">
            <div className="size-16 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
              <FontAwesomeIcon icon={faMagnifyingGlass} className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-semibold text-[#101828]">No products found</h2>
            <p className="text-sm text-gray-500">
              Try resetting your sort options or browsing categories.
            </p>
            <button
              type="button"
              onClick={() => handleSortChange("")}
              className="px-5 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors"
            >
              Reset View
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
              className="size-10 rounded-xl border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:border-primary-500 hover:text-primary-600 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              aria-label="Previous page"
            >
              <FontAwesomeIcon icon={faChevronLeft} className="w-3.5 h-3.5" />
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              const active = pageNum === page;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => handlePageChange(pageNum)}
                  className={`size-10 rounded-xl text-sm font-semibold transition-colors ${
                    active
                      ? "bg-primary-600 text-white shadow-sm"
                      : "bg-white border border-gray-200 text-gray-700 hover:border-primary-400 hover:text-primary-600"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
              className="size-10 rounded-xl border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:border-primary-500 hover:text-primary-600 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              aria-label="Next page"
            >
              <FontAwesomeIcon icon={faChevronRight} className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      <FeaturesBar />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50/50 py-16">
          <div className="container-fresh grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="h-[360px] rounded-2xl bg-white border border-gray-100 animate-pulse"
              />
            ))}
          </div>
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
