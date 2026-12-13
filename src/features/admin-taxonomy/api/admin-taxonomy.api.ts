import { apiRequest } from "@/lib/api/client";

export type AttributeInputType =
  | "select"
  | "multiselect"
  | "text"
  | "number"
  | "boolean";

export interface AdminCategory {
  id: string;
  parent_id: string | null;
  parent_name: string | null;
  name: string;
  slug: string;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  children_count: number;
  attributes_count: number;
  created_at: string;
  updated_at: string;
}

export interface AdminBrand {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminAttributeOption {
  id: string;
  attribute_id: string;
  value: string;
  sort_order: number;
  created_at: string;
}

export interface AdminAttribute {
  id: string;
  code: string;
  name: string;
  input_type: AttributeInputType;
  options: AdminAttributeOption[];
  categories_count: number;
  created_at: string;
  updated_at: string;
}

export interface AdminCategoryAttribute {
  category_id: string;
  attribute_id: string;
  attribute_code: string;
  attribute_name: string;
  input_type: AttributeInputType;
  is_required: boolean;
  is_variant_axis: boolean;
  is_filterable: boolean;
  sort_order: number;
}

export const adminTaxonomyApi = {
  listCategories: () => apiRequest<AdminCategory[]>("/admin/categories"),
  createCategory: (payload: {
    parent_id?: string | null;
    name: string;
    slug: string;
    sort_order?: number;
    is_active?: boolean;
  }) =>
    apiRequest<AdminCategory>("/admin/categories", {
      method: "POST",
      body: payload,
    }),
  updateCategory: (
    id: string,
    payload: {
      parent_id?: string | null;
      name?: string;
      slug?: string;
      sort_order?: number;
      is_active?: boolean;
    },
  ) =>
    apiRequest<AdminCategory>(`/admin/categories/${id}`, {
      method: "PATCH",
      body: payload,
    }),
  deleteCategory: (id: string) =>
    apiRequest<{ message: string }>(`/admin/categories/${id}`, {
      method: "DELETE",
    }),
  uploadCategoryImage: (id: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest<AdminCategory>(`/admin/categories/${id}/image`, {
      method: "POST",
      body: formData,
    });
  },
  deleteCategoryImage: (id: string) =>
    apiRequest<AdminCategory>(`/admin/categories/${id}/image`, {
      method: "DELETE",
    }),
  reorderCategories: (payload: {
    parent_id: string | null;
    ordered_ids: string[];
  }) =>
    apiRequest<AdminCategory[]>("/admin/categories/reorder", {
      method: "PATCH",
      body: payload,
    }),

  getCategoryAttributes: (categoryId: string) =>
    apiRequest<AdminCategoryAttribute[]>(
      `/admin/categories/${categoryId}/attributes`,
    ),
  putCategoryAttributes: (
    categoryId: string,
    items: Array<{
      attribute_id: string;
      is_required: boolean;
      is_variant_axis: boolean;
      is_filterable: boolean;
      sort_order: number;
    }>,
  ) =>
    apiRequest<AdminCategoryAttribute[]>(
      `/admin/categories/${categoryId}/attributes`,
      { method: "PUT", body: { items } },
    ),

  listBrands: (params?: { page?: number; page_size?: number; search?: string }) =>
    apiRequest<{ items: AdminBrand[]; total: number; page: number; page_size: number }>(
      "/admin/brands",
      {
        method: "GET",
        query: params as Record<string, string | number | boolean | undefined>,
      },
    ),
  createBrand: (payload: {
    name: string;
    slug: string;
    logo_url?: string | null;
    is_active?: boolean;
  }) =>
    apiRequest<AdminBrand>("/admin/brands", {
      method: "POST",
      body: payload,
    }),
  updateBrand: (
    id: string,
    payload: {
      name?: string;
      slug?: string;
      logo_url?: string | null;
      is_active?: boolean;
    },
  ) =>
    apiRequest<AdminBrand>(`/admin/brands/${id}`, {
      method: "PATCH",
      body: payload,
    }),
  deleteBrand: (id: string) =>
    apiRequest<{ message: string }>(`/admin/brands/${id}`, {
      method: "DELETE",
    }),
  uploadBrandLogo: (id: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest<AdminBrand>(`/admin/brands/${id}/logo`, {
      method: "POST",
      body: formData,
    });
  },
  deleteBrandLogo: (id: string) =>
    apiRequest<AdminBrand>(`/admin/brands/${id}/logo`, {
      method: "DELETE",
    }),

  listAttributes: (params?: { page?: number; page_size?: number; search?: string }) =>
    apiRequest<{ items: AdminAttribute[]; total: number; page: number; page_size: number }>(
      "/admin/attributes",
      {
        method: "GET",
        query: params as Record<string, string | number | boolean | undefined>,
      },
    ),
  listAttributeOptions: (
    attributeId: string,
    params?: { page?: number; page_size?: number; search?: string },
  ) =>
    apiRequest<{ items: AdminAttributeOption[]; total: number; page: number; page_size: number }>(
      `/admin/attributes/${attributeId}/options`,
      {
        method: "GET",
        query: params as Record<string, string | number | boolean | undefined>,
      },
    ),
  createAttribute: (payload: {
    code: string;
    name: string;
    input_type: AttributeInputType;
  }) =>
    apiRequest<AdminAttribute>("/admin/attributes", {
      method: "POST",
      body: payload,
    }),
  updateAttribute: (
    id: string,
    payload: { name?: string; input_type?: AttributeInputType },
  ) =>
    apiRequest<AdminAttribute>(`/admin/attributes/${id}`, {
      method: "PATCH",
      body: payload,
    }),
  deleteAttribute: (id: string) =>
    apiRequest<{ message: string }>(`/admin/attributes/${id}`, {
      method: "DELETE",
    }),

  createAttributeOption: (
    attributeId: string,
    payload: { value: string; sort_order?: number },
  ) =>
    apiRequest<AdminAttributeOption>(
      `/admin/attributes/${attributeId}/options`,
      { method: "POST", body: payload },
    ),
  updateAttributeOption: (
    attributeId: string,
    optionId: string,
    payload: { value?: string; sort_order?: number },
  ) =>
    apiRequest<AdminAttributeOption>(
      `/admin/attributes/${attributeId}/options/${optionId}`,
      { method: "PATCH", body: payload },
    ),
  deleteAttributeOption: (attributeId: string, optionId: string) =>
    apiRequest<{ message: string }>(
      `/admin/attributes/${attributeId}/options/${optionId}`,
      { method: "DELETE" },
    ),
};
