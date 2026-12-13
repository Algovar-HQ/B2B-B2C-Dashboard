"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import { authApi } from "@/features/auth/api/auth.api";
import { sellersApi } from "@/features/sellers/api/sellers.api";
import type {
  CreateSellerInput,
  ListSellersQuery,
  SellerKycFiles,
  VerifySellerInput,
} from "@/features/sellers/schemas/sellers.schema";

export function useSellersList(query: ListSellersQuery, enabled = true) {
  return useQuery({
    queryKey: queryKeys.sellers.list({ ...query }),
    queryFn: () => sellersApi.listSellers(query),
    enabled,
    placeholderData: (previous) => previous,
  });
}

export function useSellerDetail(id: string | null) {
  return useQuery({
    queryKey: queryKeys.sellers.detail(id ?? ""),
    queryFn: () => sellersApi.getSeller(id!),
    enabled: Boolean(id),
  });
}

export function useSellerVerifications(id: string | null) {
  return useQuery({
    queryKey: queryKeys.sellers.verifications(id ?? ""),
    queryFn: () => sellersApi.getSellerVerifications(id!),
    enabled: Boolean(id),
  });
}

export function useVerifySeller() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: VerifySellerInput;
    }) => sellersApi.verifySeller(id, payload),
    onSuccess: async (updated) => {
      queryClient.setQueryData(queryKeys.sellers.detail(updated.id), updated);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.sellers.all }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.sellers.verifications(updated.id),
        }),
      ]);
    },
  });
}

export function useMySeller(enabled = true) {
  return useQuery({
    queryKey: queryKeys.sellers.mine(),
    queryFn: () => sellersApi.getMySeller(),
    enabled,
  });
}

export function useCreateSeller() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      payload,
      files,
    }: {
      payload: CreateSellerInput;
      files?: SellerKycFiles;
    }) => sellersApi.createSeller(payload, files),
    onSuccess: async () => {
      try {
        const refreshed = await authApi.refresh();
        if (refreshed.user) {
          queryClient.setQueryData(queryKeys.auth.me(), refreshed.user);
        } else {
          await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
        }
      } catch {
        await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      }
      await queryClient.invalidateQueries({ queryKey: queryKeys.sellers.mine() });
    },
  });
}
