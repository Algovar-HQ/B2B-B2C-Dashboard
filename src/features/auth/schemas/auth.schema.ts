import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const authTokensSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string().optional(),
  token_type: z.string(),
  expires_in: z.union([z.string(), z.number()]),
});

export const authResponseSchema = z.object({
  mfa_required: z.boolean().optional(),
  mfa_challenge_token: z.string().optional(),
  tokens: authTokensSchema.optional(),
});

export type AuthResponse = z.infer<typeof authResponseSchema>;
