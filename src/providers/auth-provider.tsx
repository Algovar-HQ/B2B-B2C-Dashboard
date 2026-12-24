"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { setOnUnauthorizedHandler } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/query-keys";
import { tokenStorage } from "@/lib/auth/token-storage";
import { authApi } from "@/features/auth/api/auth.api";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import type { UserProfile } from "@/types/api";

interface AuthContextValue {
  user: UserProfile | null;
  isBootstrapped: boolean;
  isLoading: boolean;
  isAuthenticated: boolean;
  pendingMfaToken: string | null;
  setPendingMfaToken: (token: string | null) => void;
  setAuthenticatedUser: (user: UserProfile) => void;
  clearAuth: () => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [isBootstrapped, setIsBootstrapped] = React.useState(false);
  const [pendingMfaToken, setPendingMfaToken] = React.useState<string | null>(
    null,
  );
  const [hasToken, setHasToken] = React.useState(false);

  const meQuery = useCurrentUser(isBootstrapped && hasToken);

  const clearAuth = React.useCallback(() => {
    tokenStorage.clear();
    setHasToken(false);
    setPendingMfaToken(null);
    queryClient.removeQueries({ queryKey: queryKeys.auth.all });
  }, [queryClient]);

  const setAuthenticatedUser = React.useCallback(
    (user: UserProfile) => {
      setHasToken(Boolean(tokenStorage.getAccessToken()));
      setPendingMfaToken(null);
      queryClient.setQueryData(queryKeys.auth.me(), user);
    },
    [queryClient],
  );

  React.useEffect(() => {
    setOnUnauthorizedHandler(() => {
      tokenStorage.clear();
      setHasToken(false);
      queryClient.removeQueries({ queryKey: queryKeys.auth.me() });
    });

    return () => {
      setOnUnauthorizedHandler(null);
    };
  }, [queryClient]);

  React.useEffect(() => {
    let active = true;

    async function bootstrapSession() {
      if (tokenStorage.getAccessToken()) {
        setHasToken(true);
        setIsBootstrapped(true);
        return;
      }

      try {
        const res = await authApi.refresh();
        if (!active) return;

        if (res.tokens?.access_token) {
          setHasToken(true);
          if (res.user) {
            queryClient.setQueryData(queryKeys.auth.me(), res.user);
          }
        }
      } catch {
        if (active) {
          tokenStorage.clear();
          setHasToken(false);
        }
      } finally {
        if (active) {
          setIsBootstrapped(true);
        }
      }
    }

    void bootstrapSession();

    return () => {
      active = false;
    };
  }, [queryClient]);

  const user = meQuery.data ?? null;
  const isLoading = !isBootstrapped || (hasToken && meQuery.isLoading);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isBootstrapped,
      isLoading,
      isAuthenticated: Boolean(user),
      pendingMfaToken,
      setPendingMfaToken,
      setAuthenticatedUser,
      clearAuth,
    }),
    [
      user,
      isBootstrapped,
      isLoading,
      pendingMfaToken,
      setAuthenticatedUser,
      clearAuth,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuthContext must be used inside AuthProvider");
  }
  return ctx;
}
