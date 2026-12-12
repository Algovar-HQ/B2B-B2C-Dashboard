"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import { authApi } from "@/features/auth/api/auth.api";
import type { LoginInput } from "@/features/auth/schemas/auth.schema";

export function useCurrentUser(enabled = true) {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: () => authApi.getMe(),
    enabled,
    retry: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LoginInput) => authApi.login(payload),
    onSuccess: async (data) => {
      if (data.tokens?.access_token) {
        await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      }
    },
  });
}

export function useVerifyMfa() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ mfaToken, code }: { mfaToken: string; code: string }) =>
      authApi.verifyMfa(mfaToken, code),
    onSuccess: async (data) => {
      if (data.tokens?.access_token) {
        await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      }
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => authApi.forgotPassword(email),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: {
      email: string;
      code: string;
      new_password: string;
    }) => authApi.resetPassword(payload),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      queryClient.removeQueries({ queryKey: queryKeys.auth.all });
      queryClient.removeQueries({ queryKey: queryKeys.admin.all });
      queryClient.removeQueries({ queryKey: queryKeys.sellers.all });
    },
  });
}
