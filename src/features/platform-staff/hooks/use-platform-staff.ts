"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import { platformStaffApi } from "@/features/platform-staff/api/platform-staff.api";

export function usePlatformStaffList() {
  return useQuery({
    queryKey: queryKeys.platformStaff.list(),
    queryFn: () => platformStaffApi.listStaff(),
  });
}

export function usePlatformInvitations(enabled = true) {
  return useQuery({
    queryKey: queryKeys.platformStaff.invitations(),
    queryFn: () => platformStaffApi.listInvitations(),
    enabled,
    retry: false,
  });
}

export function useAdminPermissions(enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.permissions(),
    queryFn: () => platformStaffApi.listPermissions(),
    enabled,
  });
}

export function useAdminRoles(scope?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.roles(scope ? { scope } : undefined),
    queryFn: () => platformStaffApi.listRoles(scope ? { scope } : undefined),
    enabled,
  });
}

export function useUpdatePlatformStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: string;
      payload: {
        role_code?: string;
        status?: "active" | "inactive" | "suspended";
      };
    }) => platformStaffApi.updateStaff(userId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.platformStaff.list(),
      });
    },
  });
}

export function useRemovePlatformStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => platformStaffApi.removeStaff(userId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.platformStaff.list(),
      });
    },
  });
}

export function useCreatePlatformInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { email: string; role_code: string }) =>
      platformStaffApi.createInvitation(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.platformStaff.invitations(),
      });
    },
  });
}

export function useRevokePlatformInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) =>
      platformStaffApi.revokeInvitation(invitationId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.platformStaff.invitations(),
      });
    },
  });
}

export function useCreateAdminRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      scope?: "platform" | "company" | "seller" | "customer";
      code: string;
      name: string;
      description?: string | null;
      permission_codes?: string[];
    }) => platformStaffApi.createRole(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.admin.all,
      });
    },
  });
}

export function useUpdateAdminRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      roleId,
      payload,
    }: {
      roleId: string;
      payload: { name?: string; description?: string | null };
    }) => platformStaffApi.updateRole(roleId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.admin.all,
      });
    },
  });
}

export function useReplaceRolePermissions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      roleId,
      permissionCodes,
    }: {
      roleId: string;
      permissionCodes: string[];
    }) => platformStaffApi.replaceRolePermissions(roleId, permissionCodes),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.admin.all,
      });
    },
  });
}

export function useDeleteAdminRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (roleId: string) => platformStaffApi.deleteRole(roleId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.admin.all,
      });
    },
  });
}
