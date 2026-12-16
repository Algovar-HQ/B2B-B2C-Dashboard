import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/query-keys";

export type PromotionType = "percent" | "fixed" | "free_shipping";
export type PromotionChannel = "all" | "b2c" | "b2b";

export interface PromotionTargetDto {
  id: string;
  target_type: "listing" | "product" | "category";
  listing_id: string | null;
  listing_name: string | null;
  product_id: string | null;
  product_name: string | null;
  category_id: string | null;
  category_name: string | null;
  created_at: string;
}

export interface SellerPromotionDto {
  id: string;
  seller_id: string;
  name: string;
  code: string | null;
  type: PromotionType;
  value: string;
  channel: PromotionChannel;
  currency_code: string | null;
  country_code: string | null;
  min_order_amount: string;
  max_discount_amount: string | null;
  usage_limit: number | null;
  usage_limit_per_user: number | null;
  is_stackable: boolean;
  starts_at: string;
  ends_at: string | null;
  is_active: boolean;
  targets_count: number;
  targets: PromotionTargetDto[];
  created_at: string;
  updated_at: string;
}

export interface PaginatedSellerPromotionsDto {
  data: SellerPromotionDto[];
  meta: { page: number; limit: number; total: number; total_pages: number };
}

export interface SellerPromotionOptionsDto {
  currencies: Array<{
    code: string;
    name: string;
    symbol: string;
    minor_unit: number;
  }>;
  countries: Array<{ code: string; name: string }>;
  listings: Array<{
    id: string;
    product_id: string;
    product_name: string;
    status: string;
  }>;
  products: Array<{ id: string; name: string; status: string }>;
  categories: Array<{ id: string; name: string }>;
}

export interface SellerPromotionMutationInput {
  name: string;
  code?: string | null;
  type: PromotionType;
  value: string;
  channel: PromotionChannel;
  currency_code?: string | null;
  country_code?: string | null;
  min_order_amount: string;
  max_discount_amount?: string | null;
  usage_limit?: number | null;
  usage_limit_per_user?: number | null;
  is_stackable: boolean;
  starts_at?: string;
  ends_at?: string | null;
  is_active: boolean;
}

export function useSellerPromotionOptions(sellerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sellers.promotionOptions(sellerId ?? ""),
    queryFn: () =>
      apiRequest<SellerPromotionOptionsDto>(
        `/sellers/${sellerId}/promotions/options`,
      ),
    enabled: Boolean(sellerId),
  });
}

export function useSellerPromotions(
  sellerId: string | undefined,
  params: {
    page?: number;
    limit?: number;
    search?: string;
    type?: PromotionType | "all";
    channel?: PromotionChannel | "any";
    is_active?: "all" | "true" | "false";
  },
) {
  const queryParams = {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
    search: params.search?.trim() || undefined,
    type: params.type && params.type !== "all" ? params.type : undefined,
    channel:
      params.channel && params.channel !== "any" ? params.channel : undefined,
    is_active:
      params.is_active === "true"
        ? true
        : params.is_active === "false"
          ? false
          : undefined,
  };

  return useQuery({
    queryKey: queryKeys.sellers.promotions(sellerId ?? "", queryParams),
    queryFn: () =>
      apiRequest<PaginatedSellerPromotionsDto>(
        `/sellers/${sellerId}/promotions`,
        { query: queryParams },
      ),
    enabled: Boolean(sellerId),
  });
}

export function useCreateSellerPromotion(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SellerPromotionMutationInput) =>
      apiRequest<SellerPromotionDto>(`/sellers/${sellerId}/promotions`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.promotions(sellerId),
      });
    },
  });
}

export function useUpdateSellerPromotion(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      promoId,
      input,
    }: {
      promoId: string;
      input: Partial<SellerPromotionMutationInput>;
    }) =>
      apiRequest<SellerPromotionDto>(
        `/sellers/${sellerId}/promotions/${promoId}`,
        { method: "PATCH", body: input },
      ),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.promotions(sellerId),
      });
    },
  });
}

export function useDeleteSellerPromotion(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (promoId: string) =>
      apiRequest<{ deleted: true }>(
        `/sellers/${sellerId}/promotions/${promoId}`,
        { method: "DELETE" },
      ),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.promotions(sellerId),
      });
    },
  });
}

export function useReplacePromotionTargets(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      promoId,
      targets,
    }: {
      promoId: string;
      targets: Array<{
        listing_id?: string | null;
        product_id?: string | null;
        category_id?: string | null;
      }>;
    }) =>
      apiRequest<PromotionTargetDto[]>(
        `/sellers/${sellerId}/promotions/${promoId}/targets`,
        { method: "PUT", body: { targets } },
      ),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.promotions(sellerId),
      });
    },
  });
}
