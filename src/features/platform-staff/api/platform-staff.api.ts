import { apiRequest } from "@/lib/api/client";
import type {
  CreatePlatformInvitationInput,
  PlatformInvitation,
  PlatformStaffActionResponse,
  PlatformStaffMember,
  UpdatePlatformStaffInput,
} from "@/features/platform-staff/schemas/platform-staff.schema";

export const platformStaffApi = {
  listStaff(): Promise<PlatformStaffMember[]> {
    return apiRequest<PlatformStaffMember[]>("/platform-staff", {
      method: "GET",
    });
  },

  updateStaff(
    userId: string,
    payload: UpdatePlatformStaffInput,
  ): Promise<PlatformStaffMember> {
    return apiRequest<PlatformStaffMember>(
      `/platform-staff/${encodeURIComponent(userId)}`,
      {
        method: "PATCH",
        body: payload,
      },
    );
  },

  removeStaff(userId: string): Promise<PlatformStaffActionResponse> {
    return apiRequest<PlatformStaffActionResponse>(
      `/platform-staff/${encodeURIComponent(userId)}`,
      {
        method: "DELETE",
      },
    );
  },

  listInvitations(): Promise<PlatformInvitation[]> {
    return apiRequest<PlatformInvitation[]>("/platform-staff/invitations", {
      method: "GET",
    });
  },

  createInvitation(
    payload: CreatePlatformInvitationInput,
  ): Promise<PlatformInvitation> {
    return apiRequest<PlatformInvitation>("/platform-staff/invitations", {
      method: "POST",
      body: payload,
    });
  },

  revokeInvitation(invitationId: string): Promise<PlatformStaffActionResponse> {
    return apiRequest<PlatformStaffActionResponse>(
      `/platform-staff/invitations/${encodeURIComponent(invitationId)}`,
      {
        method: "DELETE",
      },
    );
  },
};
