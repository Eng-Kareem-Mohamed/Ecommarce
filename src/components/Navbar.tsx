"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTruck,
  faGift,
  faPhone,
  faEnvelope,
  faUser,
  faUserPlus,
  faRightFromBracket,
  faMagnifyingGlass,
  faChevronDown,
  faHeadset,
  faHeart,
  faCartShopping,
  faBars,
  faXmark,
  faBox,
  faLocationDot,
  faGear,
} from "@fortawesome/free-solid-svg-icons";
import { faHeart as faHeartRegular } from "@fortawesome/free-regular-svg-icons";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { getCategories } from "@/lib/api";
import type { Category } from "@/types/api";

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const { numOfCartItems } = useCart();
  const { count: wishlistCount } = useWishlist();

  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [catOpenState, setCatOpenState] = useState<{ path: string; open: boolean }>({
    path: pathname,
    open: false,
  });
  const [userMenuState, setUserMenuState] = useState<{ path: string; open: boolean }>({
    path: pathname,
    open: false,
  });
  const [mobileOpenState, setMobileOpenState] = useState<{ path: string; open: boolean }>({
    path: pathname,
    open: false,
  });

  const catOpen = catOpenState.path === pathname ? catOpenState.open : false;
  const userMenuOpen = userMenuState.path === pathname ? userMenuState.open : false;
  const mobileOpen = mobileOpenState.path === pathname ? mobileOpenState.open : false;

  const setCatOpen = React.useCallback(
    (v: React.SetStateAction<boolean>) => {
      setCatOpenState((prev) => {
        const cur = prev.path === pathname ? prev.open : false;
        return { path: pathname, open: typeof v === "function" ? v(cur) : v };
      });
    },
    [pathname]
  );

  const setUserMenuOpen = React.useCallback(
    (v: React.SetStateAction<boolean>) => {
      setUserMenuState((prev) => {
        const cur = prev.path === pathname ? prev.open : false;
        return { path: pathname, open: typeof v === "function" ? v(cur) : v };
      });
    },
    [pathname]
  );

  const setMobileOpen = React.useCallback(
    (v: React.SetStateAction<boolean>) => {
      setMobileOpenState((prev) => {
        const cur = prev.path === pathname ? prev.open : false;
        return { path: pathname, open: typeof v === "function" ? v(cur) : v };
      });
    },
    [pathname]
  );

  const catRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (catRef.current && !catRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [setCatOpen, setUserMenuOpen]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      router.push(`/search?keyword=${encodeURIComponent(q)}`);
    } else {
      router.push("/products");
    }
    setMobileOpen(false);
  }

  function handleLogout() {
    logout();
    setUserMenuOpen(false);
    setMobileOpen(false);
    router.push("/login");
  }

  return (
    <>
      {/* Top Utility Bar (Desktop) */}
      <div className="hidden lg:block border-b border-gray-100 bg-white">
        <div className="container-fresh h-10 flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2">
              <FontAwesomeIcon icon={faTruck} className="w-3.5 h-3.5 text-primary-600" />
              <span>Free Shipping on Orders 500 EGP</span>
            </span>
            <span className="flex items-center gap-2">
              <FontAwesomeIcon icon={faGift} className="w-3.5 h-3.5 text-primary-600" />
              <span>New Arrivals Daily</span>
            </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <a
                href="tel:+18001234567"
                className="flex items-center gap-1.5 hover:text-primary-600 transition-colors"
              >
                <FontAwesomeIcon icon={faPhone} className="w-3.5 h-3.5" />
                <span>+1 (800) 123-4567</span>
              </a>
              <a
                href="mailto:support@freshcart.com"
                className="flex items-center gap-1.5 hover:text-primary-600 transition-colors"
              >
                <FontAwesomeIcon icon={faEnvelope} className="w-3.5 h-3.5" />
                <span>support@freshcart.com</span>
              </a>
            </div>

            <span className="w-px h-4 bg-gray-200" />

            <div className="flex items-center gap-4 text-gray-600">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/profile"
                    className="flex items-center gap-1.5 hover:text-primary-600 transition-colors font-medium"
                  >
                    <FontAwesomeIcon icon={faUser} className="w-3.5 h-3.5" />
                    <span>{user?.name || "Account"}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faRightFromBracket} className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="flex items-center gap-1.5 hover:text-primary-600 transition-colors"
                  >
                    <FontAwesomeIcon icon={faUser} className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    href="/register"
                    className="flex items-center gap-1.5 hover:text-primary-600 transition-colors"
                  >
                    <FontAwesomeIcon icon={faUserPlus} className="w-3.5 h-3.5" />
                    <span>Sign Up</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white shadow-sm">
        <div className="container-fresh h-16 lg:h-[72px] flex items-center justify-between gap-4 lg:gap-8">
          {/* Logo */}
          <Link href="/" className="shrink-0 flex items-center">
            <img
              src="/images/freshcart-logo.svg"
              alt="FreshCart"
              className="h-8 w-auto"
            />
          </Link>

          {/* Desktop Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden lg:flex flex-1 max-w-[672px] relative"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for products, brands and more..."
              className="w-full rounded-full border border-gray-200 bg-gray-50/60 pl-5 pr-12 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600 focus:bg-white transition-colors"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 size-9 rounded-full bg-primary-600 hover:bg-primary-700 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faMagnifyingGlass} className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6 text-[16px] font-medium text-gray-700 shrink-0">
            <Link
              href="/"
              className={`hover:text-primary-600 transition-colors ${
                pathname === "/" ? "text-primary-600 font-semibold" : ""
              }`}
            >
              Home
            </Link>
            <Link
              href="/products"
              className={`hover:text-primary-600 transition-colors ${
                pathname.startsWith("/products") ? "text-primary-600 font-semibold" : ""
              }`}
            >
              Shop
            </Link>

            {/* Categories Dropdown */}
            <div className="relative" ref={catRef}>
              <button
                type="button"
                onClick={() => setCatOpen((o) => !o)}
                className={`flex items-center gap-1.5 py-2 hover:text-primary-600 transition-colors cursor-pointer ${
                  pathname.startsWith("/categories") ? "text-primary-600 font-semibold" : ""
                }`}
              >
                <span>Categories</span>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`w-3 h-3 transition-transform ${catOpen ? "rotate-180" : ""}`}
                />
              </button>
              {catOpen && (
                <div className="absolute left-0 top-full mt-2 w-60 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                  <Link
                    href="/categories"
                    className="block px-4 py-2 text-sm font-semibold text-primary-600 hover:bg-primary-50 border-b border-gray-100"
                  >
                    All Categories
                  </Link>
                  <div className="max-h-72 overflow-y-auto py-1">
                    {categories.map((cat) => (
                      <Link
                        key={cat._id}
                        href={`/categories/${cat._id}`}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                      >
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="w-6 h-6 rounded object-cover bg-gray-50 shrink-0"
                        />
                        <span className="truncate">{cat.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/brands"
              className={`hover:text-primary-600 transition-colors ${
                pathname.startsWith("/brands") ? "text-primary-600 font-semibold" : ""
              }`}
            >
              Brands
            </Link>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="mailto:support@freshcart.com"
              className="hidden xl:flex items-center gap-2 pr-3 mr-1 border-r border-gray-200 hover:opacity-85 transition-opacity"
            >
              <div className="size-10 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
                <FontAwesomeIcon icon={faHeadset} className="w-4 h-4" />
              </div>
              <div className="text-xs leading-4">
                <div className="text-gray-400">Support</div>
                <div className="font-semibold text-gray-700">24/7 Help</div>
              </div>
            </a>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative p-2.5 rounded-full text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <FontAwesomeIcon icon={faHeartRegular} className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 size-[18px] rounded-full bg-[#fb2c36] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              aria-label="Shopping Cart"
              className="relative p-2.5 rounded-full text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <FontAwesomeIcon icon={faCartShopping} className="w-5 h-5" />
              {numOfCartItems > 0 && (
                <span className="absolute top-0.5 right-0.5 size-[18px] rounded-full bg-primary-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  {numOfCartItems}
                </span>
              )}
            </Link>

            {/* Auth / User Menu (Desktop) */}
            {isAuthenticated ? (
              <div className="hidden lg:block relative ml-1" ref={userRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((o) => !o)}
                  aria-label="Account menu"
                  className="p-2.5 rounded-full text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <FontAwesomeIcon icon={faUser} className="w-5 h-5" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-gray-100">
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {user?.name || "My Account"}
                      </p>
                      {user?.email && (
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      )}
                    </div>
                    <Link
                      href="/orders"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600"
                    >
                      <FontAwesomeIcon icon={faBox} className="w-4 h-4" />
                      <span>My Orders</span>
                    </Link>
                    <Link
                      href="/profile/addresses"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600"
                    >
                      <FontAwesomeIcon icon={faLocationDot} className="w-4 h-4" />
                      <span>My Addresses</span>
                    </Link>
                    <Link
                      href="/profile/settings"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600"
                    >
                      <FontAwesomeIcon icon={faGear} className="w-4 h-4" />
                      <span>Account Settings</span>
                    </Link>
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faRightFromBracket} className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden lg:inline-flex items-center gap-2 ml-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold px-5 py-2.5 rounded-full shadow-sm shadow-primary-600/20 transition-colors"
              >
                <FontAwesomeIcon icon={faUser} className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden size-10 rounded-full bg-primary-600 text-white flex items-center justify-center cursor-pointer"
            >
              <FontAwesomeIcon icon={faBars} className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <img src="/images/freshcart-logo.svg" alt="FreshCart" className="h-7 w-auto" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="size-9 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 border-b border-gray-100">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-4 pr-11 py-2.5 text-sm focus:outline-none focus:border-primary-600"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 size-8 rounded-lg bg-primary-600 text-white flex items-center justify-center cursor-pointer"
                >
                  <FontAwesomeIcon icon={faMagnifyingGlass} className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

            <nav className="px-4 py-3 space-y-1 border-b border-gray-100 font-medium text-gray-800">
              <Link href="/" className="block px-3 py-2.5 rounded-lg hover:bg-primary-50">
                Home
              </Link>
              <Link href="/products" className="block px-3 py-2.5 rounded-lg hover:bg-primary-50">
                Shop
              </Link>
              <Link href="/categories" className="block px-3 py-2.5 rounded-lg hover:bg-primary-50">
                Categories
              </Link>
              <Link href="/brands" className="block px-3 py-2.5 rounded-lg hover:bg-primary-50">
                Brands
              </Link>
            </nav>

            <div className="px-4 py-3 space-y-1 border-b border-gray-100 font-medium">
              <Link
                href="/wishlist"
                className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-gray-50 text-gray-800"
              >
                <span className="flex items-center gap-3">
                  <FontAwesomeIcon icon={faHeart} className="w-4 h-4 text-[#fb2c36]" />
                  <span>Wishlist</span>
                </span>
                {wishlistCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#fb2c36] text-white text-xs font-bold">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link
                href="/cart"
                className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-gray-50 text-gray-800"
              >
                <span className="flex items-center gap-3">
                  <FontAwesomeIcon icon={faCartShopping} className="w-4 h-4 text-primary-600" />
                  <span>Cart</span>
                </span>
                {numOfCartItems > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-primary-600 text-white text-xs font-bold">
                    {numOfCartItems}
                  </span>
                )}
              </Link>
              {isAuthenticated && (
                <Link
                  href="/orders"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 text-gray-800"
                >
                  <FontAwesomeIcon icon={faBox} className="w-4 h-4 text-primary-600" />
                  <span>My Orders</span>
                </Link>
              )}
            </div>

            <div className="p-4 space-y-3">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-800 font-medium"
                  >
                    <FontAwesomeIcon icon={faUser} className="w-4 h-4 text-gray-500" />
                    <span>{user?.name || "Profile"}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 font-medium cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faRightFromBracket} className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/login"
                    className="text-center py-2.5 rounded-xl bg-primary-600 text-white font-semibold text-sm"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="text-center py-2.5 rounded-xl border border-primary-600 text-primary-600 font-semibold text-sm"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              <a
                href="mailto:support@freshcart.com"
                className="flex items-center gap-3 p-3 rounded-xl bg-primary-50 border border-primary-100 mt-4"
              >
                <div className="size-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 shrink-0">
                  <FontAwesomeIcon icon={faHeadset} className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <div className="font-semibold text-gray-800">Need Help?</div>
                  <div className="text-primary-600 font-medium">Contact Support</div>
                </div>
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
