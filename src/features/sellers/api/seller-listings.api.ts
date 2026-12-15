import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/query-keys";

export interface ListingVariantDto {
  id: string;
  listing_id: string;
  seller_id: string;
  product_id: string;
  product_variant_id: string;
  product_variant_name: string;
  product_variant_barcode: string | null;
  sku: string;
  unit_code: string;
  unit_allows_fraction: boolean;
  currency_code: string;
  currency_minor_unit: number;
  retail_price: string | null;
  wholesale_price: string | null;
  compare_at_price: string | null;
  min_order_qty: string;
  max_order_qty: string | null;
  order_increment: string;
  tax_inclusive: boolean;
  track_inventory: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SellerListingProductVariantOptionDto {
  id: string;
  name: string;
  barcode: string | null;
  weight_grams: number | null;
  is_active: boolean;
}

export interface SellerListingProductSummaryDto {
  id: string;
  name: string;
  slug: string;
  status: string;
  category_name: string | null;
  brand_name: string | null;
  thumbnail_url: string | null;
  variants_count: number;
}

export interface SellerListingDto {
  id: string;
  seller_id: string;
  product_id: string;
  sells_b2c: boolean;
  sells_b2b: boolean;
  visibility: "public" | "b2b_only" | "private";
  status: "pending" | "approved" | "rejected";
  origin_country: string | null;
  warranty_months: number | null;
  dispatch_days: number;
  seller_note: string | null;
  review_note: string | null;
  reviewed_at: string | null;
  variants_count: number;
  product: SellerListingProductSummaryDto;
  variants: ListingVariantDto[];
  available_product_variants: SellerListingProductVariantOptionDto[];
  created_at: string;
  updated_at: string;
}

export interface PaginatedSellerListingsDto {
  data: SellerListingDto[];
  meta: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface SellerListingCatalogOptionsDto {
  products: Array<{
    id: string;
    name: string;
    slug: string;
    category_name: string | null;
    brand_name: string | null;
    thumbnail_url: string | null;
    already_listed: boolean;
    variants: SellerListingProductVariantOptionDto[];
  }>;
  currencies: Array<{
    code: string;
    name: string;
    symbol: string;
    minor_unit: number;
  }>;
  units: Array<{
    code: string;
    name: string;
    allows_fraction: boolean;
  }>;
  countries: Array<{
    code: string;
    name: string;
  }>;
}

export interface SellerListingsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: "pending" | "approved" | "rejected" | "";
}

export interface CreateSellerListingInput {
  product_id: string;
  sells_b2c: boolean;
  sells_b2b: boolean;
  visibility: "public" | "b2b_only" | "private";
  origin_country?: string | null;
  warranty_months?: number | null;
  dispatch_days: number;
  seller_note?: string | null;
}

export interface UpdateSellerListingInput {
  sells_b2c?: boolean;
  sells_b2b?: boolean;
  visibility?: "public" | "b2b_only" | "private";
  origin_country?: string | null;
  warranty_months?: number | null;
  dispatch_days?: number;
  seller_note?: string | null;
}

export interface CreateListingVariantInput {
  product_variant_id: string;
  sku: string;
  unit_code: string;
  currency_code: string;
  retail_price?: string | null;
  wholesale_price?: string | null;
  compare_at_price?: string | null;
  min_order_qty: string;
  max_order_qty?: string | null;
  order_increment: string;
  tax_inclusive: boolean;
  track_inventory: boolean;
  is_active: boolean;
}

export interface UpdateListingVariantInput {
  sku?: string;
  unit_code?: string;
  currency_code?: string;
  retail_price?: string | null;
  wholesale_price?: string | null;
  compare_at_price?: string | null;
  min_order_qty?: string;
  max_order_qty?: string | null;
  order_increment?: string;
  tax_inclusive?: boolean;
  track_inventory?: boolean;
  is_active?: boolean;
}

export function useSellerListingCatalogOptions(sellerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sellers.listingCatalogOptions(sellerId ?? ""),
    queryFn: () =>
      apiRequest<SellerListingCatalogOptionsDto>(
        `/sellers/${sellerId}/listings/catalog-options`,
      ),
    enabled: Boolean(sellerId),
  });
}

export function useSellerListings(
  sellerId: string | undefined,
  params: SellerListingsParams,
) {
  const queryParams: Record<string, string | number | undefined> = {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
    search: params.search?.trim() || undefined,
    status: params.status || undefined,
  };

  return useQuery({
    queryKey: queryKeys.sellers.listings(sellerId ?? "", queryParams),
    queryFn: () =>
      apiRequest<PaginatedSellerListingsDto>(`/sellers/${sellerId}/listings`, {
        query: queryParams,
      }),
    enabled: Boolean(sellerId),
  });
}

export function useSellerListing(
  sellerId: string | undefined,
  listingId: string | undefined,
) {
  return useQuery({
    queryKey: queryKeys.sellers.listingDetail(sellerId ?? "", listingId ?? ""),
    queryFn: () =>
      apiRequest<SellerListingDto>(
        `/sellers/${sellerId}/listings/${listingId}`,
      ),
    enabled: Boolean(sellerId && listingId),
  });
}

export function useCreateSellerListing(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSellerListingInput) =>
      apiRequest<SellerListingDto>(`/sellers/${sellerId}/listings`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.listings(sellerId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.listingCatalogOptions(sellerId),
      });
    },
  });
}

export function useUpdateSellerListing(
  sellerId: string | undefined,
  listingId: string | undefined,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateSellerListingInput) =>
      apiRequest<SellerListingDto>(
        `/sellers/${sellerId}/listings/${listingId}`,
        {
          method: "PATCH",
          body: input,
        },
      ),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.listings(sellerId),
      });
      if (listingId) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.sellers.listingDetail(sellerId, listingId),
        });
      }
    },
  });
}

export function useCreateListingVariant(
  sellerId: string | undefined,
  listingId: string | undefined,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateListingVariantInput) =>
      apiRequest<ListingVariantDto>(
        `/sellers/${sellerId}/listings/${listingId}/variants`,
        {
          method: "POST",
          body: input,
        },
      ),
    onSuccess: () => {
      if (!sellerId || !listingId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.listingDetail(sellerId, listingId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.listings(sellerId),
      });
    },
  });
}

export function useUpdateListingVariant(
  sellerId: string | undefined,
  listingId: string | undefined,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      variantId,
      input,
    }: {
      variantId: string;
      input: UpdateListingVariantInput;
    }) =>
      apiRequest<ListingVariantDto>(
        `/sellers/${sellerId}/listings/${listingId}/variants/${variantId}`,
        {
          method: "PATCH",
          body: input,
        },
      ),
    onSuccess: () => {
      if (!sellerId || !listingId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.listingDetail(sellerId, listingId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.listings(sellerId),
      });
    },
  });
}

export function useDeleteListingVariant(
  sellerId: string | undefined,
  listingId: string | undefined,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variantId: string) =>
      apiRequest<{ deleted: true; id: string }>(
        `/sellers/${sellerId}/listings/${listingId}/variants/${variantId}`,
        { method: "DELETE" },
      ),
    onSuccess: () => {
      if (!sellerId || !listingId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.listingDetail(sellerId, listingId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.listings(sellerId),
      });
    },
  });
}
