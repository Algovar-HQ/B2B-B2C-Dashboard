import type { PermissionCode, RoleCode } from "@/types/api";

export const PLATFORM_ADMIN_ROLES: readonly RoleCode[] = [
  "super_admin",
  "platform_admin",
];

export const SELLER_PORTAL_ROLES: readonly RoleCode[] = [
  "seller",
  "seller_owner",
  "seller_manager",
  "seller_staff",
];

export function hasAnyRole(
  userRoles: readonly string[] | undefined,
  allowedRoles: readonly RoleCode[],
): boolean {
  if (!userRoles || userRoles.length === 0) return false;
  return allowedRoles.some((role) => userRoles.includes(role));
}

export function hasAllPermissions(
  userPermissions: readonly string[] | undefined,
  requiredPermissions: readonly PermissionCode[],
): boolean {
  if (requiredPermissions.length === 0) return true;
  if (!userPermissions || userPermissions.length === 0) return false;
  return requiredPermissions.every((perm) => userPermissions.includes(perm));
}

export function isPlatformAdmin(roles: readonly string[] | undefined): boolean {
  return hasAnyRole(roles, PLATFORM_ADMIN_ROLES);
}

export function isSuperAdmin(roles: readonly string[] | undefined): boolean {
  return Boolean(roles?.includes("super_admin"));
}

export function isSellerUser(roles: readonly string[] | undefined): boolean {
  return hasAnyRole(roles, SELLER_PORTAL_ROLES);
}

export function getDefaultPortalPath(
  roles: readonly string[] | undefined,
): "/admin" | "/seller" | "/unauthorized" {
  if (isPlatformAdmin(roles)) return "/admin";
  if (isSellerUser(roles)) return "/seller";
  return "/unauthorized";
}
