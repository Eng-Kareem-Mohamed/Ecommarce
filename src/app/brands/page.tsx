"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTags, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { getBrands } from "@/lib/api";
import type { Brand } from "@/types/api";

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBrands({ limit: 60 })
      .then((res) => setBrands(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50/50 pb-16">
      {/* Purple Gradient Banner matching Figma */}
      <div
        className="w-full py-16"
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
            <span className="text-white">Brands</span>
          </nav>

          <div className="flex items-center gap-5">
            <div className="size-16 rounded-2xl bg-white/20 backdrop-blur-sm ring-1 ring-white/30 shadow-xl flex items-center justify-center text-white shrink-0">
              <FontAwesomeIcon icon={faTags} className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                Top Brands
              </h1>
              <p className="text-white/85 text-base mt-1">
                Shop from your favorite brands
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Brands 6-Col Grid */}
      <div className="container-fresh pt-10">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
            {Array.from({ length: 18 }).map((_, i) => (
              <div
                key={i}
                className="h-[288px] rounded-2xl bg-white border border-gray-100 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
            {brands.map((brand) => (
              <Link
                key={brand._id}
                href={`/brands/${brand._id}`}
                className="group bg-white rounded-2xl border border-gray-100 hover:border-purple-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all p-5 flex flex-col items-center text-center"
              >
                <div className="w-full aspect-square rounded-xl bg-gray-50/70 p-4 flex items-center justify-center overflow-hidden mb-3">
                  <img
                    src={brand.image}
                    alt={brand.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h3 className="font-semibold text-sm text-[#101828] group-hover:text-purple-600 transition-colors">
                  {brand.name}
                </h3>
                <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>View Products</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-2.5 h-2.5" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
