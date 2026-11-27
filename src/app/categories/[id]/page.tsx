"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLayerGroup, faArrowLeft, faTag } from "@fortawesome/free-solid-svg-icons";
import {
  getCategoryById,
  getProducts,
  getSubCategoriesOnCategory,
  getSubCategoryById,
} from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import type { Category, Product, SubCategory } from "@/types/api";

export default function CategoryDetailsPage() {
  const params = useParams<{ id: string }>();
  const categoryId = params?.id || "";

  const [category, setCategory] = useState<Category | null>(null);
  const [subcategories, setSubcategories] = useState<SubCategory[]>([]);
  const [selectedSubId, setSelectedSubId] = useState<string>("");
  const [selectedSubDetail, setSelectedSubDetail] = useState<SubCategory | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!categoryId) return;
    let active = true;
    async function loadBase() {
      setLoading(true);
      try {
        const [catRes, subRes] = await Promise.all([
          getCategoryById(categoryId),
          getSubCategoriesOnCategory(categoryId),
        ]);
        if (!active) return;
        setCategory(catRes.data);
        setSubcategories(subRes.data || []);
      } catch {
        // Ignore if transient
      }
    }
    loadBase();
    return () => {
      active = false;
    };
  }, [categoryId]);

  useEffect(() => {
    if (!categoryId) return;
    let active = true;
    async function loadProducts() {
      setLoading(true);
      try {
        const prodRes = await getProducts({
          "category[in]": categoryId,
          ...(selectedSubId ? { "subcategory[in]": selectedSubId } : {}),
          limit: 40,
        });
        if (!active) return;
        setProducts(prodRes.data || []);

        if (selectedSubId) {
          getSubCategoryById(selectedSubId)
            .then((r) => active && setSelectedSubDetail(r.data))
            .catch(() => {});
        } else {
          setSelectedSubDetail(null);
        }
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProducts();
    return () => {
      active = false;
    };
  }, [categoryId, selectedSubId]);

  return (
    <div className="min-h-screen bg-gray-50/50 pb-16">
      {/* Green Gradient Banner */}
      <div
        className="w-full py-14"
        style={{
          backgroundImage:
            "linear-gradient(173deg, #16a34a 0%, #22c55e 50%, #4ade80 100%)",
        }}
      >
        <div className="container-fresh space-y-6">
          <nav className="flex items-center gap-2 text-sm font-medium">
            <Link href="/" className="text-white/70 hover:text-white transition-colors">
              Home
            </Link>
            <span className="text-white/40">/</span>
            <Link
              href="/categories"
              className="text-white/70 hover:text-white transition-colors"
            >
              Categories
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-white">{category?.name || "Category"}</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-5">
              <div className="size-16 rounded-2xl bg-white/20 backdrop-blur-sm ring-1 ring-white/30 shadow-xl overflow-hidden flex items-center justify-center text-white shrink-0">
                {category?.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FontAwesomeIcon icon={faLayerGroup} className="w-7 h-7" />
                )}
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                  {category?.name || "Category Details"}
                </h1>
                <p className="text-white/85 text-base mt-1">
                  {selectedSubDetail
                    ? `Filtered by subcategory: ${selectedSubDetail.name}`
                    : `Explore all products in ${category?.name || "this category"}`}
                </p>
              </div>
            </div>

            <Link
              href="/categories"
              className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white font-semibold px-4 py-2.5 rounded-xl backdrop-blur-sm transition-colors self-start sm:self-auto"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5" />
              <span>All Categories</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="container-fresh pt-8 space-y-8">
        {/* Subcategories Filter Bar */}
        {subcategories.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#101828]">
              <FontAwesomeIcon icon={faTag} className="w-4 h-4 text-primary-600" />
              <span>Subcategories</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedSubId("")}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  selectedSubId === ""
                    ? "bg-primary-600 text-white shadow-sm"
                    : "bg-gray-100 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
                }`}
              >
                All ({category?.name})
              </button>
              {subcategories.map((sub) => (
                <button
                  key={sub._id}
                  type="button"
                  onClick={() => setSelectedSubId(sub._id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                    selectedSubId === sub._id
                      ? "bg-primary-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-700 hover:bg-primary-50 hover:text-primary-600"
                  }`}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-[394px] rounded-xl bg-white animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center space-y-3">
            <h2 className="text-xl font-bold text-[#101828]">No products found</h2>
            <p className="text-gray-500 text-sm">
              There are currently no products matching this category filter.
            </p>
            {selectedSubId ? (
              <button
                type="button"
                onClick={() => setSelectedSubId("")}
                className="px-5 py-2.5 rounded-xl bg-primary-600 text-white font-semibold text-sm cursor-pointer"
              >
                Show All in {category?.name}
              </button>
            ) : (
              <Link
                href="/products"
                className="inline-block px-5 py-2.5 rounded-xl bg-primary-600 text-white font-semibold text-sm"
              >
                Browse All Products
              </Link>
            )}
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-500">
              Showing <span className="font-semibold text-[#101828]">{products.length}</span>{" "}
              products
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
