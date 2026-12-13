"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import { usersApi } from "@/features/users/api/users.api";
import type {
  AssignRolesInput,
  ListUsersQuery,
  UpdateUserStatusInput,
} from "@/features/users/schemas/users.schema";

export function useUsersList(query: ListUsersQuery, enabled = true) {
  return useQuery({
    queryKey: queryKeys.users.list({ ...query }),
    queryFn: () => usersApi.listUsers(query),
    enabled,
    placeholderData: (previous) => previous,
  });
}

export function useUserDetail(id: string | null) {
  return useQuery({
    queryKey: queryKeys.users.detail(id ?? ""),
    queryFn: () => usersApi.getUser(id!),
    enabled: Boolean(id),
  });
}

export function useAssignUserRoles() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: AssignRolesInput;
    }) => usersApi.assignRoles(id, payload),
    onSuccess: async (updated) => {
      queryClient.setQueryData(queryKeys.users.detail(updated.id), updated);
      await queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateUserStatusInput;
    }) => usersApi.updateStatus(id, payload),
    onSuccess: async (updated) => {
      queryClient.setQueryData(queryKeys.users.detail(updated.id), updated);
      await queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
}

export function useUnlockUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => usersApi.unlockUser(id),
    onSuccess: async (updated) => {
      queryClient.setQueryData(queryKeys.users.detail(updated.id), updated);
      await queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
}

export function useResetUserMfa() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => usersApi.resetUserMfa(id),
    onSuccess: async (updated) => {
      queryClient.setQueryData(queryKeys.users.detail(updated.id), updated);
      await queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
}
