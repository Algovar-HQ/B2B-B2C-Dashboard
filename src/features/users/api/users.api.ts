import { apiRequest } from "@/lib/api/client";
import type { UserProfile } from "@/types/api";

export interface PaginatedUsersResponse {
  items: UserProfile[];
  meta: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface ListUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  is_active?: boolean;
  role?: string;
}

export const usersApi = {
  listUsers(params?: ListUsersParams): Promise<PaginatedUsersResponse> {
    return apiRequest<PaginatedUsersResponse>("/users", {
      method: "GET",
      query: params as Record<string, string | number | boolean | undefined>,
    });
  },

  getUser(id: string): Promise<UserProfile> {
    return apiRequest<UserProfile>(`/users/${id}`, {
      method: "GET",
    });
  },

  assignRoles(
    id: string,
    payload: {
      roles: string[];
      scope?: "platform" | "company" | "seller" | "customer";
    },
  ): Promise<UserProfile> {
    return apiRequest<UserProfile>(`/users/${id}/roles`, {
      method: "PATCH",
      body: payload,
    });
  },

  updateStatus(id: string, isActive: boolean): Promise<UserProfile> {
    return apiRequest<UserProfile>(`/users/${id}/status`, {
      method: "PATCH",
      body: { is_active: isActive },
    });
  },

  unlockUser(id: string): Promise<UserProfile> {
    return apiRequest<UserProfile>(`/users/${id}/unlock`, {
      method: "POST",
    });
  },

  resetMfa(id: string): Promise<UserProfile> {
    return apiRequest<UserProfile>(`/users/${id}/mfa/reset`, {
      method: "POST",
    });
  },

  sendVerificationEmail(id: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      `/users/${id}/send-verification-email`,
      {
        method: "POST",
      },
    );
  },

  sendPasswordReset(id: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/users/${id}/send-password-reset`, {
      method: "POST",
    });
  },
};
