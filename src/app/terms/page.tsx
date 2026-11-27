import React from "react";
import Link from "next/link";
import { FeaturesBar } from "@/components/FeaturesBar";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="container-fresh py-12 max-w-4xl">
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-primary-600 transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#101828] font-medium">Terms of Service &amp; Privacy</span>
        </nav>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 md:p-10 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-[#101828]">
              FreshCart Terms of Service &amp; Privacy Policy
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Last updated: November 2026
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#101828]">1. Account &amp; Orders</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              By creating an account on FreshCart, you agree to provide accurate delivery and
              contact information so orders can be fulfilled smoothly. Orders may be placed via
              Cash on Delivery or secure Stripe card payment.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#101828]">2. Shipping &amp; Returns</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Orders above 500 EGP qualify for free delivery. All eligible products include a
              14-day hassle-free return window from the date of delivery in original condition.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-[#101828]">3. Privacy &amp; Data Protection</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Your personal profile details, shipping addresses, and payment sessions are protected
              and transmitted securely over HTTPS. Card details are processed directly by Stripe and
              never stored on FreshCart servers.
            </p>
          </section>

          <div className="pt-4 border-t border-gray-100">
            <Link
              href="/products"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>

      <FeaturesBar />
    </div>
  );
}
