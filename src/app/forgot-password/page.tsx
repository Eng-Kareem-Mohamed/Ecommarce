"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faKey,
  faLock,
  faShieldHalved,
  faCheck,
  faArrowLeft,
  faEye,
  faEyeSlash,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { forgotPassword, resetPassword, verifyResetCode } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

type Step = 1 | 2 | 3;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { loginWithAuth } = useAuth();

  const [step, setStep] = useState<Step>(1);
  const [email, setEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await forgotPassword(email.trim());
      toast.success(res.message || "Reset code sent to your email!");
      setStep(2);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not send reset code.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendCode() {
    setError(null);
    setSubmitting(true);
    try {
      const res = await forgotPassword(email.trim());
      toast.success(res.message || "Reset code resent!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to resend code.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!resetCode.trim()) {
      setError("Please enter the 6-digit verification code.");
      return;
    }
    setSubmitting(true);
    try {
      await verifyResetCode(resetCode.trim());
      toast.success("Code verified! Now create a new password.");
      setStep(3);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid or expired reset code.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await resetPassword({
        email: email.trim(),
        newPassword,
      });
      if (res.token) {
        await loginWithAuth(
          res.token,
          { name: email.split("@")[0], email: email.trim(), role: "user" },
          true
        );
        toast.success("Password reset successfully! You are now signed in.");
        router.push("/");
      } else {
        toast.success("Password reset successfully! Please sign in.");
        router.push("/login");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to reset password.";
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
          {/* Left Illustration Panel */}
          <div className="hidden lg:flex flex-col items-center text-center space-y-6">
            <div
              className="relative w-full h-[384px] rounded-2xl shadow-lg overflow-hidden flex flex-col items-center justify-center"
              style={{
                backgroundImage:
                  "linear-gradient(148deg, #f0fdf4 0%, #f0fdf4 50%, #f3f4f6 100%)",
              }}
            >
              <div className="absolute left-8 top-8 size-24 rounded-full bg-primary-100/50" />
              <div className="absolute right-10 bottom-12 size-32 rounded-full bg-primary-100/50" />
              <div className="absolute right-20 top-20 size-16 rounded-full bg-[#d0fae5]/50" />

              <div className="relative flex flex-col items-center gap-5">
                {/* Floating Left Envelope Card */}
                <div className="absolute -left-16 top-3 -rotate-12 bg-white size-14 rounded-xl shadow-lg flex items-center justify-center text-primary-600">
                  <FontAwesomeIcon icon={faEnvelope} className="w-5 h-5" />
                </div>

                {/* Center Tilted Lock Card */}
                <div className="rotate-3 bg-white size-28 rounded-3xl shadow-xl flex items-center justify-center">
                  <div className="size-20 rounded-2xl bg-primary-100 flex items-center justify-center text-primary-600">
                    <FontAwesomeIcon icon={faLock} className="w-9 h-9" />
                  </div>
                </div>

                {/* Floating Right Shield Card */}
                <div className="absolute -right-16 top-7 rotate-12 bg-white size-14 rounded-xl shadow-lg flex items-center justify-center text-primary-600">
                  <FontAwesomeIcon icon={faShieldHalved} className="w-5 h-5" />
                </div>

                {/* 3 Progress Dots */}
                <div className="flex items-center gap-3 pt-2">
                  <span
                    className={`size-3 rounded-full ${
                      step >= 1 ? "bg-primary-600" : "bg-primary-400"
                    }`}
                  />
                  <span
                    className={`size-3 rounded-full ${
                      step >= 2 ? "bg-primary-600" : "bg-primary-500/60"
                    }`}
                  />
                  <span
                    className={`size-3 rounded-full ${
                      step >= 3 ? "bg-primary-600" : "bg-primary-400/50"
                    }`}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 max-w-lg">
              <h2 className="text-3xl font-bold text-[#1e2939]">Reset Your Password</h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                Don&apos;t worry, it happens to the best of us. We&apos;ll help you get back into
                your account in no time.
              </p>
              <div className="flex items-center justify-center gap-8 text-sm text-gray-500 pt-1">
                <span className="flex items-center gap-2">
                  <FontAwesomeIcon icon={faEnvelope} className="w-4 h-4 text-primary-600" />
                  <span>Email Verification</span>
                </span>
                <span className="flex items-center gap-2">
                  <FontAwesomeIcon icon={faShieldHalved} className="w-4 h-4 text-primary-600" />
                  <span>Secure Reset</span>
                </span>
                <span className="flex items-center gap-2">
                  <FontAwesomeIcon icon={faLock} className="w-4 h-4 text-primary-600" />
                  <span>Encrypted</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Wizard Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 md:p-12 w-full max-w-xl mx-auto space-y-8">
            <div className="text-center">
              <div className="text-3xl font-bold mb-3">
                <span className="text-primary-600">Fresh</span>
                <span className="text-[#1e2939]">Cart</span>
              </div>
              <h1 className="text-2xl font-bold text-[#1e2939] mb-2">
                {step === 1
                  ? "Forgot Password?"
                  : step === 2
                    ? "Check Your Email"
                    : "Create New Password"}
              </h1>
              <p className="text-gray-600 text-base">
                {step === 1
                  ? "No worries, we'll send you a reset code"
                  : step === 2
                    ? `Enter the 6-digit code sent to ${email}`
                    : "Your new password must be different from previous passwords"}
              </p>
            </div>

            {/* 3-Step Indicator */}
            <div className="flex items-center justify-center">
              {/* Node 1 */}
              <div
                className={`size-10 rounded-full flex items-center justify-center transition-all ${
                  step >= 1
                    ? "bg-primary-600 text-white"
                    : "bg-gray-100 text-gray-400"
                } ${step === 1 ? "ring-4 ring-primary-100" : ""}`}
              >
                <FontAwesomeIcon icon={step > 1 ? faCheck : faEnvelope} className="w-4 h-4" />
              </div>

              <div
                className={`w-16 h-0.5 mx-2 ${step > 1 ? "bg-primary-600" : "bg-gray-200"}`}
              />

              {/* Node 2 */}
              <div
                className={`size-10 rounded-full flex items-center justify-center transition-all ${
                  step >= 2
                    ? "bg-primary-600 text-white"
                    : "bg-gray-100 text-gray-400"
                } ${step === 2 ? "ring-4 ring-primary-100" : ""}`}
              >
                <FontAwesomeIcon icon={step > 2 ? faCheck : faKey} className="w-4 h-4" />
              </div>

              <div
                className={`w-16 h-0.5 mx-2 ${step > 2 ? "bg-primary-600" : "bg-gray-200"}`}
              />

              {/* Node 3 */}
              <div
                className={`size-10 rounded-full flex items-center justify-center transition-all ${
                  step === 3
                    ? "bg-primary-600 text-white ring-4 ring-primary-100"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                <FontAwesomeIcon icon={faLock} className="w-4 h-4" />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Step 1: Email */}
            {step === 1 && (
              <form onSubmit={handleSendCode} className="space-y-6">
                <div>
                  <label
                    htmlFor="forgot-email"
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
                      id="forgot-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="w-full rounded-xl border-2 border-gray-200 pl-12 pr-4 py-3.5 text-base text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white font-semibold text-lg py-3 rounded-xl shadow-lg shadow-primary-600/20 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {submitting && (
                    <FontAwesomeIcon icon={faSpinner} className="w-4 h-4 animate-spin" />
                  )}
                  <span>{submitting ? "Sending..." : "Send Reset Code"}</span>
                </button>

                <div className="text-center">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 hover:underline"
                  >
                    <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5" />
                    <span>Back to Sign In</span>
                  </Link>
                </div>
              </form>
            )}

            {/* Step 2: Verify Reset Code */}
            {step === 2 && (
              <form onSubmit={handleVerifyCode} className="space-y-6">
                <div>
                  <label
                    htmlFor="reset-code"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Verification Code
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faShieldHalved}
                      className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2"
                    />
                    <input
                      id="reset-code"
                      type="text"
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="••••••"
                      className="w-full rounded-xl border-2 border-gray-200 pl-12 pr-4 py-3.5 text-center tracking-[0.4em] font-mono text-lg text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600"
                    />
                  </div>
                  <div className="text-center text-sm text-gray-500 mt-3">
                    Didn&apos;t receive the code?{" "}
                    <button
                      type="button"
                      onClick={handleResendCode}
                      disabled={submitting}
                      className="text-primary-600 font-semibold hover:underline cursor-pointer"
                    >
                      Resend Code
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white font-semibold text-lg py-3 rounded-xl shadow-lg shadow-primary-600/20 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {submitting && (
                    <FontAwesomeIcon icon={faSpinner} className="w-4 h-4 animate-spin" />
                  )}
                  <span>{submitting ? "Verifying..." : "Verify Code"}</span>
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep(1);
                    }}
                    className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-primary-600 cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faArrowLeft} className="w-3.5 h-3.5" />
                    <span>Change email address</span>
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Reset Password */}
            {step === 3 && (
              <form onSubmit={handleResetPassword} className="space-y-6">
                <div>
                  <label
                    htmlFor="new-password"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faLock}
                      className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2"
                    />
                    <input
                      id="new-password"
                      type={showNew ? "text" : "password"}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full rounded-xl border-2 border-gray-200 pl-12 pr-12 py-3.5 text-base text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((s) => !s)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      <FontAwesomeIcon icon={showNew ? faEyeSlash : faEye} className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <FontAwesomeIcon
                      icon={faLock}
                      className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2"
                    />
                    <input
                      id="confirm-password"
                      type={showConfirm ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full rounded-xl border-2 border-gray-200 pl-12 pr-12 py-3.5 text-base text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((s) => !s)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      <FontAwesomeIcon
                        icon={showConfirm ? faEyeSlash : faEye}
                        className="w-4 h-4"
                      />
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white font-semibold text-lg py-3 rounded-xl shadow-lg shadow-primary-600/20 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {submitting && (
                    <FontAwesomeIcon icon={faSpinner} className="w-4 h-4 animate-spin" />
                  )}
                  <span>{submitting ? "Resetting..." : "Reset Password"}</span>
                </button>
              </form>
            )}

            <div className="border-t border-gray-100 pt-6 text-center text-base text-gray-600">
              Remember your password?{" "}
              <Link href="/login" className="font-semibold text-primary-600 hover:underline">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
