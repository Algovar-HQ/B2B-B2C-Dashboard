import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/query-keys";

export interface PriceTierDto {
  id: string;
  listing_variant_id: string;
  currency_code: string;
  currency_minor_unit: number;
  min_qty: string;
  unit_price: string;
  created_at: string;
}

export interface PriceListCompanyDto {
  company_id: string;
  company_name: string;
  country_code: string;
  verification_status: string;
  created_at: string;
}

export interface PriceListItemDto {
  id: string;
  price_list_id: string;
  listing_variant_id: string;
  sku: string;
  product_name: string;
  variant_name: string;
  unit_code: string;
  currency_code: string;
  min_qty: string;
  unit_price: string;
  created_at: string;
}

export interface PriceListDto {
  id: string;
  seller_id: string;
  name: string;
  currency_code: string;
  currency_minor_unit: number;
  country_code: string | null;
  priority: number;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  companies_count: number;
  items_count: number;
  companies: PriceListCompanyDto[];
  items: PriceListItemDto[];
  created_at: string;
  updated_at: string;
}

export interface PaginatedPriceListsDto {
  data: PriceListDto[];
  meta: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface SellerPricingOptionsDto {
  currencies: Array<{
    code: string;
    name: string;
    symbol: string;
    minor_unit: number;
  }>;
  countries: Array<{
    code: string;
    name: string;
  }>;
  companies: Array<{
    id: string;
    name: string;
    country_code: string;
    verification_status: string;
  }>;
  listing_variants: Array<{
    id: string;
    sku: string;
    product_name: string;
    variant_name: string;
    currency_code: string;
    unit_code: string;
    unit_allows_fraction: boolean;
    wholesale_price: string | null;
    retail_price: string | null;
  }>;
}

export interface PriceListsParams {
  page?: number;
  limit?: number;
  search?: string;
  is_active?: boolean;
}

export function usePriceTiers(
  sellerId: string | undefined,
  variantId: string | undefined,
) {
  return useQuery({
    queryKey: queryKeys.sellers.priceTiers(sellerId ?? "", variantId ?? ""),
    queryFn: () =>
      apiRequest<PriceTierDto[]>(
        `/sellers/${sellerId}/listing-variants/${variantId}/price-tiers`,
      ),
    enabled: Boolean(sellerId && variantId),
  });
}

export function useReplacePriceTiers(
  sellerId: string | undefined,
  variantId: string | undefined,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tiers: Array<{ min_qty: string; unit_price: string }>) =>
      apiRequest<PriceTierDto[]>(
        `/sellers/${sellerId}/listing-variants/${variantId}/price-tiers`,
        {
          method: "PUT",
          body: { tiers },
        },
      ),
    onSuccess: () => {
      if (!sellerId || !variantId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.priceTiers(sellerId, variantId),
      });
    },
  });
}

export function useSellerPricingOptions(sellerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sellers.pricingOptions(sellerId ?? ""),
    queryFn: () =>
      apiRequest<SellerPricingOptionsDto>(
        `/sellers/${sellerId}/price-lists/options`,
      ),
    enabled: Boolean(sellerId),
  });
}

export function useSellerPriceLists(
  sellerId: string | undefined,
  params: PriceListsParams,
) {
  const queryParams: Record<string, string | number | boolean | undefined> = {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
    search: params.search?.trim() || undefined,
    is_active: params.is_active,
  };

  return useQuery({
    queryKey: queryKeys.sellers.priceLists(sellerId ?? "", queryParams),
    queryFn: () =>
      apiRequest<PaginatedPriceListsDto>(`/sellers/${sellerId}/price-lists`, {
        query: queryParams,
      }),
    enabled: Boolean(sellerId),
  });
}

export function useSellerPriceList(
  sellerId: string | undefined,
  listId: string | undefined,
) {
  return useQuery({
    queryKey: queryKeys.sellers.priceListDetail(sellerId ?? "", listId ?? ""),
    queryFn: () =>
      apiRequest<PriceListDto>(`/sellers/${sellerId}/price-lists/${listId}`),
    enabled: Boolean(sellerId && listId),
  });
}

export function useCreatePriceList(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      name: string;
      currency_code: string;
      country_code?: string | null;
      priority: number;
      starts_at?: string | null;
      ends_at?: string | null;
      is_active: boolean;
    }) =>
      apiRequest<PriceListDto>(`/sellers/${sellerId}/price-lists`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.priceLists(sellerId),
      });
    },
  });
}

export function useUpdatePriceList(
  sellerId: string | undefined,
  listId: string | undefined,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      name?: string;
      country_code?: string | null;
      priority?: number;
      starts_at?: string | null;
      ends_at?: string | null;
      is_active?: boolean;
    }) =>
      apiRequest<PriceListDto>(`/sellers/${sellerId}/price-lists/${listId}`, {
        method: "PATCH",
        body: input,
      }),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.priceLists(sellerId),
      });
      if (listId) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.sellers.priceListDetail(sellerId, listId),
        });
      }
    },
  });
}

export function useDeletePriceList(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (listId: string) =>
      apiRequest<{ deleted: true; id: string }>(
        `/sellers/${sellerId}/price-lists/${listId}`,
        { method: "DELETE" },
      ),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.priceLists(sellerId),
      });
    },
  });
}

export function useAssignPriceListCompany(
  sellerId: string | undefined,
  listId: string | undefined,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (companyId: string) =>
      apiRequest<PriceListCompanyDto>(
        `/sellers/${sellerId}/price-lists/${listId}/companies`,
        {
          method: "POST",
          body: { company_id: companyId },
        },
      ),
    onSuccess: () => {
      if (!sellerId || !listId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.priceListDetail(sellerId, listId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.priceLists(sellerId),
      });
    },
  });
}

export function useUnassignPriceListCompany(
  sellerId: string | undefined,
  listId: string | undefined,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (companyId: string) =>
      apiRequest<{ deleted: true; company_id: string }>(
        `/sellers/${sellerId}/price-lists/${listId}/companies/${companyId}`,
        { method: "DELETE" },
      ),
    onSuccess: () => {
      if (!sellerId || !listId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.priceListDetail(sellerId, listId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.priceLists(sellerId),
      });
    },
  });
}

export function useReplacePriceListItems(
  sellerId: string | undefined,
  listId: string | undefined,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (
      items: Array<{
        listing_variant_id: string;
        min_qty: string;
        unit_price: string;
      }>,
    ) =>
      apiRequest<PriceListItemDto[]>(
        `/sellers/${sellerId}/price-lists/${listId}/items`,
        {
          method: "PUT",
          body: { items },
        },
      ),
    onSuccess: () => {
      if (!sellerId || !listId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.priceListDetail(sellerId, listId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.priceLists(sellerId),
      });
    },
  });
}
