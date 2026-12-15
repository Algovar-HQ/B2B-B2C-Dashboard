"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import {
  adminShippingApi,
  type ShippingListParams,
} from "@/features/admin-shipping/api/admin-shipping.api";

export function useAdminCarriers(params?: ShippingListParams) {
  return useQuery({
    queryKey: queryKeys.admin.carriers(params as Record<string, unknown>),
    queryFn: () => adminShippingApi.listCarriers(params),
  });
}

export function useCreateCarrier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminShippingApi.createCarrier,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.carriers() }),
  });
}

export function useUpdateCarrier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminShippingApi.updateCarrier>[1];
    }) => adminShippingApi.updateCarrier(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.carriers() });
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingMethods() });
    },
  });
}

export function useDeleteCarrier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminShippingApi.deleteCarrier(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.carriers() }),
  });
}

export function useAdminShippingZones(params?: ShippingListParams) {
  return useQuery({
    queryKey: queryKeys.admin.shippingZones(params as Record<string, unknown>),
    queryFn: () => adminShippingApi.listZones(params),
  });
}

export function useCreateShippingZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminShippingApi.createZone,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingZones() }),
  });
}

export function useUpdateShippingZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminShippingApi.updateZone>[1];
    }) => adminShippingApi.updateZone(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingZones() });
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingRates() });
    },
  });
}

export function useDeleteShippingZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminShippingApi.deleteZone(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingZones() }),
  });
}

export function usePutShippingZoneAreas() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      items,
    }: {
      id: string;
      items: Array<{ country_code: string; region?: string | null }>;
    }) => adminShippingApi.putZoneAreas(id, items),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingZones() }),
  });
}

export function useAdminShippingMethods(params?: ShippingListParams) {
  return useQuery({
    queryKey: queryKeys.admin.shippingMethods(params as Record<string, unknown>),
    queryFn: () => adminShippingApi.listMethods(params),
  });
}

export function useCreateShippingMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminShippingApi.createMethod,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingMethods() }),
  });
}

export function useUpdateShippingMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminShippingApi.updateMethod>[1];
    }) => adminShippingApi.updateMethod(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingMethods() });
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingRates() });
    },
  });
}

export function useDeleteShippingMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminShippingApi.deleteMethod(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingMethods() }),
  });
}

export function usePutShippingMethodCountries() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      items,
    }: {
      id: string;
      items: Array<{ country_code: string; is_active?: boolean }>;
    }) => adminShippingApi.putMethodCountries(id, items),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingMethods() }),
  });
}

export function useAdminShippingRates(
  params?: ShippingListParams & {
    shipping_method_id?: string;
    zone_id?: string;
  },
) {
  return useQuery({
    queryKey: queryKeys.admin.shippingRates(params as Record<string, unknown>),
    queryFn: () => adminShippingApi.listRates(params),
  });
}

export function useCreateShippingRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminShippingApi.createRate,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingRates() });
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingMethods() });
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingZones() });
    },
  });
}

export function useUpdateShippingRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminShippingApi.updateRate>[1];
    }) => adminShippingApi.updateRate(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingRates() }),
  });
}

export function useDeleteShippingRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminShippingApi.deleteRate(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingRates() });
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingMethods() });
      qc.invalidateQueries({ queryKey: queryKeys.admin.shippingZones() });
    },
  });
}
