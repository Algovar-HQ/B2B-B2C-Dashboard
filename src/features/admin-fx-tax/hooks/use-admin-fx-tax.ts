"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import {
  adminFxTaxApi,
  type FxTaxListParams,
  type TaxType,
} from "@/features/admin-fx-tax/api/admin-fx-tax.api";

export function useExchangeRates(params?: {
  base_currency_code?: string;
  quote_currency_code?: string;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  return useQuery({
    queryKey: queryKeys.admin.exchangeRates(params as Record<string, unknown>),
    queryFn: () => adminFxTaxApi.listExchangeRates(params),
  });
}

export function useCreateExchangeRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminFxTaxApi.createExchangeRate,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.all }),
  });
}

export function useUpdateExchangeRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { rate?: number; effective_at?: string; source?: string | null };
    }) => adminFxTaxApi.updateExchangeRate(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.all }),
  });
}

export function useDeleteExchangeRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminFxTaxApi.deleteExchangeRate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.all }),
  });
}

export function useTaxCategories(params?: FxTaxListParams) {
  return useQuery({
    queryKey: queryKeys.admin.taxCategories(params as Record<string, unknown>),
    queryFn: () => adminFxTaxApi.listTaxCategories(params),
  });
}

export function useCreateTaxCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminFxTaxApi.createTaxCategory,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.taxCategories() }),
  });
}

export function useUpdateTaxCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      adminFxTaxApi.updateTaxCategory(id, { name }),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.taxCategories() }),
  });
}

export function useDeleteTaxCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminFxTaxApi.deleteTaxCategory(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.taxCategories() }),
  });
}

export function useTaxJurisdictions(params?: FxTaxListParams) {
  return useQuery({
    queryKey: queryKeys.admin.taxJurisdictions(params as Record<string, unknown>),
    queryFn: () => adminFxTaxApi.listTaxJurisdictions(params),
  });
}

export function useCreateTaxJurisdiction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminFxTaxApi.createTaxJurisdiction,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.taxJurisdictions() }),
  });
}

export function useUpdateTaxJurisdiction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { region_id?: string | null; name?: string; is_active?: boolean };
    }) => adminFxTaxApi.updateTaxJurisdiction(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.taxJurisdictions() }),
  });
}

export function useDeleteTaxJurisdiction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminFxTaxApi.deleteTaxJurisdiction(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.taxJurisdictions() }),
  });
}

export function useTaxRates(params?: FxTaxListParams) {
  return useQuery({
    queryKey: queryKeys.admin.taxRates(params as Record<string, unknown>),
    queryFn: () => adminFxTaxApi.listTaxRates(params),
  });
}

export function useCreateTaxRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      tax_category_id: string;
      jurisdiction_id: string;
      tax_type: TaxType;
      rate: number;
      is_inclusive?: boolean;
      reverse_charge?: boolean;
      valid_from: string;
      valid_to?: string | null;
      is_active?: boolean;
    }) => adminFxTaxApi.createTaxRate(payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.taxRates() }),
  });
}

export function useUpdateTaxRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminFxTaxApi.updateTaxRate>[1];
    }) => adminFxTaxApi.updateTaxRate(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.taxRates() }),
  });
}

export function useDeleteTaxRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminFxTaxApi.deleteTaxRate(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.taxRates() }),
  });
}
