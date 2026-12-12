import { apiRequest } from "@/lib/api/client";
import { tokenStorage } from "@/lib/auth/token-storage";
import type { UserProfile } from "@/types/api";
import type {
  AuthResponse,
  LoginInput,
} from "@/features/auth/schemas/auth.schema";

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

  async verifyMfa(mfaToken: string, code: string): Promise<AuthResponse> {
    const response = await apiRequest<AuthResponse>("/auth/mfa/verify", {
      method: "POST",
      body: { mfa_token: mfaToken, code },
      skipAuth: true,
      skipRefresh: true,
    });
    if (response.tokens?.access_token) {
      tokenStorage.setAccessToken(response.tokens.access_token);
    }
    return response;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>("/auth/password/forgot", {
      method: "POST",
      body: { email },
      skipAuth: true,
      skipRefresh: true,
    });
  },

  async resetPassword(payload: {
    email: string;
    code: string;
    new_password: string;
  }): Promise<{ message: string }> {
    return apiRequest<{ message: string }>("/auth/password/reset", {
      method: "POST",
      body: payload,
      skipAuth: true,
      skipRefresh: true,
    });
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
