import { apiRequest } from "@/lib/api/client";
import { tokenStorage } from "@/lib/auth/token-storage";
import type { SessionSummary, UserProfile } from "@/types/api";
import type {
  AuthResponse,
  ForgotPasswordInput,
  LoginInput,
  MfaVerifyChallengeInput,
  OtpDispatchResponse,
  RegisterPendingResponse,
  ResendRegistrationInput,
  ResetPasswordInput,
  SellerRegisterInput,
  VerifyRegistrationInput,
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

  async registerSeller(
    payload: SellerRegisterInput,
  ): Promise<RegisterPendingResponse> {
    return apiRequest<RegisterPendingResponse>("/auth/register", {
      method: "POST",
      body: payload,
      skipAuth: true,
      skipRefresh: true,
    });
  },

  async verifyRegistration(
    payload: VerifyRegistrationInput,
  ): Promise<AuthResponse> {
    const response = await apiRequest<AuthResponse>("/auth/register/verify", {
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

  async resendRegistrationOtp(
    payload: ResendRegistrationInput,
  ): Promise<RegisterPendingResponse> {
    return apiRequest<RegisterPendingResponse>("/auth/register/resend", {
      method: "POST",
      body: payload,
      skipAuth: true,
      skipRefresh: true,
    });
  },

  async verifyMfaChallenge(
    payload: MfaVerifyChallengeInput,
  ): Promise<AuthResponse> {
    const response = await apiRequest<AuthResponse>("/auth/mfa/verify", {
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

  async forgotPassword(
    payload: ForgotPasswordInput,
  ): Promise<OtpDispatchResponse> {
    return apiRequest<OtpDispatchResponse>("/auth/password/forgot", {
      method: "POST",
      body: payload,
      skipAuth: true,
      skipRefresh: true,
    });
  },

  async resetPassword(
    payload: ResetPasswordInput,
  ): Promise<{ success: true; message: string }> {
    return apiRequest<{ success: true; message: string }>(
      "/auth/password/reset",
      {
        method: "POST",
        body: payload,
        skipAuth: true,
        skipRefresh: true,
      },
    );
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

  async logoutAll(): Promise<void> {
    try {
      await apiRequest<void>("/auth/logout-all", {
        method: "POST",
      });
    } finally {
      tokenStorage.clear();
    }
  },

  async getSessions(): Promise<SessionSummary[]> {
    return apiRequest<SessionSummary[]>("/auth/sessions", {
      method: "GET",
    });
  },

  async getMe(): Promise<UserProfile> {
    return apiRequest<UserProfile>("/users/me", {
      method: "GET",
    });
  },
};
