import { apiRequest } from "@/lib/api/client";
import type { PaginatedResponse, UserProfile } from "@/types/api";
import type {
  AssignRolesInput,
  ListUsersQuery,
  UpdateUserStatusInput,
} from "@/features/users/schemas/users.schema";

export const usersApi = {
  listUsers(query: ListUsersQuery = {}): Promise<PaginatedResponse<UserProfile>> {
    return apiRequest<PaginatedResponse<UserProfile>>("/users", {
      method: "GET",
      query: { ...query },
    });
  },

  getUser(id: string): Promise<UserProfile> {
    return apiRequest<UserProfile>(`/users/${encodeURIComponent(id)}`, {
      method: "GET",
    });
  },

  assignRoles(id: string, payload: AssignRolesInput): Promise<UserProfile> {
    return apiRequest<UserProfile>(`/users/${encodeURIComponent(id)}/roles`, {
      method: "PATCH",
      body: payload,
    });
  },

  updateStatus(
    id: string,
    payload: UpdateUserStatusInput,
  ): Promise<UserProfile> {
    return apiRequest<UserProfile>(`/users/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: payload,
    });
  },

  unlockUser(id: string): Promise<UserProfile> {
    return apiRequest<UserProfile>(`/users/${encodeURIComponent(id)}/unlock`, {
      method: "POST",
    });
  },

  resetUserMfa(id: string): Promise<UserProfile> {
    return apiRequest<UserProfile>(
      `/users/${encodeURIComponent(id)}/mfa/reset`,
      {
        method: "POST",
      },
    );
  },
};
