"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faLocationDot,
  faGear,
  faChevronRight,
  faBox,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "@/context/AuthContext";

export function ProfileShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAuth();

  const navItems = [
    {
      href: "/profile/addresses",
      label: "My Addresses",
      icon: faLocationDot,
      active: pathname.startsWith("/profile/addresses"),
    },
    {
      href: "/profile/settings",
      label: "Settings",
      icon: faGear,
      active: pathname === "/profile" || pathname.startsWith("/profile/settings"),
    },
    {
      href: "/orders",
      label: "My Orders",
      icon: faBox,
      active: pathname.startsWith("/orders"),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50 flex-1">
      {/* Green Gradient Banner */}
      <div
        className="w-full py-12"
        style={{
          backgroundImage:
            "linear-gradient(174deg, #16a34a 0%, #22c55e 50%, #4ade80 100%)",
        }}
      >
        <div className="container-fresh space-y-6">
          <nav className="flex items-center gap-2 text-sm font-medium">
            <Link href="/" className="text-white/70 hover:text-white transition-colors">
              Home
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-white">My Account</span>
          </nav>

          <div className="flex items-center gap-5">
            <div className="size-16 rounded-2xl bg-white/20 backdrop-blur-sm ring-1 ring-white/30 shadow-xl flex items-center justify-center text-white shrink-0">
              <FontAwesomeIcon icon={faUser} className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">My Account</h1>
              <p className="text-white/80 text-base mt-1">
                Manage your addresses and account settings
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container-fresh py-8">
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-500">
            Loading your account...
          </div>
        ) : !isAuthenticated ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center space-y-4 max-w-lg mx-auto">
            <h2 className="text-xl font-bold text-[#101828]">Sign in required</h2>
            <p className="text-gray-500">
              Please sign in to manage your saved addresses and account settings.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold"
            >
              Sign In
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            <aside className="w-full lg:w-[288px] shrink-0">
              <nav className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <h2 className="font-bold text-[#101828]">My Account</h2>
                </div>
                <ul className="p-2 space-y-1">
                  {navItems.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                          item.active
                            ? "bg-primary-50 text-primary-700 font-medium"
                            : "text-gray-600 hover:bg-gray-50 font-medium"
                        }`}
                      >
                        <div
                          className={`size-9 rounded-lg flex items-center justify-center shrink-0 ${
                            item.active
                              ? "bg-primary-500 text-white"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          <FontAwesomeIcon icon={item.icon} className="w-4 h-4" />
                        </div>
                        <span className="flex-1">{item.label}</span>
                        <FontAwesomeIcon
                          icon={faChevronRight}
                          className={`w-3.5 h-3.5 ${
                            item.active ? "text-primary-600" : "text-gray-400"
                          }`}
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>

            <main className="flex-1 w-full min-w-0">{children}</main>
          </div>
        )}
      </div>
    </div>
  );
}
