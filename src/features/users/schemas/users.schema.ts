import { z } from "zod";
import type { RoleCode } from "@/types/api";

export type RoleScope = "platform" | "company" | "seller" | "customer";

export interface RoleDefinitionOption {
  code: RoleCode;
  label: string;
  scope: RoleScope;
}

export const ALL_ROLE_OPTIONS: readonly RoleDefinitionOption[] = [
  { code: "customer", label: "Customer", scope: "customer" },
  { code: "b2b_buyer", label: "B2B Buyer", scope: "company" },
  { code: "seller", label: "Seller", scope: "seller" },
  { code: "seller_owner", label: "Seller Owner", scope: "seller" },
  { code: "seller_manager", label: "Seller Manager", scope: "seller" },
  { code: "seller_staff", label: "Seller Staff", scope: "seller" },
  { code: "platform_admin", label: "Platform Admin", scope: "platform" },
  { code: "super_admin", label: "Super Admin", scope: "platform" },
];

export interface ListUsersQuery {
  page?: number;
  limit?: number;
  search?: string;
  is_active?: boolean;
  role?: string;
}

export const assignRolesSchema = z.object({
  roles: z
    .array(z.string().trim().min(1).max(64))
    .min(1, "Select at least one role")
    .max(20),
  scope: z.enum(["platform", "company", "seller", "customer"]).optional(),
});

export type AssignRolesInput = z.infer<typeof assignRolesSchema>;

export const updateUserStatusSchema = z.object({
  is_active: z.boolean(),
});

export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;
