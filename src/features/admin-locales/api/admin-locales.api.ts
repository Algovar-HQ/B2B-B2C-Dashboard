import { apiRequest } from "@/lib/api/client";

export interface AdminLocale {
  code: string;
  name: string;
  is_active: boolean;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export const adminLocalesApi = {
  listLocales(): Promise<AdminLocale[]> {
    return apiRequest<AdminLocale[]>("/admin/locales", {
      method: "GET",
    });
  },

  createLocale(payload: {
    code: string;
    name: string;
    is_active?: boolean;
    is_default?: boolean;
  }): Promise<AdminLocale> {
    return apiRequest<AdminLocale>("/admin/locales", {
      method: "POST",
      body: payload,
    });
  },

  updateLocale(
    code: string,
    payload: {
      code?: string;
      name?: string;
      is_active?: boolean;
      is_default?: boolean;
    },
  ): Promise<AdminLocale> {
    return apiRequest<AdminLocale>(`/admin/locales/${encodeURIComponent(code)}`, {
      method: "PATCH",
      body: payload,
    });
  },

  deleteLocale(code: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      `/admin/locales/${encodeURIComponent(code)}`,
      {
        method: "DELETE",
      },
    );
  },
};
