"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTags, faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { getBrandById, getProducts } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import type { Brand, Product } from "@/types/api";

export default function BrandDetailsPage() {
  const params = useParams<{ id: string }>();
  const brandId = params?.id || "";

  const [brand, setBrand] = useState<Brand | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [sort, setSort] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!brandId) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [brandRes, prodRes] = await Promise.all([
          getBrandById(brandId),
          getProducts({ brand: brandId, sort: sort || undefined, limit: 40 }),
        ]);
        if (!active) return;
        setBrand(brandRes.data);
        setProducts(prodRes.data || []);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [brandId, sort]);

  return (
    <div className="min-h-screen bg-gray-50/50 pb-16">
      {/* Purple Gradient Banner */}
      <div
        className="w-full py-14"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #7c3aed 0%, #9333ea 50%, #a855f7 100%)",
        }}
      >
        <div className="container-fresh space-y-6">
          <nav className="flex items-center gap-2 text-sm font-medium">
            <Link href="/" className="text-white/70 hover:text-white transition-colors">
              Home
            </Link>
            <span className="text-white/40">/</span>
            <Link href="/brands" className="text-white/70 hover:text-white transition-colors">
              Brands
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-white">{brand?.name || "Brand"}</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-5">
              <div className="size-16 rounded-2xl bg-white p-2 shadow-xl flex items-center justify-center shrink-0 overflow-hidden">
                {brand?.image ? (
                  <img
                    src={brand.image}
                    alt={brand.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <FontAwesomeIcon icon={faTags} className="w-7 h-7 text-purple-600" />
                )}
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                  {brand?.name || "Brand Products"}
                </h1>
                <p className="text-white/85 text-base mt-1">
                  Explore authentic products from {brand?.name || "this brand"}
                </p>
              </div>
            </div>

            <Link
              href="/brands"
              className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white font-semibold px-4 py-2.5 rounded-xl backdrop-blur-sm transition-colors self-start sm:self-auto"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5" />
              <span>All Brands</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Products Section */}
      <div className="container-fresh pt-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-gray-500">
            Showing <span className="font-semibold text-[#101828]">{products.length}</span>{" "}
            products
          </p>

          <div className="flex items-center gap-2">
            <label htmlFor="brand-sort" className="text-sm text-gray-500">
              Sort by:
            </label>
            <select
              id="brand-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm text-gray-700 focus:outline-none focus:border-purple-600"
            >
              <option value="">Featured</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="-ratingsAverage">Top Rated</option>
            </select>
          </div>
        </div>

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
              No products are currently listed under this brand.
            </p>
            <Link
              href="/products"
              className="inline-block px-5 py-2.5 rounded-xl bg-primary-600 text-white font-semibold text-sm"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
