"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLayerGroup, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { getCategories } from "@/lib/api";
import type { Category } from "@/types/api";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50/50 pb-16">
      {/* Green Gradient Banner */}
      <div
        className="w-full py-16"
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
            <span className="text-white">Categories</span>
          </nav>

          <div className="flex items-center gap-5">
            <div className="size-16 rounded-2xl bg-white/20 backdrop-blur-sm ring-1 ring-white/30 shadow-xl flex items-center justify-center text-white shrink-0">
              <FontAwesomeIcon icon={faLayerGroup} className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                All Categories
              </h1>
              <p className="text-white/80 text-base mt-1">
                Browse our wide range of product categories
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="container-fresh pt-10">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="h-[345px] rounded-2xl bg-white border border-gray-100 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/categories/${cat._id}`}
                className="group bg-white rounded-2xl border border-gray-100 hover:border-primary-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all p-6 flex flex-col items-center text-center"
              >
                <div className="w-full aspect-square rounded-xl bg-gray-50 overflow-hidden mb-4">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h3 className="font-bold text-base text-[#101828] group-hover:text-primary-600 transition-colors">
                  {cat.name}
                </h3>
                <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-primary-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>View Subcategories</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
