import { apiRequest } from "@/lib/api/client";
import type {
  AdminProfile,
  AdminSecurityStatus,
  SessionSummary,
} from "@/types/api";
import type { UpdateAdminProfilePayload } from "@/features/admin-profile/schemas/admin-profile.schema";

export interface MfaSetupResponse {
  secret: string;
  otpauth_uri: string;
}

export interface MfaEnableResponse {
  mfa_enabled: boolean;
  backup_codes: string[];
}

export interface ActionMessageResponse {
  message: string;
}

export const adminProfileApi = {
  getProfile(): Promise<AdminProfile> {
    return apiRequest<AdminProfile>("/admin/profile", { method: "GET" });
  },

  updateProfile(payload: UpdateAdminProfilePayload): Promise<AdminProfile> {
    return apiRequest<AdminProfile>("/admin/profile", {
      method: "PATCH",
      body: payload,
    });
  },

  uploadAvatar(file: File): Promise<AdminProfile> {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest<AdminProfile>("/admin/profile/avatar", {
      method: "POST",
      body: formData,
    });
  },

  deleteAvatar(): Promise<AdminProfile> {
    return apiRequest<AdminProfile>("/admin/profile/avatar", {
      method: "DELETE",
    });
  },

  getSecurityStatus(): Promise<AdminSecurityStatus> {
    return apiRequest<AdminSecurityStatus>("/admin/profile/security-status", {
      method: "GET",
    });
  },

  changePassword(payload: {
    current_password: string;
    new_password: string;
  }): Promise<ActionMessageResponse> {
    return apiRequest<ActionMessageResponse>("/auth/password/change", {
      method: "POST",
      body: payload,
    });
  },

  setupMfa(): Promise<MfaSetupResponse> {
    return apiRequest<MfaSetupResponse>("/auth/mfa/setup", {
      method: "POST",
      body: {},
    });
  },

  enableMfa(code: string): Promise<MfaEnableResponse> {
    return apiRequest<MfaEnableResponse>("/auth/mfa/enable", {
      method: "POST",
      body: { code },
    });
  },

  disableMfa(payload: {
    password: string;
    code: string;
  }): Promise<ActionMessageResponse> {
    return apiRequest<ActionMessageResponse>("/auth/mfa/disable", {
      method: "POST",
      body: payload,
    });
  },

  listSessions(): Promise<SessionSummary[]> {
    return apiRequest<SessionSummary[]>("/auth/sessions", {
      method: "GET",
    });
  },

  revokeSession(sessionId: string): Promise<ActionMessageResponse> {
    return apiRequest<ActionMessageResponse>(`/auth/sessions/${sessionId}`, {
      method: "DELETE",
    });
  },

  logoutAll(): Promise<ActionMessageResponse> {
    return apiRequest<ActionMessageResponse>("/auth/logout-all", {
      method: "POST",
      body: {},
    });
  },
};
