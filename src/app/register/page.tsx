"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faStar,
  faTruck,
  faShieldHalved,
  faUserPlus,
  faEye,
  faEyeSlash,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { faGoogle, faFacebookF } from "@fortawesome/free-brands-svg-icons";
import { signup } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

function computePasswordStrength(pw: string): {
  label: string;
  score: number;
  barClass: string;
} {
  if (!pw) return { label: "Weak", score: 0, barClass: "bg-gray-200 w-0" };
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;

  if (s <= 1) return { label: "Weak", score: 1, barClass: "bg-red-500 w-1/4" };
  if (s === 2) return { label: "Fair", score: 2, barClass: "bg-amber-500 w-2/4" };
  if (s === 3) return { label: "Good", score: 3, barClass: "bg-blue-500 w-3/4" };
  return { label: "Strong", score: 4, barClass: "bg-primary-600 w-full" };
}

export default function RegisterPage() {
  const router = useRouter();
  const { loginWithAuth } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [phone, setPhone] = useState("");
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = useMemo(() => computePasswordStrength(password), [password]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 3) {
      setError("Name must be at least 3 characters.");
      return;
    }
    if (!email.trim().includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== rePassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!/^01[0125][0-9]{8}$/.test(phone.trim())) {
      setError("Please enter a valid Egyptian phone number (e.g. 01012345678).");
      return;
    }
    if (!terms) {
      setError("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await signup({
        name: name.trim(),
        email: email.trim(),
        password,
        rePassword,
        phone: phone.trim(),
      });
      await loginWithAuth(res.token, { ...res.user, phone: phone.trim() }, true);
      toast.success("Account created successfully! Welcome to FreshCart.");
      router.push("/");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to create account.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white py-12 md:py-16">
      <div className="max-w-[1280px] mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left Intro & Testimonial */}
          <div className="space-y-6 pt-2">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-700 mb-3">
                Welcome to <span className="text-primary-600">FreshCart</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-700 leading-relaxed">
                Join thousands of happy customers who enjoy fresh groceries delivered right to their
                doorstep.
              </p>
            </div>

            <ul className="space-y-6 py-4">
              <li className="flex items-start gap-4">
                <div className="size-12 rounded-full bg-primary-200 flex items-center justify-center text-primary-600 shrink-0">
                  <FontAwesomeIcon icon={faStar} className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-700">Premium Quality</h2>
                  <p className="text-gray-600">
                    Premium quality products sourced from trusted suppliers.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="size-12 rounded-full bg-primary-200 flex items-center justify-center text-primary-600 shrink-0">
                  <FontAwesomeIcon icon={faTruck} className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-700">Fast Delivery</h2>
                  <p className="text-gray-600">Same-day delivery available in most areas</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="size-12 rounded-full bg-primary-200 flex items-center justify-center text-primary-600 shrink-0">
                  <FontAwesomeIcon icon={faShieldHalved} className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-700">Secure Shopping</h2>
                  <p className="text-gray-600">Your data and payments are completely secure</p>
                </div>
              </li>
            </ul>

            <div className="bg-white rounded-md shadow border border-gray-100 p-4 space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src="/images/sarah-avatar.png"
                  alt="Sarah Johnson"
                  className="size-12 rounded-full object-cover"
                />
                <div>
                  <h3 className="font-medium text-gray-700">Sarah Johnson</h3>
                  <div className="flex items-center gap-1 text-[#fdc700]">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <FontAwesomeIcon key={i} icon={faStar} className="w-3.5 h-3.5" />
                    ))}
                  </div>
                </div>
              </div>
              <p className="italic text-gray-600 leading-relaxed">
                &ldquo;FreshCart has transformed my shopping experience. The quality of the
                products is outstanding, and the delivery is always on time. Highly
                recommend!&rdquo;
              </p>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-10">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-semibold text-gray-700 mb-1">Create Your Account</h2>
              <p className="text-gray-600">Start your fresh journey with us today</p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                type="button"
                onClick={() => toast.info("Please fill out the registration form below.")}
                className="flex items-center justify-center gap-2 border border-gray-300 rounded-lg py-2.5 px-4 font-semibold text-[#101828] hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faGoogle} className="w-4 h-4 text-[#ea4335]" />
                <span>Google</span>
              </button>
              <button
                type="button"
                onClick={() => toast.info("Please fill out the registration form below.")}
                className="flex items-center justify-center gap-2 border border-gray-300 rounded-lg py-2.5 px-4 font-semibold text-[#101828] hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faFacebookF} className="w-4 h-4 text-[#1877f2]" />
                <span>Facebook</span>
              </button>
            </div>

            <div className="relative my-6">
              <div className="h-[2px] bg-gray-200/70 w-full" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-4 text-gray-700 font-medium">
                or
              </span>
            </div>

            {error && (
              <div className="mb-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="name" className="block font-medium text-gray-700 mb-1.5">
                  Name*
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ali"
                  className="w-full rounded-md border border-gray-300 px-3.5 py-2.5 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600"
                />
              </div>

              <div>
                <label htmlFor="email" className="block font-medium text-gray-700 mb-1.5">
                  Email*
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ali@example.com"
                  className="w-full rounded-md border border-gray-300 px-3.5 py-2.5 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600"
                />
              </div>

              <div>
                <label htmlFor="password" className="block font-medium text-gray-700 mb-1.5">
                  Password*
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="create a strong password"
                    className="w-full rounded-md border border-gray-300 pl-3.5 pr-11 py-2.5 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={showPassword ? faEyeSlash : faEye}
                      className="w-4 h-4"
                    />
                  </button>
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <div className="flex-1 h-1 bg-gray-200 rounded-md overflow-hidden">
                    <div className={`h-full transition-all ${strength.barClass}`} />
                  </div>
                  <span className="text-sm font-medium text-gray-700 min-w-[48px]">
                    {strength.label}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Must be at least 8 characters with numbers and symbols
                </p>
              </div>

              <div>
                <label htmlFor="rePassword" className="block font-medium text-gray-700 mb-1.5">
                  Confirm Password*
                </label>
                <input
                  id="rePassword"
                  type={showPassword ? "text" : "password"}
                  required
                  value={rePassword}
                  onChange={(e) => setRePassword(e.target.value)}
                  placeholder="confirm your password"
                  className="w-full rounded-md border border-gray-300 px-3.5 py-2.5 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block font-medium text-gray-700 mb-1.5">
                  Phone Number*
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01xxxxxxxxx"
                  className="w-full rounded-md border border-gray-300 px-3.5 py-2.5 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600"
                />
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                  className="size-4 rounded border-gray-400 accent-primary-600"
                />
                <span className="text-sm text-gray-700">
                  I agree to the{" "}
                  <Link href="/terms" className="text-primary-600 hover:underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/terms" className="text-primary-600 hover:underline">
                    Privacy Policy
                  </Link>{" "}
                  *
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <FontAwesomeIcon
                  icon={submitting ? faSpinner : faUserPlus}
                  className={`w-4 h-4 ${submitting ? "animate-spin" : ""}`}
                />
                <span>{submitting ? "Creating Account..." : "Create My Account"}</span>
              </button>
            </form>

            <div className="border-t border-gray-200/70 mt-7 pt-6 text-center text-gray-700">
              Already have an account?{" "}
              <Link href="/login" className="text-primary-600 font-semibold hover:underline">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
