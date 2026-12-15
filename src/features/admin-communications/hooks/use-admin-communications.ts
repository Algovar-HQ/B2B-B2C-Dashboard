"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminCommunicationsApi } from "@/features/admin-communications/api/admin-communications.api";
import { queryKeys } from "@/lib/api/query-keys";

export function useAdminTranslations(params?: {
  entity_type?: string;
  entity_id?: string;
  locale?: string;
  search?: string;
  page?: number;
  page_size?: number;
}) {
  return useQuery({
    queryKey: queryKeys.admin.translations(params as Record<string, unknown>),
    queryFn: () => adminCommunicationsApi.listTranslations(params),
  });
}

export function useUpsertTranslation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminCommunicationsApi.upsertTranslation,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.all }),
  });
}

export function useDeleteTranslation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminCommunicationsApi.deleteTranslation(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.all }),
  });
}

export function useAdminNotificationTemplates(params?: {
  channel?: string;
  locale?: string;
  is_active?: string;
  search?: string;
  page?: number;
  page_size?: number;
}) {
  return useQuery({
    queryKey: queryKeys.admin.notificationTemplates(
      params as Record<string, unknown>,
    ),
    queryFn: () => adminCommunicationsApi.listNotificationTemplates(params),
  });
}

export function useCreateNotificationTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminCommunicationsApi.createNotificationTemplate,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.all }),
  });
}

export function useUpdateNotificationTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<
        typeof adminCommunicationsApi.updateNotificationTemplate
      >[1];
    }) => adminCommunicationsApi.updateNotificationTemplate(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.all }),
  });
}

export function useDeleteNotificationTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      adminCommunicationsApi.deleteNotificationTemplate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.all }),
  });
}

export function usePreviewNotificationTemplate() {
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<
        typeof adminCommunicationsApi.previewNotificationTemplate
      >[1];
    }) => adminCommunicationsApi.previewNotificationTemplate(id, payload),
  });
}
