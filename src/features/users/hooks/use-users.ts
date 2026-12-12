"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import { type ListUsersParams, usersApi } from "@/features/users/api/users.api";

export function useUsersList(params: ListUsersParams, enabled = true) {
  return useQuery({
    queryKey: queryKeys.users.list(params as Record<string, unknown>),
    queryFn: () => usersApi.listUsers(params),
    enabled,
  });
}

export function useUserDetail(id: string | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.users.detail(id ?? ""),
    queryFn: () => usersApi.getUser(id!),
    enabled: enabled && Boolean(id),
  });
}

export function useAssignUserRoles() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      roles,
      scope,
    }: {
      id: string;
      roles: string[];
      scope?: "platform" | "company" | "seller" | "customer";
    }) => usersApi.assignRoles(id, { roles, scope }),
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.users.detail(variables.id),
        }),
      ]);
    },
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      usersApi.updateStatus(id, isActive),
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.users.detail(variables.id),
        }),
      ]);
    },
  });
}

export function useUnlockUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.unlockUser(id),
    onSuccess: async (_data, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) }),
      ]);
    },
  });
}

export function useResetUserMfa() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => usersApi.resetMfa(id),
    onSuccess: async (_data, id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id) }),
      ]);
    },
  });
}

export function useSendUserVerificationEmail() {
  return useMutation({
    mutationFn: (id: string) => usersApi.sendVerificationEmail(id),
  });
}

export function useSendUserPasswordReset() {
  return useMutation({
    mutationFn: (id: string) => usersApi.sendPasswordReset(id),
  });
}
