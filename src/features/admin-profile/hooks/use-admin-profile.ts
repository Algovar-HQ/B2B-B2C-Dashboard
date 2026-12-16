"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import { adminProfileApi } from "@/features/admin-profile/api/admin-profile.api";
import type { UpdateAdminProfilePayload } from "@/features/admin-profile/schemas/admin-profile.schema";

export function useAdminProfile() {
  return useQuery({
    queryKey: queryKeys.admin.profile(),
    queryFn: () => adminProfileApi.getProfile(),
    retry: false,
  });
}

export function useAdminSecurityStatus(enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.securityStatus(),
    queryFn: () => adminProfileApi.getSecurityStatus(),
    enabled,
    retry: false,
  });
}

export function useAdminSessions() {
  return useQuery({
    queryKey: queryKeys.auth.sessions(),
    queryFn: () => adminProfileApi.listSessions(),
    retry: false,
  });
}

export function useUpdateAdminProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateAdminProfilePayload) =>
      adminProfileApi.updateProfile(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.profile() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() }),
      ]);
    },
  });
}

export function useUploadAdminAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => adminProfileApi.uploadAvatar(file),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.profile() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() }),
      ]);
    },
  });
}

export function useDeleteAdminAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => adminProfileApi.deleteAvatar(),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.profile() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() }),
      ]);
    },
  });
}

export function useChangePassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { current_password: string; new_password: string }) =>
      adminProfileApi.changePassword(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.sessions() }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.admin.securityStatus(),
        }),
      ]);
    },
  });
}

export function useSetupMfa() {
  return useMutation({
    mutationFn: () => adminProfileApi.setupMfa(),
  });
}

export function useEnableMfa() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => adminProfileApi.enableMfa(code),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.profile() }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.admin.securityStatus(),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() }),
      ]);
    },
  });
}

export function useDisableMfa() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { password: string; code: string }) =>
      adminProfileApi.disableMfa(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.profile() }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.admin.securityStatus(),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() }),
      ]);
    },
  });
}

export function useRevokeSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => adminProfileApi.revokeSession(sessionId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.sessions() }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.admin.securityStatus(),
        }),
      ]);
    },
  });
}

export function useLogoutAllSessions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => adminProfileApi.logoutAll(),
    onSettled: () => {
      queryClient.removeQueries({ queryKey: queryKeys.auth.all });
      queryClient.removeQueries({ queryKey: queryKeys.admin.all });
    },
  });
}
