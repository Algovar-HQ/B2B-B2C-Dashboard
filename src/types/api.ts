export type PlatformRoleCode = "super_admin" | "platform_admin";

export type SellerRoleCode =
  | "seller"
  | "seller_owner"
  | "seller_manager"
  | "seller_staff";

export type RoleCode =
  | PlatformRoleCode
  | SellerRoleCode
  | "customer"
  | "b2b_buyer";

export type PermissionCode =
  | "users:read"
  | "users:write"
  | "roles:read"
  | "roles:write"
  | "staff:read"
  | "staff:write"
  | "company:read"
  | "company:write"
  | "seller:read"
  | "seller:write"
  | "documents:read"
  | "documents:write"
  | "tax_registrations:read"
  | "tax_registrations:write"
  | "taxonomy:read"
  | "taxonomy:write"
  | "catalog:read"
  | "catalog:write"
  | "settings:read"
  | "settings:write"
  | "locales:read"
  | "locales:write"
  | "translations:read"
  | "translations:write"
  | "notifications:read"
  | "notifications:write"
  | "reference:read"
  | "reference:write"
  | "fx_tax:read"
  | "fx_tax:write"
  | "audit_logs:read"
  | "moderation:read"
  | "moderation:write"
  | "shipping:read"
  | "shipping:write"
  | "po:create"
  | "rfq:create"
  | "seller_members:write"
  | "seller_invitations:write"
  | "seller_payouts:write"
  | "listings:write"
  | "seller_orders:write";

export interface ApiErrorDetail {
  field?: string;
  message: string;
  code?: string;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: ApiErrorDetail[];
}

export interface ApiErrorResponse {
  success: false;
  status_code: number;
  error: ApiErrorPayload;
  timestamp: string;
  path: string;
  request_id?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface UserProfile {
  id: string;
  email: string | null;
  phone: string | null;
  email_verified_at: string | null;
  phone_verified_at: string | null;
  full_name: string;
  avatar_url: string | null;
  locale: string;
  country_code: string | null;
  phone_country_code: string | null;
  timezone: string | null;
  mfa_enabled: boolean;
  marketing_opt_in: boolean;
  referral_code: string | null;
  is_active: boolean;
  status?: string;
  roles: string[];
  permissions: string[];
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminProfile extends UserProfile {
  staff_role_code: string;
  staff_role_name: string;
  staff_status: "active" | "inactive" | "suspended" | string;
  staff_created_at: string;
  staff_updated_at: string;
}

export interface AdminSecurityStatus {
  user_id: string;
  staff_role_code: string;
  staff_status: string;
  mfa_enabled: boolean;
  active_sessions_count: number;
  password_changed_at: string | null;
  last_login_at: string | null;
}
export interface SessionSummary {
  id: string;
  ip_address: string | null;
  user_agent: string | null;
  last_used_at: string | null;
  expires_at: string;
  created_at: string;
  is_current: boolean;
}
