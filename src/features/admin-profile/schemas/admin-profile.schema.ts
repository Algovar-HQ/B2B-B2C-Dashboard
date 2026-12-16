import { z } from "zod";

export const updateAdminProfileSchema = z.object({
  full_name: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
  phone: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .refine((v) => v === null || (v.length >= 6 && v.length <= 30), {
      message: "Phone must be between 6 and 30 characters",
    }),
  locale: z.enum(["en", "bn"]),
  country_code: z
    .string()
    .trim()
    .toUpperCase()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .refine((v) => v === null || v.length === 2, {
      message: "Country code must be 2 letters (e.g. US, GB, DE)",
    }),
  phone_country_code: z
    .string()
    .trim()
    .toUpperCase()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .refine((v) => v === null || v.length === 2, {
      message: "Phone country code must be 2 letters (e.g. US, GB, DE)",
    }),
  timezone: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .refine((v) => v === null || (v.length >= 2 && v.length <= 64), {
      message: "Timezone must be between 2 and 64 characters",
    }),
});

export type UpdateAdminProfileFormInput = z.input<typeof updateAdminProfileSchema>;
export type UpdateAdminProfilePayload = z.output<typeof updateAdminProfileSchema>;

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "Current password is required"),
    new_password: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128, "New password is too long"),
    confirm_password: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export type ChangePasswordFormInput = z.infer<typeof changePasswordSchema>;

export const mfaCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit TOTP code"),
});

export const mfaDisableSchema = z.object({
  password: z.string().min(1, "Current password is required"),
  code: z.string().trim().min(6, "Enter your 6-digit TOTP code or backup code"),
});
