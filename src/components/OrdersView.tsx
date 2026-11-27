"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBoxOpen,
  faCalendarDay,
  faCheckCircle,
  faChevronDown,
  faChevronUp,
  faClock,
  faCreditCard,
  faCubes,
  faLocationDot,
  faMoneyBillWave,
  faPhone,
  faReceipt,
  faTruckFast,
} from "@fortawesome/free-solid-svg-icons";
import { getUserOrders } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { FeaturesBar } from "@/components/FeaturesBar";
import type { Order } from "@/types/api";

interface OrdersViewProps {
  refreshCartOnMount?: boolean;
}

export function OrdersView({ refreshCartOnMount = false }: OrdersViewProps) {
  const { userId, isAuthenticated, isLoading: authLoading } = useAuth();
  const { refreshCart } = useCart();

  const [rawOrders, setRawOrders] = useState<Order[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const shouldFetch = !authLoading && isAuthenticated && Boolean(userId);
  const loading = authLoading || (shouldFetch && loadedUserId !== userId);
  const orders = shouldFetch ? rawOrders : [];

  useEffect(() => {
    if (refreshCartOnMount && isAuthenticated) {
      refreshCart().catch(() => {});
    }
  }, [refreshCartOnMount, isAuthenticated, refreshCart]);

  useEffect(() => {
    if (!shouldFetch || !userId) return;
    let active = true;

    getUserOrders(userId)
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? [...res] : [];
        list.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setRawOrders(list);
        if (list.length > 0) {
          setExpandedIds(new Set([list[0]._id]));
        }
      })
      .catch(() => {
        if (active) setRawOrders([]);
      })
      .finally(() => {
        if (active) setLoadedUserId(userId);
      });

    return () => {
      active = false;
    };
  }, [shouldFetch, userId]);

  function toggleOrder(orderId: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(orderId)) {
        next.delete(orderId);
      } else {
        next.add(orderId);
      }
      return next;
    });
  }

  return (
    <div className="min-h-screen bg-[#f9fafb]">
      <div className="container-fresh py-8 md:py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-primary-600 transition-colors">
            Home
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-[#101828] font-medium">My Orders</span>
        </nav>

        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div
              className="size-12 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
              }}
            >
              <FontAwesomeIcon icon={faBoxOpen} className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#101828]">
                My Orders
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Track and manage your{" "}
                <strong className="text-[#101828]">{orders.length}</strong>{" "}
                {orders.length === 1 ? "order" : "orders"}
              </p>
            </div>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-white border border-gray-200 hover:border-primary-300 hover:text-primary-600 text-sm font-semibold text-[#101828] shadow-xs transition-colors"
          >
            Continue Shopping
          </Link>
        </div>

        {/* Auth / Loading / Empty / Orders */}
        {authLoading || loading ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="h-44 rounded-2xl bg-white border border-gray-100 animate-pulse"
              />
            ))}
          </div>
        ) : !isAuthenticated ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-xs max-w-xl mx-auto space-y-4">
            <div className="size-16 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto">
              <FontAwesomeIcon icon={faBoxOpen} className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#101828]">
              Sign in to track your orders
            </h2>
            <p className="text-sm text-gray-500">
              Sign in to view your order history, delivery details, and payment status.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
            >
              Sign In
            </Link>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-xs max-w-xl mx-auto space-y-4">
            <div className="size-16 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
              <FontAwesomeIcon icon={faBoxOpen} className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#101828]">No orders placed yet</h2>
            <p className="text-sm text-gray-500">
              Once you place an order via Cash on Delivery or online payment, it will
              appear here.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const isExpanded = expandedIds.has(order._id);
              const firstItem = order.cartItems?.[0];
              const extraCount = Math.max(0, (order.cartItems?.length || 0) - 1);
              const totalUnits = (order.cartItems || []).reduce(
                (acc, it) => acc + (it.count || 0),
                0
              );
              const itemsSubtotal = (order.cartItems || []).reduce(
                (acc, it) => acc + (it.count || 0) * (it.price || 0),
                0
              );
              const isCard = order.paymentMethodType === "card";

              let statusBadge = {
                label: "Processing",
                icon: faClock,
                classes: "bg-amber-50 text-amber-700 border-amber-200",
              };
              if (order.isDelivered) {
                statusBadge = {
                  label: "Delivered",
                  icon: faCheckCircle,
                  classes: "bg-primary-50 text-primary-700 border-primary-200",
                };
              } else if (order.isPaid) {
                statusBadge = {
                  label: "On the way",
                  icon: faTruckFast,
                  classes: "bg-blue-50 text-blue-700 border-blue-200",
                };
              }

              return (
                <div
                  key={order._id}
                  className="rounded-2xl bg-white border border-gray-100 shadow-xs overflow-hidden"
                >
                  {/* Top Summary Bar */}
                  <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="relative size-16 sm:size-20 rounded-xl bg-gray-50 border border-gray-100 p-1.5 flex items-center justify-center shrink-0">
                        {firstItem?.product?.imageCover ? (
                          <img
                            src={firstItem.product.imageCover}
                            alt={firstItem.product.title || "Order item"}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <FontAwesomeIcon
                            icon={faBoxOpen}
                            className="w-6 h-6 text-gray-300"
                          />
                        )}
                        {extraCount > 0 && (
                          <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-[#101828] text-white text-[10px] font-bold shadow-xs">
                            +{extraCount}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold ${statusBadge.classes}`}
                          >
                            <FontAwesomeIcon
                              icon={statusBadge.icon}
                              className="w-3 h-3"
                            />
                            <span>{statusBadge.label}</span>
                          </span>
                          <span className="text-sm font-bold text-[#101828]">
                            # {order.id}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                          <span className="inline-flex items-center gap-1.5">
                            <FontAwesomeIcon
                              icon={faCalendarDay}
                              className="w-3 h-3 text-gray-400"
                            />
                            {new Date(order.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <FontAwesomeIcon
                              icon={faCubes}
                              className="w-3 h-3 text-gray-400"
                            />
                            {totalUnits} {totalUnits === 1 ? "item" : "items"}
                          </span>
                          {order.shippingAddress?.city && (
                            <span className="inline-flex items-center gap-1.5">
                              <FontAwesomeIcon
                                icon={faLocationDot}
                                className="w-3 h-3 text-gray-400"
                              />
                              {order.shippingAddress.city}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 ml-auto">
                      <div className="text-right">
                        <div className="flex items-center justify-end gap-1.5 text-xs text-gray-500 mb-0.5">
                          <FontAwesomeIcon
                            icon={isCard ? faCreditCard : faMoneyBillWave}
                            className="w-3.5 h-3.5 text-primary-600"
                          />
                          <span>{isCard ? "Card" : "Cash"}</span>
                          <span>•</span>
                          <span
                            className={
                              order.isPaid
                                ? "text-primary-600 font-semibold"
                                : "text-amber-600 font-semibold"
                            }
                          >
                            {order.isPaid ? "Paid" : "Unpaid"}
                          </span>
                        </div>
                        <p className="text-lg sm:text-xl font-bold text-[#101828]">
                          {order.totalOrderPrice.toLocaleString()} EGP
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleOrder(order._id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                          isExpanded
                            ? "bg-primary-600 text-white hover:bg-primary-700"
                            : "bg-gray-100 text-[#101828] hover:bg-gray-200"
                        }`}
                      >
                        <span>{isExpanded ? "Hide" : "Details"}</span>
                        <FontAwesomeIcon
                          icon={isExpanded ? faChevronUp : faChevronDown}
                          className="w-3 h-3"
                        />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Order Details */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 bg-gray-50/40 p-5 sm:p-6 space-y-6">
                      {/* Items List */}
                      <div className="space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                          Order Items
                        </h3>
                        <div className="space-y-2.5">
                          {(order.cartItems || []).map((item) => {
                            const prod = item.product;
                            const pid = prod?._id || prod?.id || "";
                            return (
                              <div
                                key={item._id}
                                className="rounded-xl bg-white border border-gray-100 p-3.5 flex items-center justify-between gap-4"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <div className="size-14 rounded-lg bg-gray-50 border border-gray-100 p-1.5 flex items-center justify-center shrink-0">
                                    {prod?.imageCover ? (
                                      <img
                                        src={prod.imageCover}
                                        alt={prod.title || "Item"}
                                        className="w-full h-full object-contain"
                                      />
                                    ) : (
                                      <FontAwesomeIcon
                                        icon={faBoxOpen}
                                        className="w-5 h-5 text-gray-300"
                                      />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    {pid ? (
                                      <Link
                                        href={`/products/${pid}`}
                                        className="text-sm font-semibold text-[#101828] hover:text-primary-600 transition-colors line-clamp-1 block"
                                      >
                                        {prod?.title || "Product"}
                                      </Link>
                                    ) : (
                                      <p className="text-sm font-semibold text-[#101828] line-clamp-1">
                                        {prod?.title || "Product"}
                                      </p>
                                    )}
                                    <p className="text-xs text-gray-500 mt-0.5">
                                      {item.count} &times;{" "}
                                      {item.price.toLocaleString()} EGP
                                    </p>
                                  </div>
                                </div>

                                <span className="text-sm font-bold text-[#101828] shrink-0">
                                  {(item.count * item.price).toLocaleString()} EGP
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Delivery Address & Order Summary 2-Col Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Delivery Address Blue Card */}
                        <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-4 space-y-2">
                          <div className="flex items-center gap-2 text-blue-900 font-bold text-sm">
                            <FontAwesomeIcon
                              icon={faLocationDot}
                              className="w-4 h-4 text-blue-600"
                            />
                            <span>Delivery Address</span>
                          </div>
                          {order.shippingAddress ? (
                            <div className="space-y-1 text-xs text-blue-900/80">
                              <p className="font-semibold text-blue-950">
                                {order.shippingAddress.city}
                              </p>
                              <p>{order.shippingAddress.details}</p>
                              <p className="inline-flex items-center gap-1.5 pt-1 font-medium text-blue-900">
                                <FontAwesomeIcon icon={faPhone} className="w-3 h-3" />
                                {order.shippingAddress.phone}
                              </p>
                            </div>
                          ) : (
                            <p className="text-xs text-blue-800/70">
                              Standard delivery address on file
                            </p>
                          )}
                        </div>

                        {/* Order Summary Amber Card */}
                        <div className="rounded-xl bg-amber-50/70 border border-amber-100 p-4 space-y-2">
                          <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                            <FontAwesomeIcon
                              icon={faReceipt}
                              className="w-4 h-4 text-amber-600"
                            />
                            <span>Order Summary</span>
                          </div>
                          <div className="space-y-1.5 text-xs text-amber-950/80">
                            <div className="flex justify-between">
                              <span>Subtotal</span>
                              <span className="font-semibold">
                                {itemsSubtotal.toLocaleString()} EGP
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Shipping</span>
                              <span className="font-semibold">
                                {order.shippingPrice > 0
                                  ? `${order.shippingPrice.toLocaleString()} EGP`
                                  : "FREE"}
                              </span>
                            </div>
                            {order.taxPrice > 0 && (
                              <div className="flex justify-between">
                                <span>Tax</span>
                                <span className="font-semibold">
                                  {order.taxPrice.toLocaleString()} EGP
                                </span>
                              </div>
                            )}
                            <div className="pt-2 border-t border-amber-200 flex justify-between text-sm font-bold text-amber-950">
                              <span>Total</span>
                              <span>
                                {order.totalOrderPrice.toLocaleString()} EGP
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <FeaturesBar />
    </div>
  );
}
