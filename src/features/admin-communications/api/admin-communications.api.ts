import { apiRequest } from "@/lib/api/client";

export type NotificationChannel = "email" | "sms" | "push" | "in_app";

export interface AdminTranslation {
  id: string;
  entity_type: string;
  entity_id: string;
  locale: string;
  locale_name: string;
  field: string;
  value: string;
  created_at: string;
  updated_at: string;
}

export interface AdminNotificationTemplate {
  id: string;
  code: string;
  channel: NotificationChannel;
  locale: string;
  locale_name: string;
  subject: string | null;
  body: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface PreviewTemplateResponse {
  subject: string | null;
  body: string;
  missing_variables: string[];
  test_email_sent: boolean;
}

export const adminCommunicationsApi = {
  listTranslations: (params?: {
    entity_type?: string;
    entity_id?: string;
    locale?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }) =>
    apiRequest<PaginatedResponse<AdminTranslation>>("/admin/translations", {
      query: params,
    }),

  upsertTranslation: (payload: {
    entity_type: string;
    entity_id: string;
    locale: string;
    field: string;
    value: string;
  }) =>
    apiRequest<AdminTranslation>("/admin/translations", {
      method: "PUT",
      body: payload,
    }),

  deleteTranslation: (id: string) =>
    apiRequest<{ message: string }>(`/admin/translations/${id}`, {
      method: "DELETE",
    }),

  listNotificationTemplates: (params?: {
    channel?: string;
    locale?: string;
    is_active?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }) =>
    apiRequest<PaginatedResponse<AdminNotificationTemplate>>(
      "/admin/notification-templates",
      { query: params },
    ),

  createNotificationTemplate: (payload: {
    code: string;
    channel: NotificationChannel;
    locale: string;
    subject?: string | null;
    body: string;
    is_active?: boolean;
  }) =>
    apiRequest<AdminNotificationTemplate>("/admin/notification-templates", {
      method: "POST",
      body: payload,
    }),

  updateNotificationTemplate: (
    id: string,
    payload: {
      subject?: string | null;
      body?: string;
      is_active?: boolean;
    },
  ) =>
    apiRequest<AdminNotificationTemplate>(
      `/admin/notification-templates/${id}`,
      { method: "PATCH", body: payload },
    ),

  deleteNotificationTemplate: (id: string) =>
    apiRequest<{ message: string }>(`/admin/notification-templates/${id}`, {
      method: "DELETE",
    }),

  previewNotificationTemplate: (
    id: string,
    payload: {
      variables: Record<string, string>;
      test_email?: string | null;
    },
  ) =>
    apiRequest<PreviewTemplateResponse>(
      `/admin/notification-templates/${id}/preview`,
      { method: "POST", body: payload },
    ),
};
