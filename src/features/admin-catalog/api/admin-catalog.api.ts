import { apiRequest } from "@/lib/api/client";

export type ProductStatus = "pending" | "approved" | "rejected";
export type ListingStatus = "pending" | "approved" | "rejected" | "suspended";
export type QuestionStatus = "pending" | "published" | "hidden";
export type ReviewStatus = "pending" | "approved" | "rejected" | "hidden";

export interface AdminProductVariant {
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

export interface AdminProductAttributeValue {
  id: string;
  product_id: string;
  variant_id: string | null;
  attribute_id: string;
  attribute_code: string;
  attribute_name: string;
  option_id: string | null;
  option_value: string | null;
  value_text: string | null;
}

export interface AdminProductMedia {
  id: string;
  product_id: string;
  variant_id: string | null;
  media_type: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
  created_at: string;
}

export interface AdminProductSummary {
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
  status: ProductStatus;
  submitted_by_seller_id: string | null;
  submitted_by_seller_name: string | null;
  reviewed_by_user_id: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  variants_count: number;
  listings_count: number;
  primary_image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminProductDetail extends AdminProductSummary {
  variants: AdminProductVariant[];
  attribute_values: AdminProductAttributeValue[];
  media: AdminProductMedia[];
}

export interface AdminListing {
  id: string;
  seller_id: string;
  seller_name: string;
  product_id: string;
  product_name: string;
  product_slug: string;
  sells_b2c: boolean;
  sells_b2b: boolean;
  visibility: string;
  status: ListingStatus;
  seller_note: string | null;
  origin_country: string | null;
  warranty_months: number | null;
  dispatch_days: number;
  reviewed_by_user_id: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminQuestion {
  id: string;
  listing_id: string;
  product_id: string;
  product_name: string;
  seller_name: string;
  user_id: string;
  user_name: string | null;
  question: string;
  answer: string | null;
  answered_by_user_id: string | null;
  answered_at: string | null;
  status: QuestionStatus;
  created_at: string;
  updated_at: string;
}

export interface AdminReview {
  id: string;
  order_item_id: string;
  user_id: string;
  user_name: string | null;
  product_id: string;
  product_name: string;
  seller_id: string;
  seller_name: string;
  rating: number;
  seller_rating: number | null;
  title: string | null;
  body: string | null;
  status: ReviewStatus;
  seller_reply: string | null;
  seller_replied_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CatalogPage<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export const adminCatalogApi = {
  listProducts(params?: {
    page?: number;
    page_size?: number;
    search?: string;
    status?: ProductStatus;
    category_id?: string;
    brand_id?: string;
  }) {
    return apiRequest<CatalogPage<AdminProductSummary>>("/admin/products", {
      method: "GET",
      query: params as Record<string, string | number | boolean | undefined>,
    });
  },
  getProduct(id: string) {
    return apiRequest<AdminProductDetail>(`/admin/products/${id}`);
  },
  createProduct(payload: {
    category_id: string;
    brand_id?: string | null;
    tax_category_id: string;
    name: string;
    slug: string;
    description?: string | null;
    status?: ProductStatus;
  }) {
    return apiRequest<AdminProductDetail>("/admin/products", {
      method: "POST",
      body: payload,
    });
  },
  updateProduct(
    id: string,
    payload: {
      category_id?: string;
      brand_id?: string | null;
      tax_category_id?: string;
      name?: string;
      slug?: string;
      description?: string | null;
    },
  ) {
    return apiRequest<AdminProductDetail>(`/admin/products/${id}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteProduct(id: string) {
    return apiRequest<{ message: string }>(`/admin/products/${id}`, {
      method: "DELETE",
    });
  },
  reviewProduct(
    id: string,
    payload: { decision: "approved" | "rejected"; review_note?: string | null },
  ) {
    return apiRequest<AdminProductDetail>(`/admin/products/${id}/review`, {
      method: "PATCH",
      body: payload,
    });
  },

  createVariant(
    productId: string,
    payload: {
      name: string;
      barcode?: string | null;
      weight_grams?: number | null;
      sort_order?: number;
      is_active?: boolean;
      hs_code?: string | null;
      country_of_origin_code?: string | null;
      customs_value?: number | null;
      customs_currency_code?: string | null;
    },
  ) {
    return apiRequest<AdminProductVariant>(
      `/admin/products/${productId}/variants`,
      { method: "POST", body: payload },
    );
  },
  updateVariant(
    productId: string,
    variantId: string,
    payload: {
      name?: string;
      barcode?: string | null;
      weight_grams?: number | null;
      sort_order?: number;
      is_active?: boolean;
      hs_code?: string | null;
      country_of_origin_code?: string | null;
      customs_value?: number | null;
      customs_currency_code?: string | null;
    },
  ) {
    return apiRequest<AdminProductVariant>(
      `/admin/products/${productId}/variants/${variantId}`,
      { method: "PATCH", body: payload },
    );
  },
  deleteVariant(productId: string, variantId: string) {
    return apiRequest<{ message: string }>(
      `/admin/products/${productId}/variants/${variantId}`,
      { method: "DELETE" },
    );
  },

  uploadProductMedia(productId: string, file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest<AdminProductMedia>(
      `/admin/products/${productId}/media/upload`,
      { method: "POST", body: formData },
    );
  },
  deleteProductMedia(productId: string, mediaId: string) {
    return apiRequest<{ message: string }>(
      `/admin/products/${productId}/media/${mediaId}`,
      { method: "DELETE" },
    );
  },

  listListings(params?: {
    page?: number;
    page_size?: number;
    search?: string;
    status?: ListingStatus;
  }) {
    return apiRequest<CatalogPage<AdminListing>>("/admin/listings", {
      method: "GET",
      query: params as Record<string, string | number | boolean | undefined>,
    });
  },
  reviewListing(
    id: string,
    payload: {
      decision: "approved" | "rejected" | "suspended";
      review_note?: string | null;
    },
  ) {
    return apiRequest<AdminListing>(`/admin/listings/${id}/review`, {
      method: "PATCH",
      body: payload,
    });
  },

  listQuestions(params?: {
    page?: number;
    page_size?: number;
    search?: string;
    status?: QuestionStatus;
  }) {
    return apiRequest<CatalogPage<AdminQuestion>>("/admin/questions", {
      method: "GET",
      query: params as Record<string, string | number | boolean | undefined>,
    });
  },
  moderateQuestion(
    id: string,
    payload: { status?: QuestionStatus; answer?: string | null },
  ) {
    return apiRequest<AdminQuestion>(`/admin/questions/${id}`, {
      method: "PATCH",
      body: payload,
    });
  },

  listReviews(params?: {
    page?: number;
    page_size?: number;
    search?: string;
    status?: ReviewStatus;
    rating?: number;
  }) {
    return apiRequest<CatalogPage<AdminReview>>("/admin/reviews", {
      method: "GET",
      query: params as Record<string, string | number | boolean | undefined>,
    });
  },
  moderateReview(id: string, payload: { status: ReviewStatus }) {
    return apiRequest<AdminReview>(`/admin/reviews/${id}`, {
      method: "PATCH",
      body: payload,
    });
  },
};
