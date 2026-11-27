"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { addToWishlist, getWishlist, removeFromWishlist } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { Product } from "@/types/api";

interface WishlistContextValue {
  items: Product[];
  wishlistIds: Set<string>;
  count: number;
  isLoading: boolean;
  mutatingId: string | null;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (productId: string) => Promise<boolean>;
  removeItem: (productId: string) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { token, isAuthenticated } = useAuth();
  const [items, setItems] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [mutatingId, setMutatingId] = useState<string | null>(null);

  const refreshWishlist = useCallback(async () => {
    if (!token) {
      setItems([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await getWishlist(token);
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch {
      // Keep current items if transient error
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated || !token) return;
    getWishlist(token)
      .then((res) => {
        if (active) {
          setItems(Array.isArray(res.data) ? res.data : []);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated, token]);

  const activeItems = useMemo(
    () => (isAuthenticated && token ? items : []),
    [isAuthenticated, token, items]
  );

  const wishlistIds = useMemo(
    () => new Set(activeItems.map((p) => p._id || p.id || "")),
    [activeItems]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.has(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!token) {
        toast.error("Please sign in to save items to your wishlist");
        return false;
      }
      setMutatingId(productId);
      try {
        if (wishlistIds.has(productId)) {
          await removeFromWishlist(token, productId);
          setItems((prev) => prev.filter((p) => (p._id || p.id) !== productId));
          toast.success("Removed from wishlist");
        } else {
          await addToWishlist(token, productId);
          await refreshWishlist();
          toast.success("Added to wishlist");
        }
        return true;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update wishlist");
        return false;
      } finally {
        setMutatingId(null);
      }
    },
    [token, wishlistIds, refreshWishlist]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      if (!token) return;
      setMutatingId(productId);
      try {
        await removeFromWishlist(token, productId);
        setItems((prev) => prev.filter((p) => (p._id || p.id) !== productId));
        toast.success("Removed from wishlist");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to remove item");
      } finally {
        setMutatingId(null);
      }
    },
    [token]
  );

  return (
    <WishlistContext.Provider
      value={{
        items: activeItems,
        wishlistIds,
        count: activeItems.length,
        isLoading,
        mutatingId,
        isInWishlist,
        toggleWishlist,
        removeItem,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}
