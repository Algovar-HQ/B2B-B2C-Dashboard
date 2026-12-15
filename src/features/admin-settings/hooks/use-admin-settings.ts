"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import {
  adminSettingsApi,
  type PlatformSettingKey,
} from "@/features/admin-settings/api/admin-settings.api";

export function useAdminSettings(enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.settings(),
    queryFn: () => adminSettingsApi.listSettings(),
    enabled,
  });
}

export function useUpsertAdminSetting() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      key,
      value,
      description,
    }: {
      key: PlatformSettingKey;
      value: Record<string, unknown>;
      description?: string | null;
    }) => adminSettingsApi.upsertSetting(key, { value, description }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.admin.settings(),
      });
    },
  });
}
