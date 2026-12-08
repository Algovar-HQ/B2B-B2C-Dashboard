"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import { authApi } from "@/features/auth/api/auth.api";
import { sellersApi } from "@/features/sellers/api/sellers.api";
import type {
  CreateSellerInput,
  SellerKycFiles,
} from "@/features/sellers/schemas/sellers.schema";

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
