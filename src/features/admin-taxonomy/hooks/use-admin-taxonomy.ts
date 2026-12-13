"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminTaxonomyApi } from "@/features/admin-taxonomy/api/admin-taxonomy.api";
import { queryKeys } from "@/lib/api/query-keys";

export function useAdminCategories() {
  return useQuery({
    queryKey: queryKeys.admin.categories(),
    queryFn: () => adminTaxonomyApi.listCategories(),
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminTaxonomyApi.createCategory,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.categories() }),
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminTaxonomyApi.updateCategory>[1];
    }) => adminTaxonomyApi.updateCategory(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.categories() }),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminTaxonomyApi.deleteCategory(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.categories() }),
  });
}

export function useUploadCategoryImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      adminTaxonomyApi.uploadCategoryImage(id, file),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.categories() }),
  });
}

export function useDeleteCategoryImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminTaxonomyApi.deleteCategoryImage(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.categories() }),
  });
}

export function useReorderCategories() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      parent_id: string | null;
      ordered_ids: string[];
    }) => adminTaxonomyApi.reorderCategories(payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.categories() }),
  });
}

export function useCategoryAttributes(categoryId: string | null) {
  return useQuery({
    queryKey: queryKeys.admin.categoryAttributes(categoryId ?? "none"),
    queryFn: () => adminTaxonomyApi.getCategoryAttributes(categoryId!),
    enabled: Boolean(categoryId),
  });
}

export function usePutCategoryAttributes() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      categoryId,
      items,
    }: {
      categoryId: string;
      items: Parameters<typeof adminTaxonomyApi.putCategoryAttributes>[1];
    }) => adminTaxonomyApi.putCategoryAttributes(categoryId, items),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({
        queryKey: queryKeys.admin.categoryAttributes(vars.categoryId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.admin.categories() });
      qc.invalidateQueries({ queryKey: queryKeys.admin.attributes() });
    },
  });
}

export function useAdminBrands(params?: {
  page?: number;
  page_size?: number;
  search?: string;
}) {
  return useQuery({
    queryKey: queryKeys.admin.brands(params as Record<string, unknown>),
    queryFn: () => adminTaxonomyApi.listBrands(params),
  });
}

export function useCreateBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminTaxonomyApi.createBrand,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.brands() }),
  });
}

export function useUpdateBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminTaxonomyApi.updateBrand>[1];
    }) => adminTaxonomyApi.updateBrand(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.brands() }),
  });
}

export function useDeleteBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminTaxonomyApi.deleteBrand(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.brands() }),
  });
}

export function useUploadBrandLogo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      adminTaxonomyApi.uploadBrandLogo(id, file),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.brands() }),
  });
}

export function useDeleteBrandLogo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminTaxonomyApi.deleteBrandLogo(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.brands() }),
  });
}

export function useAdminAttributes(params?: {
  page?: number;
  page_size?: number;
  search?: string;
}) {
  return useQuery({
    queryKey: queryKeys.admin.attributes(params as Record<string, unknown>),
    queryFn: () => adminTaxonomyApi.listAttributes(params),
  });
}

export function useAdminAttributeOptions(
  attributeId: string | null,
  params?: { page?: number; page_size?: number; search?: string },
) {
  return useQuery({
    queryKey: queryKeys.admin.attributeOptions(
      attributeId ?? "",
      params as Record<string, unknown>,
    ),
    queryFn: () => adminTaxonomyApi.listAttributeOptions(attributeId!, params),
    enabled: Boolean(attributeId),
  });
}

export function useCreateAttribute() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminTaxonomyApi.createAttribute,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.attributes() }),
  });
}

export function useUpdateAttribute() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminTaxonomyApi.updateAttribute>[1];
    }) => adminTaxonomyApi.updateAttribute(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.attributes() }),
  });
}

export function useDeleteAttribute() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminTaxonomyApi.deleteAttribute(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.attributes() }),
  });
}

export function useCreateAttributeOption() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      attributeId,
      payload,
    }: {
      attributeId: string;
      payload: Parameters<typeof adminTaxonomyApi.createAttributeOption>[1];
    }) => adminTaxonomyApi.createAttributeOption(attributeId, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.attributes() }),
  });
}

export function useUpdateAttributeOption() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      attributeId,
      optionId,
      payload,
    }: {
      attributeId: string;
      optionId: string;
      payload: Parameters<typeof adminTaxonomyApi.updateAttributeOption>[2];
    }) => adminTaxonomyApi.updateAttributeOption(attributeId, optionId, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.attributes() }),
  });
}

export function useDeleteAttributeOption() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      attributeId,
      optionId,
    }: {
      attributeId: string;
      optionId: string;
    }) => adminTaxonomyApi.deleteAttributeOption(attributeId, optionId),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.admin.attributes() }),
  });
}
