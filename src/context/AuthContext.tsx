"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { verifyToken } from "@/lib/api";
import type { AuthUser } from "@/types/api";

interface AuthContextValue {
  user: AuthUser | null;
  userId: string | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithAuth: (token: string, user: AuthUser, rememberMe?: boolean) => Promise<void>;
  updateUserLocal: (partial: Partial<AuthUser>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = "freshcart_token";
const USER_KEY = "freshcart_user";

function readStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(key) ?? sessionStorage.getItem(key);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearAuth = useCallback(() => {
    setToken(null);
    setUser(null);
    setUserId(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      const savedToken = readStorage(TOKEN_KEY);
      const savedUserRaw = readStorage(USER_KEY);
      let savedUser: AuthUser | null = null;
      if (savedUserRaw) {
        try {
          savedUser = JSON.parse(savedUserRaw) as AuthUser;
        } catch {
          savedUser = null;
        }
      }

      if (!savedToken) {
        if (active) setIsLoading(false);
        return;
      }

      try {
        const res = await verifyToken(savedToken);
        if (!active) return;
        setToken(savedToken);
        setUserId(res.decoded.id);
        setUser({
          name: savedUser?.name || res.decoded.name,
          email: savedUser?.email || "",
          role: res.decoded.role || savedUser?.role || "user",
          id: res.decoded.id,
          phone: savedUser?.phone,
        });
      } catch {
        if (active) clearAuth();
      } finally {
        if (active) setIsLoading(false);
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, [clearAuth]);

  const loginWithAuth = useCallback(
    async (newToken: string, newUser: AuthUser, rememberMe = true) => {
      let decodedId = newUser.id || null;
      let decodedRole = newUser.role || "user";
      let decodedName = newUser.name;
      try {
        const verified = await verifyToken(newToken);
        decodedId = verified.decoded.id;
        decodedRole = verified.decoded.role || decodedRole;
        decodedName = decodedName || verified.decoded.name;
      } catch {
        // Keep payload values if verifyToken transiently fails right after signup
      }

      const finalUser: AuthUser = {
        ...newUser,
        name: decodedName,
        role: decodedRole,
        id: decodedId || undefined,
      };

      setToken(newToken);
      setUser(finalUser);
      setUserId(decodedId);

      if (typeof window !== "undefined") {
        const target = rememberMe ? localStorage : sessionStorage;
        const other = rememberMe ? sessionStorage : localStorage;
        other.removeItem(TOKEN_KEY);
        other.removeItem(USER_KEY);
        target.setItem(TOKEN_KEY, newToken);
        target.setItem(USER_KEY, JSON.stringify(finalUser));
      }
    },
    []
  );

  const updateUserLocal = useCallback((partial: Partial<AuthUser>) => {
    setUser((prev) => {
      const next = prev ? { ...prev, ...partial } : ({ ...partial } as AuthUser);
      if (typeof window !== "undefined") {
        if (localStorage.getItem(TOKEN_KEY)) {
          localStorage.setItem(USER_KEY, JSON.stringify(next));
        } else if (sessionStorage.getItem(TOKEN_KEY)) {
          sessionStorage.setItem(USER_KEY, JSON.stringify(next));
        }
      }
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        userId,
        token,
        isAuthenticated: Boolean(token),
        isLoading,
        loginWithAuth,
        updateUserLocal,
        logout: clearAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
