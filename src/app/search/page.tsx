"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCartPlus,
  faChevronLeft,
  faChevronRight,
  faFilter,
  faGrip,
  faHeart as faHeartSolid,
  faList,
  faMagnifyingGlass,
  faRotateLeft,
  faSliders,
  faSpinner,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { faHeart as faHeartRegular } from "@fortawesome/free-regular-svg-icons";
import { getBrands, getCategories, getProducts } from "@/lib/api";
import { ProductCard, RatingStars } from "@/components/ProductCard";
import { FeaturesBar } from "@/components/FeaturesBar";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import type { Brand, Category, PaginationMetadata, Product } from "@/types/api";

const SORT_OPTIONS = [
  { label: "Relevance", value: "" },
  { label: "Price: Low to High", value: "price" },
  { label: "Price: High to Low", value: "-price" },
  { label: "Top Rated", value: "-ratingsAverage" },
  { label: "Best Selling", value: "-sold" },
  { label: "Newest", value: "-createdAt" },
];

const QUICK_PRICE_CHIPS = [
  { label: "Under 500", min: "", max: "500" },
  { label: "Under 1K", min: "", max: "1000" },
  { label: "Under 5K", min: "", max: "5000" },
  { label: "Under 10K", min: "", max: "10000" },
];

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addItem, mutatingProductId } = useCart();
  const { isInWishlist, toggleWishlist, mutatingId } = useWishlist();

  const urlKeyword = searchParams.get("keyword") || "";
  const urlBrand = searchParams.get("brand") || "";
  const urlCategories = searchParams.getAll("category").filter(Boolean);
  const urlSubcategory = searchParams.get("subcategory") || "";
  const urlPriceGte = searchParams.get("priceGte") || "";
  const urlPriceLte = searchParams.get("priceLte") || "";
  const urlSort = searchParams.get("sort") || "";
  const urlPage = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const [keywordState, setKeywordState] = useState({
    synced: urlKeyword,
    value: urlKeyword,
  });
  const [minPriceState, setMinPriceState] = useState({
    synced: urlPriceGte,
    value: urlPriceGte,
  });
  const [maxPriceState, setMaxPriceState] = useState({
    synced: urlPriceLte,
    value: urlPriceLte,
  });

  const keywordInput =
    keywordState.synced === urlKeyword ? keywordState.value : urlKeyword;
  const minPriceInput =
    minPriceState.synced === urlPriceGte ? minPriceState.value : urlPriceGte;
  const maxPriceInput =
    maxPriceState.synced === urlPriceLte ? maxPriceState.value : urlPriceLte;

  const setKeywordInput = (v: string) =>
    setKeywordState({ synced: urlKeyword, value: v });
  const setMinPriceInput = (v: string) =>
    setMinPriceState({ synced: urlPriceGte, value: v });
  const setMaxPriceInput = (v: string) =>
    setMaxPriceState({ synced: urlPriceLte, value: v });

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [metadata, setMetadata] = useState<PaginationMetadata | null>(null);
  const [resultsCount, setResultsCount] = useState(0);

  useEffect(() => {
    Promise.all([
      getCategories({ limit: 40 }).catch(() => null),
      getBrands({ limit: 60 }).catch(() => null),
    ]).then(([catRes, brandRes]) => {
      if (catRes?.data) setCategories(catRes.data);
      if (brandRes?.data) setBrands(brandRes.data);
    });
  }, []);

  const categoriesKey = urlCategories.join(",");
  const queryKey = `${urlPage}|${urlKeyword}|${urlBrand}|${categoriesKey}|${urlSubcategory}|${urlPriceGte}|${urlPriceLte}|${urlSort}`;
  const [loadedQueryKey, setLoadedQueryKey] = useState("");
  const loading = loadedQueryKey !== queryKey;

  useEffect(() => {
    let active = true;
    const baseFilters = {
      brand: urlBrand || undefined,
      "category[in]": urlCategories.length > 0 ? urlCategories : undefined,
      "subcategory[in]": urlSubcategory || undefined,
      "price[gte]": urlPriceGte || undefined,
      "price[lte]": urlPriceLte || undefined,
      sort: urlSort || undefined,
    };

    async function fetchResults() {
      try {
        const res = await getProducts({
          ...baseFilters,
          limit: 16,
          page: urlPage,
          keyword: urlKeyword || undefined,
        });

        let list = res.data || [];
        let meta = res.metadata || null;
        let total = res.results ?? list.length;

        // Route's backend ?keyword parameter can return empty on partial/case-insensitive words;
        // fall back cleanly to matching across title, description, category, subcategory, and brand.
        const kw = urlKeyword.trim().toLowerCase();
        if (kw && list.length === 0) {
          const allFiltered = await getProducts({
            ...baseFilters,
            limit: 100,
          });
          const matched = (allFiltered.data || []).filter((item) => {
            const haystack = [
              item.title,
              item.description,
              item.category?.name,
              item.brand?.name,
              ...(item.subcategory || []).map((s) => s.name),
            ]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();
            return haystack.includes(kw);
          });

          const pageSize = 16;
          const totalPages = Math.max(1, Math.ceil(matched.length / pageSize));
          const safePage = Math.min(urlPage, totalPages);
          const start = (safePage - 1) * pageSize;

          list = matched.slice(start, start + pageSize);
          total = matched.length;
          meta = {
            currentPage: safePage,
            numberOfPages: totalPages,
            limit: pageSize,
          };
        }

        if (!active) return;
        setProducts(list);
        setMetadata(meta);
        setResultsCount(total);
      } catch {
        if (!active) return;
        setProducts([]);
        setMetadata(null);
        setResultsCount(0);
      } finally {
        if (active) setLoadedQueryKey(queryKey);
      }
    }

    fetchResults();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  function pushParams(overrides: {
    keyword?: string;
    brand?: string;
    categories?: string[];
    subcategory?: string;
    priceGte?: string;
    priceLte?: string;
    sort?: string;
    page?: number;
  }) {
    const sp = new URLSearchParams();
    const nextKeyword =
      overrides.keyword !== undefined ? overrides.keyword : urlKeyword;
    const nextBrand = overrides.brand !== undefined ? overrides.brand : urlBrand;
    const nextCats =
      overrides.categories !== undefined ? overrides.categories : urlCategories;
    const nextSub =
      overrides.subcategory !== undefined ? overrides.subcategory : urlSubcategory;
    const nextMin =
      overrides.priceGte !== undefined ? overrides.priceGte : urlPriceGte;
    const nextMax =
      overrides.priceLte !== undefined ? overrides.priceLte : urlPriceLte;
    const nextSort = overrides.sort !== undefined ? overrides.sort : urlSort;
    const nextPage = overrides.page !== undefined ? overrides.page : 1;

    if (nextKeyword.trim()) sp.set("keyword", nextKeyword.trim());
    if (nextBrand) sp.set("brand", nextBrand);
    for (const c of nextCats) {
      if (c) sp.append("category", c);
    }
    if (nextSub) sp.set("subcategory", nextSub);
    if (nextMin) sp.set("priceGte", nextMin);
    if (nextMax) sp.set("priceLte", nextMax);
    if (nextSort) sp.set("sort", nextSort);
    if (nextPage > 1) sp.set("page", String(nextPage));

    const qs = sp.toString();
    router.replace(qs ? `/search?${qs}` : "/search", { scroll: false });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushParams({ keyword: keywordInput, page: 1 });
  }

  function toggleCategory(catId: string) {
    const exists = urlCategories.includes(catId);
    const nextCats = exists
      ? urlCategories.filter((id) => id !== catId)
      : [...urlCategories, catId];
    pushParams({ categories: nextCats, page: 1 });
  }

  function applyPriceRange(e: React.FormEvent) {
    e.preventDefault();
    pushParams({
      priceGte: minPriceInput.trim(),
      priceLte: maxPriceInput.trim(),
      page: 1,
    });
  }

  function clearAllFilters() {
    setKeywordInput("");
    setMinPriceInput("");
    setMaxPriceInput("");
    router.replace("/search", { scroll: false });
  }

  const activeFilterCount =
    (urlKeyword ? 1 : 0) +
    urlCategories.length +
    (urlBrand ? 1 : 0) +
    (urlSubcategory ? 1 : 0) +
    (urlPriceGte || urlPriceLte ? 1 : 0);

  const totalPages = metadata?.numberOfPages || 1;
  const selectedBrandObj = brands.find((b) => b._id === urlBrand);

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Top White Search Header */}
      <div className="bg-white border-b border-gray-100 py-6">
        <div className="container-fresh space-y-4">
          <nav className="flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-primary-600 transition-colors">
              Home
            </Link>
            <span className="text-gray-300">/</span>
            <span className="text-[#101828] font-medium">Search Results</span>
          </nav>

          <form onSubmit={handleSearchSubmit} className="max-w-[672px]">
            <div className="relative flex items-center gap-2">
              <div className="relative flex-1">
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  type="text"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  placeholder="Search for products..."
                  className="w-full h-12 pl-11 pr-10 rounded-xl border border-gray-200 bg-gray-50/60 focus:bg-white text-sm text-[#101828] placeholder:text-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all"
                />
                {keywordInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setKeywordInput("");
                      pushParams({ keyword: "", page: 1 });
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                    aria-label="Clear search query"
                  >
                    <FontAwesomeIcon icon={faXmark} className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="h-12 px-6 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors shrink-0 shadow-xs"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Results & Filters Container */}
      <div className="container-fresh py-8">
        {/* Mobile Filter Trigger */}
        <div className="flex items-center justify-between lg:hidden mb-4">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm font-semibold text-[#101828] shadow-xs"
          >
            <FontAwesomeIcon icon={faSliders} className="w-4 h-4 text-primary-600" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-red-600 hover:text-red-700"
            >
              Clear All
            </button>
          )}
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Left Filter Sidebar */}
          <aside
            className={`w-full lg:w-64 shrink-0 ${
              mobileFiltersOpen ? "block" : "hidden lg:block"
            }`}
          >
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs space-y-6 lg:sticky lg:top-24">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <FontAwesomeIcon
                    icon={faFilter}
                    className="w-3.5 h-3.5 text-primary-600"
                  />
                  <h2 className="font-bold text-base text-[#101828]">Filters</h2>
                </div>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs font-semibold text-primary-600 hover:text-primary-700 transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Categories Multi-Select */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#101828]">Categories</h3>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {categories.map((cat) => {
                    const checked = urlCategories.includes(cat._id);
                    return (
                      <label
                        key={cat._id}
                        className="flex items-center gap-2.5 text-sm text-gray-600 hover:text-[#101828] cursor-pointer py-0.5"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCategory(cat._id)}
                          className="size-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 accent-[#16a34a]"
                        />
                        <span className={checked ? "font-medium text-primary-700" : ""}>
                          {cat.name}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Price Range */}
              <div className="space-y-3 pt-4 border-t border-gray-100">
                <h3 className="text-sm font-semibold text-[#101828]">Price Range</h3>
                <form onSubmit={applyPriceRange} className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-gray-500 mb-1">
                        Min (EGP)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={minPriceInput}
                        onChange={(e) => setMinPriceInput(e.target.value)}
                        placeholder="0"
                        className="w-full h-9 px-2.5 rounded-lg border border-gray-200 text-xs text-[#101828] focus:border-primary-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-500 mb-1">
                        Max (EGP)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={maxPriceInput}
                        onChange={(e) => setMaxPriceInput(e.target.value)}
                        placeholder="50000"
                        className="w-full h-9 px-2.5 rounded-lg border border-gray-200 text-xs text-[#101828] focus:border-primary-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-gray-100 hover:bg-primary-600 hover:text-white text-xs font-semibold text-[#101828] transition-colors"
                  >
                    Apply Price
                  </button>
                </form>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK_PRICE_CHIPS.map((chip) => {
                    const active =
                      urlPriceGte === chip.min && urlPriceLte === chip.max;
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() =>
                          pushParams({
                            priceGte: chip.min,
                            priceLte: chip.max,
                            page: 1,
                          })
                        }
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                          active
                            ? "bg-primary-50 border-primary-300 text-primary-700"
                            : "bg-white border-gray-200 text-gray-600 hover:border-primary-300"
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Brands Filter */}
              <div className="space-y-3 pt-4 border-t border-gray-100">
                <h3 className="text-sm font-semibold text-[#101828]">Brands</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  <label className="flex items-center gap-2.5 text-sm text-gray-600 hover:text-[#101828] cursor-pointer py-0.5">
                    <input
                      type="radio"
                      name="brand-filter"
                      checked={!urlBrand}
                      onChange={() => pushParams({ brand: "", page: 1 })}
                      className="size-4 border-gray-300 text-primary-600 accent-[#16a34a]"
                    />
                    <span className={!urlBrand ? "font-medium text-primary-700" : ""}>
                      All Brands
                    </span>
                  </label>
                  {brands.map((brand) => {
                    const selected = urlBrand === brand._id;
                    return (
                      <label
                        key={brand._id}
                        className="flex items-center gap-2.5 text-sm text-gray-600 hover:text-[#101828] cursor-pointer py-0.5"
                      >
                        <input
                          type="radio"
                          name="brand-filter"
                          checked={selected}
                          onChange={() => pushParams({ brand: brand._id, page: 1 })}
                          className="size-4 border-gray-300 text-primary-600 accent-[#16a34a]"
                        />
                        <span className={selected ? "font-medium text-primary-700" : ""}>
                          {brand.name}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>

          {/* Right Main Results */}
          <div className="flex-1 min-w-0 w-full">
            {/* Active Filter Badges */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {urlKeyword && (
                  <button
                    type="button"
                    onClick={() => pushParams({ keyword: "", page: 1 })}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 border border-primary-200 text-primary-700 text-xs font-medium hover:bg-primary-100"
                  >
                    <span>Search: &ldquo;{urlKeyword}&rdquo;</span>
                    <FontAwesomeIcon icon={faXmark} className="w-3 h-3" />
                  </button>
                )}
                {urlCategories.map((catId) => {
                  const catName =
                    categories.find((c) => c._id === catId)?.name || "Category";
                  return (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => toggleCategory(catId)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 border border-primary-200 text-primary-700 text-xs font-medium hover:bg-primary-100"
                    >
                      <span>{catName}</span>
                      <FontAwesomeIcon icon={faXmark} className="w-3 h-3" />
                    </button>
                  );
                })}
                {selectedBrandObj && (
                  <button
                    type="button"
                    onClick={() => pushParams({ brand: "", page: 1 })}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-xs font-medium hover:bg-purple-100"
                  >
                    <span>Brand: {selectedBrandObj.name}</span>
                    <FontAwesomeIcon icon={faXmark} className="w-3 h-3" />
                  </button>
                )}
                {(urlPriceGte || urlPriceLte) && (
                  <button
                    type="button"
                    onClick={() =>
                      pushParams({ priceGte: "", priceLte: "", page: 1 })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium hover:bg-amber-100"
                  >
                    <span>
                      Price: {urlPriceGte || "0"} - {urlPriceLte || "Max"} EGP
                    </span>
                    <FontAwesomeIcon icon={faXmark} className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            {/* Results Toolbar */}
            <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-gray-600">
                Showing{" "}
                <strong className="text-[#101828] font-semibold">
                  {products.length}
                </strong>{" "}
                {resultsCount > products.length ? `of ${resultsCount} ` : ""}
                products
                {urlKeyword ? (
                  <span>
                    {" "}
                    for{" "}
                    <strong className="text-[#101828]">
                      &ldquo;{urlKeyword}&rdquo;
                    </strong>
                  </span>
                ) : null}
              </p>

              <div className="flex items-center gap-3">
                {/* Grid / List View Switcher */}
                <div className="inline-flex items-center rounded-xl border border-gray-200 p-1 bg-gray-50">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    className={`size-8 rounded-lg flex items-center justify-center text-sm transition-colors ${
                      viewMode === "grid"
                        ? "bg-primary-600 text-white shadow-xs"
                        : "text-gray-500 hover:text-[#101828]"
                    }`}
                  >
                    <FontAwesomeIcon icon={faGrip} className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    className={`size-8 rounded-lg flex items-center justify-center text-sm transition-colors ${
                      viewMode === "list"
                        ? "bg-primary-600 text-white shadow-xs"
                        : "text-gray-500 hover:text-[#101828]"
                    }`}
                  >
                    <FontAwesomeIcon icon={faList} className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Sort Select */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-gray-500 hidden sm:inline">
                    Sort by:
                  </span>
                  <select
                    aria-label="Sort search results"
                    value={urlSort}
                    onChange={(e) => pushParams({ sort: e.target.value, page: 1 })}
                    className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-[#101828] focus:border-primary-500 focus:outline-none"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value || "rel"} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Product Results */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {Array.from({ length: 8 }).map((_, i) => (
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
                <h2 className="text-lg font-bold text-[#101828]">
                  No products found matching your criteria
                </h2>
                <p className="text-sm text-gray-500 max-w-md mx-auto">
                  Try removing some filters, adjusting your price range, or searching with
                  a different keyword.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
                >
                  <FontAwesomeIcon icon={faRotateLeft} className="w-3.5 h-3.5" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {products.map((product) => {
                  const id = product._id || product.id || "";
                  const hasDiscount =
                    typeof product.priceAfterDiscount === "number" &&
                    product.priceAfterDiscount > 0 &&
                    product.priceAfterDiscount < product.price;
                  const finalPrice = hasDiscount
                    ? product.priceAfterDiscount!
                    : product.price;
                  const inWish = isInWishlist(id);
                  const adding = mutatingProductId === id;
                  const togglingWish = mutatingId === id;

                  return (
                    <div
                      key={id}
                      className="bg-white rounded-2xl border border-gray-100 hover:border-primary-200 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row gap-5"
                    >
                      <Link
                        href={`/products/${id}`}
                        className="w-full sm:w-44 h-44 rounded-xl bg-gray-50 border border-gray-100 p-3 flex items-center justify-center shrink-0 overflow-hidden"
                      >
                        <img
                          src={product.imageCover}
                          alt={product.title}
                          className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                        />
                      </Link>

                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            {product.category?.name && (
                              <span className="px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 text-xs font-medium">
                                {product.category.name}
                              </span>
                            )}
                            {product.brand?.name && (
                              <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium">
                                {product.brand.name}
                              </span>
                            )}
                          </div>

                          <Link href={`/products/${id}`}>
                            <h3 className="text-base font-bold text-[#101828] hover:text-primary-600 transition-colors line-clamp-1">
                              {product.title}
                            </h3>
                          </Link>

                          <div className="flex items-center gap-2 mt-1.5">
                            <RatingStars rating={product.ratingsAverage} />
                            <span className="text-xs font-medium text-gray-600">
                              {product.ratingsAverage?.toFixed(1)} (
                              {product.ratingsQuantity})
                            </span>
                          </div>

                          <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                            {product.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-gray-100">
                          <div className="flex items-baseline gap-2">
                            <span className="text-xl font-bold text-[#101828]">
                              {finalPrice.toLocaleString()} EGP
                            </span>
                            {hasDiscount && (
                              <span className="text-sm text-gray-400 line-through">
                                {product.price.toLocaleString()} EGP
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleWishlist(id)}
                              disabled={togglingWish}
                              className={`size-10 rounded-xl border flex items-center justify-center transition-colors ${
                                inWish
                                  ? "border-red-200 bg-red-50 text-red-500"
                                  : "border-gray-200 bg-white text-gray-500 hover:border-red-200 hover:text-red-500"
                              }`}
                              aria-label="Toggle wishlist"
                            >
                              <FontAwesomeIcon
                                icon={inWish ? faHeartSolid : faHeartRegular}
                                className="w-4 h-4"
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() => addItem(id)}
                              disabled={adding}
                              className="inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors disabled:opacity-60"
                            >
                              <FontAwesomeIcon
                                icon={adding ? faSpinner : faCartPlus}
                                spin={adding}
                                className="w-4 h-4"
                              />
                              <span>Add to Cart</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Numbered Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={urlPage <= 1}
                  onClick={() => pushParams({ page: urlPage - 1 })}
                  className="size-10 rounded-xl border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:border-primary-500 hover:text-primary-600 disabled:opacity-40 disabled:pointer-events-none"
                  aria-label="Previous page"
                >
                  <FontAwesomeIcon icon={faChevronLeft} className="w-3.5 h-3.5" />
                </button>

                {Array.from({ length: totalPages }).map((_, idx) => {
                  const p = idx + 1;
                  const active = p === urlPage;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => pushParams({ page: p })}
                      className={`size-10 rounded-xl text-sm font-semibold transition-colors ${
                        active
                          ? "bg-primary-600 text-white shadow-sm"
                          : "bg-white border border-gray-200 text-gray-700 hover:border-primary-400 hover:text-primary-600"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={urlPage >= totalPages}
                  onClick={() => pushParams({ page: urlPage + 1 })}
                  className="size-10 rounded-xl border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:border-primary-500 hover:text-primary-600 disabled:opacity-40 disabled:pointer-events-none"
                  aria-label="Next page"
                >
                  <FontAwesomeIcon icon={faChevronRight} className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <FeaturesBar />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50/50 py-12">
          <div className="container-fresh grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="h-[460px] rounded-2xl bg-white animate-pulse" />
            <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[360px] rounded-2xl bg-white border border-gray-100 animate-pulse"
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
