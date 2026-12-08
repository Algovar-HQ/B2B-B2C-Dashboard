"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import { authApi } from "@/features/auth/api/auth.api";
import type {
  ForgotPasswordInput,
  LoginInput,
  MfaVerifyChallengeInput,
  ResendRegistrationInput,
  ResetPasswordInput,
  SellerRegisterInput,
  VerifyRegistrationInput,
} from "@/features/auth/schemas/auth.schema";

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
    onSuccess: (data) => {
      if (data.user) {
        queryClient.setQueryData(queryKeys.auth.me(), data.user);
      }
    },
  });
}

export function useSellerRegister() {
  return useMutation({
    mutationFn: (payload: SellerRegisterInput) =>
      authApi.registerSeller(payload),
  });
}

export function useVerifyRegistration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: VerifyRegistrationInput) =>
      authApi.verifyRegistration(payload),
    onSuccess: (data) => {
      if (data.user) {
        queryClient.setQueryData(queryKeys.auth.me(), data.user);
      }
    },
  });
}

export function useResendRegistrationOtp() {
  return useMutation({
    mutationFn: (payload: ResendRegistrationInput) =>
      authApi.resendRegistrationOtp(payload),
  });
}

export function useVerifyMfaChallenge() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: MfaVerifyChallengeInput) =>
      authApi.verifyMfaChallenge(payload),
    onSuccess: (data) => {
      if (data.user) {
        queryClient.setQueryData(queryKeys.auth.me(), data.user);
      }
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordInput) => authApi.forgotPassword(payload),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordInput) => authApi.resetPassword(payload),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      queryClient.removeQueries({ queryKey: queryKeys.auth.all });
    },
  });
}
