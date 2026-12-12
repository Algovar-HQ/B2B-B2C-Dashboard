"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import { adminLocalesApi } from "@/features/admin-locales/api/admin-locales.api";

export function useAdminLocales(enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.locales(),
    queryFn: () => adminLocalesApi.listLocales(),
    enabled,
  });
}

export function useCreateAdminLocale() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      code: string;
      name: string;
      is_active?: boolean;
      is_default?: boolean;
    }) => adminLocalesApi.createLocale(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.admin.locales(),
      });
    },
  });
}

export function useUpdateAdminLocale() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      code,
      payload,
    }: {
      code: string;
      payload: {
        code?: string;
        name?: string;
        is_active?: boolean;
        is_default?: boolean;
      };
    }) => adminLocalesApi.updateLocale(code, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.admin.locales(),
      });
    },
  });
}

export function useDeleteAdminLocale() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => adminLocalesApi.deleteLocale(code),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.admin.locales(),
      });
    },
  });
}
