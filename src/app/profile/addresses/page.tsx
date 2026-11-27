"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faLocationDot,
  faPlus,
  faPhone,
  faCity,
  faTrash,
  faSpinner,
  faXmark,
  faCircleInfo,
} from "@fortawesome/free-solid-svg-icons";
import { ProfileShell } from "@/components/ProfileShell";
import {
  addAddress,
  getAddressById,
  getAddresses,
  removeAddress,
} from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { UserAddress } from "@/types/api";

export default function ProfileAddressesPage() {
  const { token } = useAuth();
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [loadedToken, setLoadedToken] = useState<string | null>(null);
  const loading = Boolean(token) && loadedToken !== token;
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<UserAddress | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [details, setDetails] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    getAddresses(token)
      .then((res) => {
        if (active) setAddresses(res.data || []);
      })
      .catch((err) => {
        if (active) {
          toast.error(err instanceof Error ? err.message : "Failed to load addresses");
        }
      })
      .finally(() => {
        if (active) setLoadedToken(token);
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    if (!name.trim() || !city.trim() || !details.trim() || !phone.trim()) {
      toast.error("Please fill in all address fields.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await addAddress(token, {
        name: name.trim(),
        city: city.trim(),
        details: details.trim(),
        phone: phone.trim(),
      });
      setAddresses(res.data || []);
      setName("");
      setCity("");
      setDetails("");
      setPhone("");
      setModalOpen(false);
      toast.success("Address added successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add address.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemoveAddress(id: string) {
    if (!token) return;
    setDeletingId(id);
    try {
      const res = await removeAddress(token, id);
      setAddresses(res.data || []);
      toast.success("Address removed.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove address.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleInspectAddress(id: string) {
    if (!token) return;
    try {
      const res = await getAddressById(token, id);
      setSelectedAddress(res.data);
    } catch {
      const local = addresses.find((a) => a._id === id) || null;
      setSelectedAddress(local);
    }
  }

  return (
    <ProfileShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#101828]">My Addresses</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Manage your saved delivery addresses
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-primary-600/20 transition-colors self-start sm:self-auto cursor-pointer"
          >
            <FontAwesomeIcon icon={faPlus} className="w-4 h-4" />
            <span>Add Address</span>
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-36 rounded-2xl bg-white border border-gray-100 animate-pulse"
              />
            ))}
          </div>
        ) : addresses.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center space-y-3">
            <div className="size-14 mx-auto rounded-full bg-primary-50 text-primary-600 flex items-center justify-center">
              <FontAwesomeIcon icon={faLocationDot} className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-[#101828]">No saved addresses yet</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              Save a delivery address for faster checkout on your future FreshCart orders.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 bg-primary-600 text-white font-semibold px-5 py-2.5 rounded-xl mt-2 cursor-pointer"
            >
              <FontAwesomeIcon icon={faPlus} className="w-4 h-4" />
              <span>Add Your First Address</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-start justify-between gap-4 hover:border-primary-200 transition-colors"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="size-11 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                    <FontAwesomeIcon icon={faLocationDot} className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <h3 className="font-bold text-[#101828] truncate">{addr.name}</h3>
                    <p className="text-sm text-gray-600 break-words">{addr.details}</p>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faPhone} className="w-3 h-3" />
                        <span>{addr.phone}</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faCity} className="w-3 h-3" />
                        <span>{addr.city}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleInspectAddress(addr._id)}
                    aria-label="View address details"
                    className="size-9 rounded-lg bg-gray-100 hover:bg-primary-50 text-gray-600 hover:text-primary-600 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faCircleInfo} className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === addr._id}
                    onClick={() => handleRemoveAddress(addr._id)}
                    aria-label="Delete address"
                    className="size-9 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={deletingId === addr._id ? faSpinner : faTrash}
                      className={`w-3.5 h-3.5 ${deletingId === addr._id ? "animate-spin" : ""}`}
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Address Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4 flex items-center justify-between text-white">
              <h3 className="font-bold text-lg">Add Delivery Address</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 hover:bg-white/20 rounded-lg cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddAddress} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Address Label *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Home, Office"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-primary-600"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Cairo, Giza, Alexandria"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-primary-600"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Street Details *
                </label>
                <textarea
                  rows={3}
                  required
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Street name, building number, floor, apartment..."
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-primary-600"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01xxxxxxxxx"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:border-primary-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold cursor-pointer"
                >
                  {submitting && (
                    <FontAwesomeIcon icon={faSpinner} className="w-4 h-4 animate-spin" />
                  )}
                  <span>{submitting ? "Saving..." : "Save Address"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Single Address Modal */}
      {selectedAddress && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#101828]">{selectedAddress.name}</h3>
              <button
                type="button"
                onClick={() => setSelectedAddress(null)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-sm text-gray-600">
              <p>
                <span className="font-semibold text-gray-800">City:</span> {selectedAddress.city}
              </p>
              <p>
                <span className="font-semibold text-gray-800">Details:</span>{" "}
                {selectedAddress.details}
              </p>
              <p>
                <span className="font-semibold text-gray-800">Phone:</span> {selectedAddress.phone}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedAddress(null)}
              className="w-full py-2.5 rounded-xl bg-primary-600 text-white font-semibold text-sm cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </ProfileShell>
  );
}
