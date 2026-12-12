import { apiRequest } from "@/lib/api/client";

export interface PlatformStaffMember {
  user_id: string;
  email: string | null;
  full_name: string;
  role_code: string;
  role_name: string;
  status: "active" | "inactive" | "suspended" | string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PlatformInvitation {
  id: string;
  email: string | null;
  phone: string | null;
  role_code: string;
  role_name?: string;
  status?: string;
  expires_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

export interface AdminPermission {
  id: string;
  code: string;
  description: string;
  allowed_scopes: string[];
  created_at: string;
}

export interface AdminRole {
  id: string;
  scope: "platform" | "company" | "seller" | "customer" | string;
  code: string;
  name: string;
  description: string | null;
  is_system: boolean;
  permissions: string[];
  created_at: string;
  updated_at: string;
}

export const platformStaffApi = {
  listStaff(): Promise<PlatformStaffMember[]> {
    return apiRequest<PlatformStaffMember[]>("/platform-staff", {
      method: "GET",
    });
  },

  updateStaff(
    userId: string,
    payload: {
      role_code?: string;
      status?: "active" | "inactive" | "suspended";
    },
  ): Promise<PlatformStaffMember> {
    return apiRequest<PlatformStaffMember>(`/platform-staff/${userId}`, {
      method: "PATCH",
      body: payload,
    });
  },

  removeStaff(userId: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/platform-staff/${userId}`, {
      method: "DELETE",
    });
  },

  listInvitations(): Promise<PlatformInvitation[]> {
    return apiRequest<PlatformInvitation[]>("/platform-staff/invitations", {
      method: "GET",
    });
  },

  createInvitation(payload: {
    email: string;
    role_code: string;
  }): Promise<PlatformInvitation> {
    return apiRequest<PlatformInvitation>("/platform-staff/invitations", {
      method: "POST",
      body: payload,
    });
  },

  revokeInvitation(invitationId: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      `/platform-staff/invitations/${invitationId}`,
      { method: "DELETE" },
    );
  },

  listPermissions(search?: string): Promise<AdminPermission[]> {
    return apiRequest<AdminPermission[]>("/admin/permissions", {
      method: "GET",
      query: search ? { scope: "platform", search } : { scope: "platform" },
    });
  },

  listRoles(params?: {
    scope?: string;
    search?: string;
  }): Promise<AdminRole[]> {
    return apiRequest<AdminRole[]>("/admin/roles", {
      method: "GET",
      query: params,
    });
  },

  createRole(payload: {
    scope?: "platform" | "company" | "seller" | "customer";
    code: string;
    name: string;
    description?: string | null;
    permission_codes?: string[];
  }): Promise<AdminRole> {
    return apiRequest<AdminRole>("/admin/roles", {
      method: "POST",
      body: payload,
    });
  },

  updateRole(
    roleId: string,
    payload: { name?: string; description?: string | null },
  ): Promise<AdminRole> {
    return apiRequest<AdminRole>(`/admin/roles/${roleId}`, {
      method: "PATCH",
      body: payload,
    });
  },

  replaceRolePermissions(
    roleId: string,
    permissionCodes: string[],
  ): Promise<AdminRole> {
    return apiRequest<AdminRole>(`/admin/roles/${roleId}/permissions`, {
      method: "PUT",
      body: { permission_codes: permissionCodes },
    });
  },

  deleteRole(roleId: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/admin/roles/${roleId}`, {
      method: "DELETE",
    });
  },
};
