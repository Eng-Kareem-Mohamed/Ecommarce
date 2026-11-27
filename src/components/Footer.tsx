import React from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPhone,
  faEnvelope,
  faLocationDot,
  faCreditCard,
} from "@fortawesome/free-solid-svg-icons";
import {
  faFacebookF,
  faTwitter,
  faInstagram,
  faYoutube,
} from "@fortawesome/free-brands-svg-icons";
import { FeaturesBar } from "@/components/FeaturesBar";

export function Footer() {
  return (
    <>
      <FeaturesBar />
      <footer id="footer" className="bg-[#101828] text-gray-400 pt-12">
        <div className="container-fresh pb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
            {/* Brand Column */}
            <div className="lg:col-span-2 space-y-5">
              <Link
                href="/"
                className="inline-flex items-center bg-white px-4 py-2 rounded-lg"
              >
                <img
                  src="/images/freshcart-logo.svg"
                  alt="FreshCart"
                  className="h-8 w-auto"
                />
              </Link>
              <p className="text-sm leading-relaxed text-gray-400 max-w-md">
                FreshCart is your one-stop destination for quality products. From fashion to
                electronics, we bring you the best brands at competitive prices with a seamless
                shopping experience.
              </p>
              <div className="space-y-3 text-sm">
                <a
                  href="tel:+18001234567"
                  className="flex items-center gap-3 hover:text-white transition-colors"
                >
                  <FontAwesomeIcon icon={faPhone} className="w-4 h-4 text-primary-500" />
                  <span>+1 (800) 123-4567</span>
                </a>
                <a
                  href="mailto:support@freshcart.com"
                  className="flex items-center gap-3 hover:text-white transition-colors"
                >
                  <FontAwesomeIcon icon={faEnvelope} className="w-4 h-4 text-primary-500" />
                  <span>support@freshcart.com</span>
                </a>
                <div className="flex items-center gap-3">
                  <FontAwesomeIcon icon={faLocationDot} className="w-4 h-4 text-primary-500" />
                  <span>123 Commerce Street, New York, NY 10001</span>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-1">
                {[
                  { icon: faFacebookF, label: "Facebook" },
                  { icon: faTwitter, label: "Twitter" },
                  { icon: faInstagram, label: "Instagram" },
                  { icon: faYoutube, label: "YouTube" },
                ].map((social) => (
                  <a
                    key={social.label}
                    href="#"
                    aria-label={social.label}
                    className="size-10 rounded-full bg-[#1e2939] hover:bg-primary-600 text-gray-300 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <FontAwesomeIcon icon={social.icon} className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Shop */}
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-white">Shop</h3>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link href="/products" className="hover:text-white transition-colors">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link href="/categories" className="hover:text-white transition-colors">
                    Categories
                  </Link>
                </li>
                <li>
                  <Link href="/brands" className="hover:text-white transition-colors">
                    Brands
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?keyword=Electronics"
                    className="hover:text-white transition-colors"
                  >
                    Electronics
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?keyword=Men"
                    className="hover:text-white transition-colors"
                  >
                    Men&apos;s Fashion
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?keyword=Women"
                    className="hover:text-white transition-colors"
                  >
                    Women&apos;s Fashion
                  </Link>
                </li>
              </ul>
            </div>

            {/* Account */}
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-white">Account</h3>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link href="/profile" className="hover:text-white transition-colors">
                    My Account
                  </Link>
                </li>
                <li>
                  <Link href="/orders" className="hover:text-white transition-colors">
                    Order History
                  </Link>
                </li>
                <li>
                  <Link href="/wishlist" className="hover:text-white transition-colors">
                    Wishlist
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-white transition-colors">
                    Shopping Cart
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white transition-colors">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-white transition-colors">
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-white">Support</h3>
              <ul className="space-y-3 text-sm">
                <li>
                  <a
                    href="mailto:support@freshcart.com"
                    className="hover:text-white transition-colors"
                  >
                    Contact Us
                  </a>
                </li>
                <li>
                  <Link href="/profile/settings" className="hover:text-white transition-colors">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="/checkout" className="hover:text-white transition-colors">
                    Shipping Info
                  </Link>
                </li>
                <li>
                  <Link href="/orders" className="hover:text-white transition-colors">
                    Returns &amp; Refunds
                  </Link>
                </li>
                <li>
                  <Link href="/orders" className="hover:text-white transition-colors">
                    Track Order
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-white">Legal</h3>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">
                    Cookie Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="border-t border-[#1e2939]">
          <div className="container-fresh py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
            <p>© 2026 FreshCart. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <FontAwesomeIcon icon={faCreditCard} className="w-4 h-4" />
                <span>Visa</span>
              </span>
              <span className="flex items-center gap-1.5">
                <FontAwesomeIcon icon={faCreditCard} className="w-4 h-4" />
                <span>Mastercard</span>
              </span>
              <span className="flex items-center gap-1.5">
                <FontAwesomeIcon icon={faCreditCard} className="w-4 h-4" />
                <span>PayPal</span>
              </span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
