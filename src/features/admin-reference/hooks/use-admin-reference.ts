"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import {
  adminReferenceApi,
  type DocumentAppliesTo,
  type ReferenceListParams,
  type RegionKind,
} from "@/features/admin-reference/api/admin-reference.api";

export function useAdminCurrencies(params?: ReferenceListParams) {
  return useQuery({
    queryKey: queryKeys.admin.currencies(params as Record<string, unknown>),
    queryFn: () => adminReferenceApi.listCurrencies(params),
  });
}

export function useCreateCurrency() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminReferenceApi.createCurrency,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.currencies() }),
  });
}

export function useUpdateCurrency() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      code,
      payload,
    }: {
      code: string;
      payload: Parameters<typeof adminReferenceApi.updateCurrency>[1];
    }) => adminReferenceApi.updateCurrency(code, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.currencies() }),
  });
}

export function useDeleteCurrency() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => adminReferenceApi.deleteCurrency(code),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.currencies() }),
  });
}

export function useAdminCountries(params?: ReferenceListParams) {
  return useQuery({
    queryKey: queryKeys.admin.countries(params as Record<string, unknown>),
    queryFn: () => adminReferenceApi.listCountries(params),
  });
}

export function useCreateCountry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminReferenceApi.createCountry,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.countries() }),
  });
}

export function useUpdateCountry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      code,
      payload,
    }: {
      code: string;
      payload: Parameters<typeof adminReferenceApi.updateCountry>[1];
    }) => adminReferenceApi.updateCountry(code, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.countries() }),
  });
}

export function useDeleteCountry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => adminReferenceApi.deleteCountry(code),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.countries() }),
  });
}

export function useCountryRegions(
  countryCode: string | null,
  params?: ReferenceListParams,
) {
  return useQuery({
    queryKey: queryKeys.admin.countryRegions(
      countryCode ?? "",
      params as Record<string, unknown>,
    ),
    queryFn: () => adminReferenceApi.listCountryRegions(countryCode!, params),
    enabled: Boolean(countryCode),
  });
}

export function useCreateCountryRegion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      countryCode,
      payload,
    }: {
      countryCode: string;
      payload: { code: string; name: string; kind: RegionKind; is_active?: boolean };
    }) => adminReferenceApi.createCountryRegion(countryCode, payload),
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({
        queryKey: queryKeys.admin.countryRegions(vars.countryCode),
      }),
  });
}

export function useUpdateCountryRegion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      countryCode,
      regionId,
      payload,
    }: {
      countryCode: string;
      regionId: string;
      payload: Parameters<typeof adminReferenceApi.updateCountryRegion>[2];
    }) => adminReferenceApi.updateCountryRegion(countryCode, regionId, payload),
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({
        queryKey: queryKeys.admin.countryRegions(vars.countryCode),
      }),
  });
}

export function useDeleteCountryRegion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      countryCode,
      regionId,
    }: {
      countryCode: string;
      regionId: string;
    }) => adminReferenceApi.deleteCountryRegion(countryCode, regionId),
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({
        queryKey: queryKeys.admin.countryRegions(vars.countryCode),
      }),
  });
}

export function useAdminUnits(params?: ReferenceListParams) {
  return useQuery({
    queryKey: queryKeys.admin.units(params as Record<string, unknown>),
    queryFn: () => adminReferenceApi.listUnits(params),
  });
}

export function useCreateUnit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminReferenceApi.createUnit,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.units() }),
  });
}

export function useUpdateUnit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      code,
      payload,
    }: {
      code: string;
      payload: { name?: string; allows_fraction?: boolean };
    }) => adminReferenceApi.updateUnit(code, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.units() }),
  });
}

export function useDeleteUnit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => adminReferenceApi.deleteUnit(code),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.units() }),
  });
}

export function useAdminDocumentTypes(params?: ReferenceListParams) {
  return useQuery({
    queryKey: queryKeys.admin.documentTypes(params as Record<string, unknown>),
    queryFn: () => adminReferenceApi.listDocumentTypes(params),
  });
}

export function useCreateDocumentType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      code: string;
      name: string;
      applies_to: DocumentAppliesTo;
      country_code?: string | null;
      is_required?: boolean;
      has_expiry?: boolean;
      is_active?: boolean;
    }) => adminReferenceApi.createDocumentType(payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.documentTypes() }),
  });
}

export function useUpdateDocumentType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      code,
      payload,
    }: {
      code: string;
      payload: Parameters<typeof adminReferenceApi.updateDocumentType>[1];
    }) => adminReferenceApi.updateDocumentType(code, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.documentTypes() }),
  });
}

export function useDeleteDocumentType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => adminReferenceApi.deleteDocumentType(code),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.documentTypes() }),
  });
}
