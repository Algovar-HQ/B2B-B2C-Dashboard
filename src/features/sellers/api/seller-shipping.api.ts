import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/query-keys";

export interface ShippingMethodCountryDto {
  country_code: string;
  country_name: string;
  is_active: boolean;
}

export interface ShippingMethodRateDto {
  id: string;
  zone_id: string;
  zone_name: string;
  currency_code: string;
  base_fee: string;
  fee_per_kg: string;
  free_shipping_min_amount: string | null;
  min_days: number;
  max_days: number;
}

export interface SellerShippingMethodDto {
  id: string;
  seller_id: string;
  carrier_id: string | null;
  carrier_name: string | null;
  name: string;
  type: "courier" | "freight" | "pickup" | "digital";
  supports_cod: boolean;
  is_active: boolean;
  countries_count: number;
  rates_count: number;
  countries: ShippingMethodCountryDto[];
  rates: ShippingMethodRateDto[];
  created_at: string;
  updated_at: string;
}

export interface PaginatedSellerShippingMethodsDto {
  data: SellerShippingMethodDto[];
  meta: { page: number; limit: number; total: number; total_pages: number };
}

export interface SellerShippingOptionsDto {
  carriers: Array<{ id: string; code: string; name: string }>;
  zones: Array<{ id: string; name: string; country_code: string | null }>;
  countries: Array<{ code: string; name: string }>;
  currencies: Array<{
    code: string;
    name: string;
    symbol: string;
    minor_unit: number;
  }>;
}

export function useSellerShippingOptions(sellerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sellers.shippingOptions(sellerId ?? ""),
    queryFn: () =>
      apiRequest<SellerShippingOptionsDto>(
        `/sellers/${sellerId}/shipping-methods/options`,
      ),
    enabled: Boolean(sellerId),
  });
}

export function useSellerShippingMethods(
  sellerId: string | undefined,
  params: { page?: number; limit?: number; search?: string },
) {
  const queryParams = {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
    search: params.search?.trim() || undefined,
  };
  return useQuery({
    queryKey: queryKeys.sellers.shippingMethods(sellerId ?? "", queryParams),
    queryFn: () =>
      apiRequest<PaginatedSellerShippingMethodsDto>(
        `/sellers/${sellerId}/shipping-methods`,
        { query: queryParams },
      ),
    enabled: Boolean(sellerId),
  });
}

export function useCreateSellerShippingMethod(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      carrier_id?: string | null;
      name: string;
      type: "courier" | "freight" | "pickup" | "digital";
      supports_cod: boolean;
      is_active: boolean;
    }) =>
      apiRequest<SellerShippingMethodDto>(
        `/sellers/${sellerId}/shipping-methods`,
        { method: "POST", body: input },
      ),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.shippingMethods(sellerId),
      });
    },
  });
}

export function useUpdateSellerShippingMethod(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      methodId,
      input,
    }: {
      methodId: string;
      input: {
        carrier_id?: string | null;
        name?: string;
        type?: "courier" | "freight" | "pickup" | "digital";
        supports_cod?: boolean;
        is_active?: boolean;
      };
    }) =>
      apiRequest<SellerShippingMethodDto>(
        `/sellers/${sellerId}/shipping-methods/${methodId}`,
        { method: "PATCH", body: input },
      ),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.shippingMethods(sellerId),
      });
    },
  });
}

export function useReplaceShippingCountries(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      methodId,
      countries,
    }: {
      methodId: string;
      countries: Array<{ country_code: string; is_active: boolean }>;
    }) =>
      apiRequest<ShippingMethodCountryDto[]>(
        `/sellers/${sellerId}/shipping-methods/${methodId}/countries`,
        { method: "PUT", body: { countries } },
      ),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.shippingMethods(sellerId),
      });
    },
  });
}

export function useReplaceShippingRates(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      methodId,
      rates,
    }: {
      methodId: string;
      rates: Array<{
        zone_id: string;
        currency_code: string;
        base_fee: string;
        fee_per_kg: string;
        free_shipping_min_amount: string | null;
        min_days: number;
        max_days: number;
      }>;
    }) =>
      apiRequest<ShippingMethodRateDto[]>(
        `/sellers/${sellerId}/shipping-methods/${methodId}/rates`,
        { method: "PUT", body: { rates } },
      ),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.shippingMethods(sellerId),
      });
    },
  });
}
