import { z } from "zod";

export const passwordPolicySchema = z
  .string()
  .min(8, "Password must be at least 8 characters long")
  .max(128, "Password must be at most 128 characters long")
  .regex(
    /^(?=.*[A-Za-z])(?=.*\d).+$/,
    "Password must contain at least one letter and one number",
  );

export const otpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Verification code must be a 6-digit number");

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required").max(128),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const sellerRegisterSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name is too long"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined))
    .refine(
      (val) => !val || (val.length >= 6 && val.length <= 30),
      "Phone number must be between 6 and 30 characters",
    ),
  password: passwordPolicySchema,
  locale: z.enum(["en", "bn"]).default("en"),
  account_type: z.literal("seller").default("seller"),
  marketing_opt_in: z.boolean().default(false),
  terms_accepted: z
    .boolean()
    .refine((value) => value === true, "You must accept the Terms of Service"),
});

export type SellerRegisterInput = z.infer<typeof sellerRegisterSchema>;

export const verifyRegistrationSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  code: otpCodeSchema,
});

export type VerifyRegistrationInput = z.infer<typeof verifyRegistrationSchema>;

export const resendRegistrationSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
});

export type ResendRegistrationInput = z.infer<typeof resendRegistrationSchema>;

export const mfaVerifyChallengeSchema = z.object({
  mfa_token: z.string().trim().min(1, "MFA session token is required"),
  code: z
    .string()
    .trim()
    .min(6, "Verification code must be at least 6 characters")
    .max(16, "Verification code is too long"),
});

export type MfaVerifyChallengeInput = z.infer<typeof mfaVerifyChallengeSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  code: otpCodeSchema,
  new_password: passwordPolicySchema,
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export interface AuthTokensPayload {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface AuthResponse {
  user: import("@/types/api").UserProfile | null;
  tokens: AuthTokensPayload | null;
  mfa_required?: boolean;
  mfa_token?: string;
}

export interface RegisterPendingResponse {
  message: string;
  email: string;
  expires_in_seconds: number;
}

export interface OtpDispatchResponse {
  success: true;
  message: string;
  expires_in_seconds: number;
}
