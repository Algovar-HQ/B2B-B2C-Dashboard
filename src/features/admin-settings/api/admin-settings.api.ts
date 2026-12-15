import { apiRequest } from "@/lib/api/client";

export type PlatformSettingKey =
  | "site.general"
  | "site.localization"
  | "commerce.checkout"
  | "finance.settlement"
  | "security.policy"
  | "system.maintenance";

export interface PlatformSettingItem<
  T = Record<string, unknown>,
> {
  key: PlatformSettingKey;
  value: T;
  description: string | null;
  updated_by_user_id: string | null;
  updated_at: string;
}

export const adminSettingsApi = {
  listSettings(): Promise<PlatformSettingItem[]> {
    return apiRequest<PlatformSettingItem[]>("/admin/settings", {
      method: "GET",
    });
  },

  getSetting(key: PlatformSettingKey): Promise<PlatformSettingItem> {
    return apiRequest<PlatformSettingItem>(`/admin/settings/${key}`, {
      method: "GET",
    });
  },

  upsertSetting(
    key: PlatformSettingKey,
    payload: { value: Record<string, unknown>; description?: string | null },
  ): Promise<PlatformSettingItem> {
    return apiRequest<PlatformSettingItem>(`/admin/settings/${key}`, {
      method: "PUT",
      body: payload,
    });
  },

  bulkUpdateSettings(
    settings: Array<{
      key: PlatformSettingKey;
      value: Record<string, unknown>;
      description?: string | null;
    }>,
  ): Promise<PlatformSettingItem[]> {
    return apiRequest<PlatformSettingItem[]>("/admin/settings", {
      method: "PATCH",
      body: { settings },
    });
  },
};
