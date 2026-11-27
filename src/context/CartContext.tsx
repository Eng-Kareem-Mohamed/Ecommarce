"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  addToCart,
  ApiError,
  applyCouponToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItemQuantity,
} from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { CartData, CartResponse } from "@/types/api";

interface CartContextValue {
  cart: CartData | null;
  cartId: string | null;
  numOfCartItems: number;
  totalCartPrice: number;
  totalAfterDiscount: number | null;
  isLoading: boolean;
  mutatingProductId: string | null;
  refreshCart: () => Promise<void>;
  addItem: (productId: string) => Promise<boolean>;
  updateQuantity: (productId: string, count: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearAllCart: () => Promise<void>;
  applyCoupon: (couponName: string) => Promise<boolean>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { token, isAuthenticated } = useAuth();
  const [cart, setCart] = useState<CartData | null>(null);
  const [cartId, setCartId] = useState<string | null>(null);
  const [numOfCartItems, setNumOfCartItems] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [mutatingProductId, setMutatingProductId] = useState<string | null>(null);

  const applyCartResponse = useCallback((res: CartResponse | null) => {
    if (!res || !res.data) {
      setCart(null);
      setCartId(null);
      setNumOfCartItems(0);
      return;
    }
    setCart(res.data);
    setCartId(res.cartId || res.data._id || null);
    setNumOfCartItems(res.numOfCartItems ?? res.data.products?.length ?? 0);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!token) {
      applyCartResponse(null);
      return;
    }
    setIsLoading(true);
    try {
      const res = await getCart(token);
      applyCartResponse(res);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        applyCartResponse(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, [token, applyCartResponse]);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated || !token) return;
    getCart(token)
      .then((res) => {
        if (active) applyCartResponse(res);
      })
      .catch((err) => {
        if (active && err instanceof ApiError && err.status === 404) {
          applyCartResponse(null);
        }
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, token, applyCartResponse]);

  const addItem = useCallback(
    async (productId: string) => {
      if (!token) {
        toast.error("Please sign in to add items to your cart");
        return false;
      }
      setMutatingProductId(productId);
      try {
        await addToCart(token, productId);
        // Fetch populated cart so product images & titles are always complete
        const full = await getCart(token);
        applyCartResponse(full);
        toast.success("Product added to your cart");
        return true;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to add product to cart");
        return false;
      } finally {
        setMutatingProductId(null);
      }
    },
    [token, applyCartResponse]
  );

  const updateQuantity = useCallback(
    async (productId: string, count: number) => {
      if (!token || count < 1) return;
      setMutatingProductId(productId);
      try {
        const res = await updateCartItemQuantity(token, productId, count);
        applyCartResponse(res);
        toast.success("Cart quantity updated");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update quantity");
      } finally {
        setMutatingProductId(null);
      }
    },
    [token, applyCartResponse]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      if (!token) return;
      setMutatingProductId(productId);
      try {
        const res = await removeCartItem(token, productId);
        applyCartResponse(res);
        toast.success("Item removed from cart");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to remove item");
      } finally {
        setMutatingProductId(null);
      }
    },
    [token, applyCartResponse]
  );

  const clearAllCart = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      await clearCart(token);
      applyCartResponse(null);
      toast.success("Your cart has been cleared");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to clear cart");
    } finally {
      setIsLoading(false);
    }
  }, [token, applyCartResponse]);

  const applyCoupon = useCallback(
    async (couponName: string) => {
      if (!token) return false;
      setIsLoading(true);
      try {
        const res = await applyCouponToCart(token, couponName);
        applyCartResponse(res);
        toast.success(`Coupon "${couponName}" applied`);
        return true;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Invalid or expired promo code");
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [token, applyCartResponse]
  );

  const hasAuth = Boolean(isAuthenticated && token);

  return (
    <CartContext.Provider
      value={{
        cart: hasAuth ? cart : null,
        cartId: hasAuth ? cartId : null,
        numOfCartItems: hasAuth ? numOfCartItems : 0,
        totalCartPrice: hasAuth ? (cart?.totalCartPrice ?? 0) : 0,
        totalAfterDiscount: hasAuth ? (cart?.totalAfterDiscount ?? null) : null,
        isLoading,
        mutatingProductId,
        refreshCart,
        addItem,
        updateQuantity,
        removeItem,
        clearAllCart,
        applyCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
