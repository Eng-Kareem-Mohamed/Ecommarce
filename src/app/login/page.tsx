"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faLock,
  faEye,
  faEyeSlash,
  faTruck,
  faShieldHalved,
  faHeadset,
  faUsers,
  faStar,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { faGoogle, faFacebookF } from "@fortawesome/free-brands-svg-icons";
import { signin } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { loginWithAuth } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter both email address and password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await signin({ email: email.trim(), password });
      await loginWithAuth(res.token, res.user, keepSignedIn);
      toast.success(`Welcome back, ${res.user.name}!`);
      router.push("/");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid email or password.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white py-12 md:py-16">
      <div className="max-w-[1280px] mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Hero Column */}
          <div className="hidden lg:flex flex-col items-center text-center space-y-6">
            <div className="w-full rounded-2xl shadow-lg overflow-hidden bg-white border border-gray-100">
              <img
                src="/images/login-cart.png"
                alt="FreshCart Grocery Shopping Cart"
                className="w-full h-[384px] object-cover"
              />
            </div>

            <div className="space-y-3 max-w-lg">
              <h2 className="text-2xl font-bold text-[#1e2939] leading-snug">
                FreshCart - Your One-Stop Shop for Fresh Products
              </h2>
              <p className="text-gray-600 text-base leading-relaxed">
                Join thousands of happy customers who trust FreshCart for their daily grocery needs
              </p>
              <div className="flex items-center justify-center gap-6 pt-2 text-sm text-gray-500">
                <span className="flex items-center gap-2">
                  <FontAwesomeIcon icon={faTruck} className="w-4 h-4 text-primary-600" />
                  <span>Free Delivery</span>
                </span>
                <span className="flex items-center gap-2">
                  <FontAwesomeIcon icon={faShieldHalved} className="w-4 h-4 text-primary-600" />
                  <span>Secure Payment</span>
                </span>
                <span className="flex items-center gap-2">
                  <FontAwesomeIcon icon={faHeadset} className="w-4 h-4 text-primary-600" />
                  <span>24/7 Support</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 md:p-12 w-full max-w-xl mx-auto">
            <div className="text-center mb-8">
              <div className="text-3xl font-bold mb-3">
                <span className="text-primary-600">Fresh</span>
                <span className="text-[#1e2939]">Cart</span>
              </div>
              <h1 className="text-2xl font-bold text-[#1e2939] mb-2">Welcome Back!</h1>
              <p className="text-gray-600 text-base">
                Sign in to continue your fresh shopping experience
              </p>
            </div>

            {/* Social Buttons */}
            <div className="space-y-3 mb-6">
              <button
                type="button"
                onClick={() =>
                  toast.info("Use your email & password below to sign in to FreshCart.")
                }
                className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-xl border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 font-medium text-gray-700 transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faGoogle} className="w-4 h-4 text-[#ea4335]" />
                <span>Continue with Google</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  toast.info("Use your email & password below to sign in to FreshCart.")
                }
                className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-xl border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 font-medium text-gray-700 transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faFacebookF} className="w-4 h-4 text-[#1877f2]" />
                <span>Continue with Facebook</span>
              </button>
            </div>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500 font-medium">
                  OR CONTINUE WITH EMAIL
                </span>
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Email Address
                </label>
                <div className="relative">
                  <FontAwesomeIcon
                    icon={faEnvelope}
                    className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2"
                  />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full rounded-xl border-2 border-gray-200 pl-12 pr-4 py-3.5 text-base text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600 transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="password" className="text-sm font-semibold text-gray-700">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-sm font-medium text-primary-600 hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <FontAwesomeIcon
                    icon={faLock}
                    className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2"
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border-2 border-gray-200 pl-12 pr-12 py-3.5 text-base text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={showPassword ? faEyeSlash : faEye}
                      className="w-4 h-4"
                    />
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  className="size-4 rounded border-gray-400 accent-primary-600"
                />
                <span className="text-sm font-medium text-gray-700">Keep me signed in</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white font-semibold text-lg py-3 rounded-xl shadow-lg shadow-primary-600/20 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {submitting && <FontAwesomeIcon icon={faSpinner} className="w-4 h-4 animate-spin" />}
                <span>{submitting ? "Signing In..." : "Sign In"}</span>
              </button>
            </form>

            <div className="border-t border-gray-100 mt-7 pt-6 text-center text-base text-gray-600">
              New to FreshCart?{" "}
              <Link
                href="/register"
                className="font-semibold text-primary-600 hover:underline"
              >
                Create an account
              </Link>
            </div>

            <div className="flex items-center justify-center gap-6 mt-6 text-xs text-gray-500">
              <span className="flex items-center gap-1.5">
                <FontAwesomeIcon icon={faLock} className="w-3.5 h-3.5" />
                <span>SSL Secured</span>
              </span>
              <span className="flex items-center gap-1.5">
                <FontAwesomeIcon icon={faUsers} className="w-3.5 h-3.5" />
                <span>50K+ Users</span>
              </span>
              <span className="flex items-center gap-1.5">
                <FontAwesomeIcon icon={faStar} className="w-3.5 h-3.5 text-[#fdc700]" />
                <span>4.9 Rating</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
