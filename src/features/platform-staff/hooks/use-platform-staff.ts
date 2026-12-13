"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import { platformStaffApi } from "@/features/platform-staff/api/platform-staff.api";
import type {
  CreatePlatformInvitationInput,
  UpdatePlatformStaffInput,
} from "@/features/platform-staff/schemas/platform-staff.schema";

export function usePlatformStaffList(enabled = true) {
  return useQuery({
    queryKey: queryKeys.platformStaff.list(),
    queryFn: () => platformStaffApi.listStaff(),
    enabled,
  });
}

export function usePlatformInvitations(enabled = true) {
  return useQuery({
    queryKey: queryKeys.platformStaff.invitations(),
    queryFn: () => platformStaffApi.listInvitations(),
    enabled,
  });
}

export function useCreatePlatformInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePlatformInvitationInput) =>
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

export function useUpdatePlatformStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: string;
      payload: UpdatePlatformStaffInput;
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
