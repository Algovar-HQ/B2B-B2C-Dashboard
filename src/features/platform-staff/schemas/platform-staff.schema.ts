import { z } from "zod";

export type PlatformRoleCode = "super_admin" | "platform_admin";
export type PlatformStaffStatus = "active" | "inactive" | "suspended";

export interface PlatformStaffMember {
  user_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role_code: PlatformRoleCode | string;
  role_name: string;
  status: PlatformStaffStatus | string;
  created_at: string;
  updated_at: string;
}

export interface PlatformInvitation {
  id: string;
  role_code: PlatformRoleCode | string;
  email: string | null;
  phone: string | null;
  expires_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

export interface PlatformStaffActionResponse {
  success: true;
  message: string;
}

export const createPlatformInvitationSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .optional()
      .transform((val) => (val && val.length > 0 ? val : undefined))
      .refine(
        (val) => !val || z.string().email().safeParse(val).success,
        "Enter a valid email address",
      ),
    phone: z
      .string()
      .trim()
      .optional()
      .transform((val) =>
        val && val.length > 0 ? val.replace(/[\s()-]/g, "") : undefined,
      )
      .refine(
        (val) => !val || /^\+?[1-9]\d{6,14}$/.test(val),
        "Enter a valid international phone number (e.g. +8801712345680)",
      ),
    role_code: z.enum(["super_admin", "platform_admin"]).default("platform_admin"),
    expires_in_hours: z.coerce
      .number()
      .int()
      .min(1, "Expiry must be at least 1 hour")
      .max(720, "Expiry cannot exceed 720 hours")
      .default(72),
  })
  .superRefine((data, ctx) => {
    if (!data.email && !data.phone) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "Provide either an email address or phone number",
      });
    }
  });

export type CreatePlatformInvitationInput = z.infer<
  typeof createPlatformInvitationSchema
>;

export const updatePlatformStaffSchema = z
  .object({
    role_code: z.enum(["super_admin", "platform_admin"]).optional(),
    status: z.enum(["active", "inactive", "suspended"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type UpdatePlatformStaffInput = z.infer<
  typeof updatePlatformStaffSchema
>;
