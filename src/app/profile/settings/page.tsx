"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faLock,
  faFloppyDisk,
  faEye,
  faEyeSlash,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { ProfileShell } from "@/components/ProfileShell";
import { changeMyPassword, updateLoggedUserData } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function ProfileSettingsPage() {
  const { user, userId, token, loginWithAuth, updateUserLocal } = useAuth();

  const userKey = `${user?.id || ""}|${user?.name || ""}|${user?.email || ""}|${user?.phone || ""}`;
  const [nameDraft, setNameDraft] = useState<{ key: string; value: string } | null>(null);
  const [emailDraft, setEmailDraft] = useState<{ key: string; value: string } | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<{ key: string; value: string } | null>(null);

  const name = nameDraft?.key === userKey ? nameDraft.value : user?.name || "";
  const email = emailDraft?.key === userKey ? emailDraft.value : user?.email || "";
  const phone = phoneDraft?.key === userKey ? phoneDraft.value : user?.phone || "";

  const setName = (val: string) => setNameDraft({ key: userKey, value: val });
  const setEmail = (val: string) => setEmailDraft({ key: userKey, value: val });
  const setPhone = (val: string) => setPhoneDraft({ key: userKey, value: val });

  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    if (!name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    const payload: { name?: string; email?: string; phone?: string } = {
      name: name.trim(),
    };
    if (email.trim() && email.trim() !== user?.email) {
      payload.email = email.trim();
    }
    if (phone.trim()) {
      payload.phone = phone.trim();
    }

    setSavingProfile(true);
    try {
      const res = await updateLoggedUserData(token, payload);
      updateUserLocal({
        name: res.user?.name || name.trim(),
        email: res.user?.email || email.trim() || user?.email || "",
        phone: phone.trim() || user?.phone,
      });
      toast.success("Profile information updated successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;

    if (!currentPassword || !password || !rePassword) {
      toast.error("Please fill in all password fields.");
      return;
    }
    if (password.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (password !== rePassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await changeMyPassword(token, {
        currentPassword,
        password,
        rePassword,
      });
      if (res.token && res.user) {
        await loginWithAuth(res.token, { ...user, ...res.user }, true);
      }
      setCurrentPassword("");
      setPassword("");
      setRePassword("");
      toast.success("Password changed successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to change password.");
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <ProfileShell>
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-[#101828]">Account Settings</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Update your profile information and change your password
          </p>
        </div>

        {/* Profile Information Card */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 md:p-8 border-b border-gray-100 space-y-6">
            <div className="flex items-center gap-4">
              <div className="size-14 rounded-2xl bg-primary-100 flex items-center justify-center text-primary-600 shrink-0">
                <FontAwesomeIcon icon={faUser} className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-[#101828]">Profile Information</h3>
                <p className="text-sm text-gray-500">Update your personal details</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 focus:outline-none focus:border-primary-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01xxxxxxxxx"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-primary-600/25 transition-colors cursor-pointer"
                >
                  <FontAwesomeIcon
                    icon={savingProfile ? faSpinner : faFloppyDisk}
                    className={`w-4 h-4 ${savingProfile ? "animate-spin" : ""}`}
                  />
                  <span>{savingProfile ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>

          <div className="bg-gray-50 p-6 md:p-8 space-y-4">
            <h3 className="font-bold text-[#101828]">Account Information</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">User ID</span>
                <span className="font-mono text-xs text-gray-700">{userId || "—"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Role</span>
                <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-lg font-medium capitalize">
                  {user?.role || "user"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="size-14 rounded-2xl bg-[#fef3c6] flex items-center justify-center text-[#e17100] shrink-0">
              <FontAwesomeIcon icon={faLock} className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-[#101828]">Change Password</h3>
              <p className="text-sm text-gray-500">Update your account password</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Password
              </label>
              <div className="relative">
                <input
                  type={showCurrent ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter your current password"
                  className="w-full rounded-xl border border-gray-200 pl-4 pr-12 py-3 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#e17100]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((s) => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <FontAwesomeIcon icon={showCurrent ? faEyeSlash : faEye} className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your new password"
                  className="w-full rounded-xl border border-gray-200 pl-4 pr-12 py-3 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#e17100]"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((s) => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <FontAwesomeIcon icon={showNew ? faEyeSlash : faEye} className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1.5">Must be at least 6 characters</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  value={rePassword}
                  onChange={(e) => setRePassword(e.target.value)}
                  placeholder="Confirm your new password"
                  className="w-full rounded-xl border border-gray-200 pl-4 pr-12 py-3 text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#e17100]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((s) => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <FontAwesomeIcon icon={showConfirm ? faEyeSlash : faEye} className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex items-center gap-2 bg-[#e17100] hover:bg-[#c56100] disabled:opacity-60 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-[#e17100]/25 transition-colors cursor-pointer"
              >
                <FontAwesomeIcon
                  icon={savingPassword ? faSpinner : faLock}
                  className={`w-4 h-4 ${savingPassword ? "animate-spin" : ""}`}
                />
                <span>{savingPassword ? "Updating..." : "Change Password"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </ProfileShell>
  );
}
