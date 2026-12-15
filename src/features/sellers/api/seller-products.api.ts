import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/query-keys";

export interface SellerProductVariantDto {
  id: string;
  product_id: string;
  name: string;
  barcode: string | null;
  weight_grams: number | null;
  sort_order: number;
  is_active: boolean;
  hs_code: string | null;
  country_of_origin_code: string | null;
  customs_value: string | null;
  customs_currency_code: string | null;
  created_at: string;
  updated_at: string;
}

export interface SellerProductAttributeValueDto {
  id: string;
  attribute_id: string;
  attribute_name: string;
  attribute_code: string;
  variant_id: string | null;
  option_id: string | null;
  option_label: string | null;
  value_text: string | null;
}

export interface SellerProductMediaDto {
  id: string;
  variant_id: string | null;
  media_type: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
  created_at: string;
}

export interface SellerProductDto {
  id: string;
  category_id: string;
  category_name: string;
  brand_id: string | null;
  brand_name: string | null;
  tax_category_id: string;
  tax_category_name: string;
  name: string;
  slug: string;
  description: string | null;
  status: "pending" | "approved" | "rejected";
  submitted_by_seller_id: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  variants: SellerProductVariantDto[];
  attribute_values: SellerProductAttributeValueDto[];
  media: SellerProductMediaDto[];
  documents_count: number;
  created_at: string;
  updated_at: string;
}

export interface PaginatedSellerProductsDto {
  items: SellerProductDto[];
  meta: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface SellerCatalogOptionsDto {
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    parent_id: string | null;
    attributes: Array<{
      attribute_id: string;
      code: string;
      name: string;
      data_type: string;
      is_required: boolean;
      is_variant_axis: boolean;
      options: Array<{ id: string; value: string; label: string }>;
    }>;
  }>;
  brands: Array<{ id: string; name: string; slug: string }>;
  tax_categories: Array<{ id: string; code: string; name: string }>;
  countries: Array<{ code: string; name: string }>;
  currencies: Array<{ code: string; name: string; symbol: string }>;
}

export interface SellerProductVariantInput {
  id?: string;
  name: string;
  barcode?: string | null;
  weight_grams?: number | null;
  sort_order?: number;
  is_active?: boolean;
  hs_code?: string | null;
  country_of_origin_code?: string | null;
  customs_value?: string | null;
  customs_currency_code?: string | null;
}

export interface SellerProductAttributeValueInput {
  attribute_id: string;
  variant_name?: string;
  option_id?: string | null;
  value_text?: string | null;
}

export interface SellerProductMediaInput {
  variant_name?: string;
  media_type?: "image" | "video";
  url: string;
  alt_text?: string | null;
  sort_order?: number;
}

export interface CreateSellerProductInput {
  category_id: string;
  brand_id?: string | null;
  tax_category_id: string;
  name: string;
  slug?: string;
  description?: string | null;
  variants: SellerProductVariantInput[];
  attribute_values?: SellerProductAttributeValueInput[];
  media?: SellerProductMediaInput[];
}

export interface UpdateSellerProductInput {
  category_id?: string;
  brand_id?: string | null;
  tax_category_id?: string;
  name?: string;
  description?: string | null;
  variants?: SellerProductVariantInput[];
  attribute_values?: SellerProductAttributeValueInput[];
  media?: SellerProductMediaInput[];
}

export interface ProductDocumentDto {
  id: string;
  document_type_code: string;
  product_id: string | null;
  status: string;
  file_name: string;
  mime_type: string;
  size_bytes: string;
  download_path: string;
  created_at: string;
}

export function useSellerProductCatalogOptionsQuery(sellerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sellers.productCatalogOptions(sellerId ?? ""),
    queryFn: () =>
      apiRequest<SellerCatalogOptionsDto>(
        `/sellers/${sellerId}/products/catalog-options`,
      ),
    enabled: Boolean(sellerId),
  });
}

export function useSellerProductsQuery(
  sellerId: string | undefined,
  params: { page: number; limit: number; search?: string; status?: string },
) {
  return useQuery({
    queryKey: queryKeys.sellers.products(sellerId ?? "", params),
    queryFn: () =>
      apiRequest<PaginatedSellerProductsDto>(`/sellers/${sellerId}/products`, {
        query: {
          page: params.page,
          limit: params.limit,
          ...(params.search ? { search: params.search } : {}),
          ...(params.status && params.status !== "all" ? { status: params.status } : {}),
        },
      }),
    enabled: Boolean(sellerId),
  });
}

export function useCreateSellerProductMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSellerProductInput) =>
      apiRequest<SellerProductDto>(`/sellers/${sellerId}/products`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.products(sellerId) });
      }
    },
  });
}

export function useUpdateSellerProductMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      productId,
      input,
    }: {
      productId: string;
      input: UpdateSellerProductInput;
    }) =>
      apiRequest<SellerProductDto>(`/sellers/${sellerId}/products/${productId}`, {
        method: "PATCH",
        body: input,
      }),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.products(sellerId) });
      }
    },
  });
}

export function useSellerProductDetailQuery(
  sellerId: string | undefined,
  productId: string | undefined,
) {
  return useQuery({
    queryKey: queryKeys.sellers.productDetail(sellerId ?? "", productId ?? ""),
    queryFn: () =>
      apiRequest<SellerProductDto>(`/sellers/${sellerId}/products/${productId}`),
    enabled: Boolean(sellerId && productId),
  });
}

export function useDeleteSellerProductMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (productId: string) =>
      apiRequest<{ message: string }>(`/sellers/${sellerId}/products/${productId}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.products(sellerId) });
      }
    },
  });
}

export function useUploadSellerProductMediaMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      productId,
      file,
      altText,
      variantId,
      isThumbnail,
    }: {
      productId: string;
      file: File;
      altText?: string;
      variantId?: string;
      isThumbnail?: boolean;
    }) => {
      const formData = new FormData();
      formData.append("file", file);
      if (altText) {
        formData.append("alt_text", altText);
      }
      if (variantId) {
        formData.append("variant_id", variantId);
      }
      if (isThumbnail) {
        formData.append("is_thumbnail", "true");
      }
      return apiRequest<SellerProductMediaDto>(
        `/sellers/${sellerId}/products/${productId}/media/upload`,
        { method: "POST", body: formData },
      );
    },
    onSuccess: (_data, vars) => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.products(sellerId) });
        qc.invalidateQueries({
          queryKey: queryKeys.sellers.productDetail(sellerId, vars.productId),
        });
      }
    },
  });
}

export function useUpdateSellerProductMediaMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      productId,
      mediaId,
      input,
    }: {
      productId: string;
      mediaId: string;
      input: {
        variant_id?: string | null;
        alt_text?: string | null;
        sort_order?: number;
        is_thumbnail?: boolean;
      };
    }) =>
      apiRequest<SellerProductMediaDto>(
        `/sellers/${sellerId}/products/${productId}/media/${mediaId}`,
        { method: "PATCH", body: input },
      ),
    onSuccess: (_data, vars) => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.products(sellerId) });
        qc.invalidateQueries({
          queryKey: queryKeys.sellers.productDetail(sellerId, vars.productId),
        });
      }
    },
  });
}

export function useReorderSellerProductMediaMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      productId,
      mediaIds,
    }: {
      productId: string;
      mediaIds: string[];
    }) =>
      apiRequest<SellerProductMediaDto[]>(
        `/sellers/${sellerId}/products/${productId}/media/reorder`,
        { method: "PATCH", body: { media_ids: mediaIds } },
      ),
    onSuccess: (_data, vars) => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.products(sellerId) });
        qc.invalidateQueries({
          queryKey: queryKeys.sellers.productDetail(sellerId, vars.productId),
        });
      }
    },
  });
}

export function useDeleteSellerProductMediaMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      productId,
      mediaId,
    }: {
      productId: string;
      mediaId: string;
    }) =>
      apiRequest<{ message: string }>(
        `/sellers/${sellerId}/products/${productId}/media/${mediaId}`,
        { method: "DELETE" },
      ),
    onSuccess: (_data, vars) => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.products(sellerId) });
        qc.invalidateQueries({
          queryKey: queryKeys.sellers.productDetail(sellerId, vars.productId),
        });
      }
    },
  });
}

export function getProductMediaFullUrl(url: string): string {
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";
  const origin = apiBase.replace(/\/api\/v\d+\/?$/, "");
  return `${origin}${url}`;
}

export function useProductDocumentTypesQuery() {
  return useQuery({
    queryKey: [...queryKeys.documents.types(), "product"],
    queryFn: () =>
      apiRequest<Array<{ code: string; name: string; applies_to: string }>>(
        "/documents/types",
        { query: { applies_to: "product" } },
      ),
  });
}

export function useProductDocumentsQuery(productId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.documents.list({ product_id: productId }),
    queryFn: () =>
      apiRequest<{ items: ProductDocumentDto[] }>("/documents", {
        query: { product_id: productId, page: 1, limit: 50 },
      }),
    enabled: Boolean(productId),
  });
}

export function useUploadProductDocumentMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      productId,
      documentTypeCode,
      file,
    }: {
      productId: string;
      documentTypeCode: string;
      file: File;
    }) => {
      const formData = new FormData();
      formData.append("product_id", productId);
      formData.append("document_type_code", documentTypeCode);
      formData.append("file", file);
      return apiRequest<ProductDocumentDto>("/documents", {
        method: "POST",
        body: formData,
      });
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({
        queryKey: queryKeys.documents.list({ product_id: vars.productId }),
      });
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.products(sellerId) });
      }
    },
  });
}
