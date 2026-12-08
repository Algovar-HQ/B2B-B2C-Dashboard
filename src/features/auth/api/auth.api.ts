import { apiRequest } from "@/lib/api/client";
import { tokenStorage } from "@/lib/auth/token-storage";
import type { UserProfile } from "@/types/api";
import type { AuthResponse, LoginInput } from "@/features/auth/schemas/auth.schema";

export const authApi = {
  async login(payload: LoginInput): Promise<AuthResponse> {
    const response = await apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: payload,
      skipAuth: true,
      skipRefresh: true,
    });
    if (response.tokens?.access_token) {
      tokenStorage.setAccessToken(response.tokens.access_token);
    }
    return response;
  },

  async refresh(): Promise<AuthResponse> {
    const response = await apiRequest<AuthResponse>("/auth/refresh", {
      method: "POST",
      body: {},
      skipAuth: true,
      skipRefresh: true,
    });
    if (response.tokens?.access_token) {
      tokenStorage.setAccessToken(response.tokens.access_token);
    }
    return response;
  },

  async logout(): Promise<void> {
    try {
      await apiRequest<void>("/auth/logout", {
        method: "POST",
        body: {},
      });
    } finally {
      tokenStorage.clear();
    }
  },

  async getMe(): Promise<UserProfile> {
    return apiRequest<UserProfile>("/users/me", {
      method: "GET",
    });
  },
};
