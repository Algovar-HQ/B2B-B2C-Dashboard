import { z } from "zod";

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const decimalStringSchema = z
  .union([
    z.number().nonnegative(),
    z
      .string()
      .trim()
      .regex(/^\d+(\.\d{1,4})?$/, "Enter a valid non-negative amount"),
  ])
  .transform((val) => (typeof val === "number" ? val.toFixed(2) : val));

export const createSellerSchema = z.object({
  legal_name: z.string().trim().min(2, "Legal name is required").max(160),
  store_name: z.string().trim().min(2, "Store name is required").max(120),
  store_slug: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .toLowerCase()
      .min(3)
      .max(80)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug must be lowercase alphanumeric with hyphens",
      )
      .optional(),
  ),
  tax_id: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(64).optional()),
  vat_number: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(64).optional()),
  trade_license_number: z.preprocess(
    emptyToUndefined,
    z.string().trim().min(2).max(80).optional(),
  ),
  email: z.preprocess(emptyToUndefined, z.email("Invalid email").trim().toLowerCase().optional()),
  phone: z.preprocess(emptyToUndefined, z.string().trim().min(6).max(30).optional()),
  address_line1: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(200).optional()),
  address_line2: z.preprocess(emptyToUndefined, z.string().trim().max(200).optional()),
  city: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(80).optional()),
  region: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(80).optional()),
  postal_code: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(20).optional()),
  country_code: z.string().trim().toUpperCase().length(2, "Country is required"),
  default_currency_code: z
    .string()
    .trim()
    .toUpperCase()
    .length(3, "Default currency is required"),
  default_locale: z.preprocess(
    emptyToUndefined,
    z.string().trim().toLowerCase().min(2).max(16).optional(),
  ),
  timezone: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(64).optional()),
  description: z.preprocess(emptyToUndefined, z.string().trim().max(2000).optional()),
  b2b_min_order_value: z.preprocess(emptyToUndefined, decimalStringSchema.default("0.00")),
  b2b_min_order_currency_code: z
    .string()
    .trim()
    .toUpperCase()
    .length(3, "B2B min order currency is required"),
  terms_accepted: z.boolean().refine((v) => v === true, {
    message: "You must accept the seller terms to create a store",
  }),
});

export type CreateSellerInput = z.infer<typeof createSellerSchema>;

export const updateSellerSchema = z.object({
  legal_name: z.string().trim().min(2).max(160).optional(),
  store_name: z.string().trim().min(2).max(120).optional(),
  store_slug: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .toLowerCase()
      .min(3)
      .max(80)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug must be lowercase alphanumeric with hyphens",
      )
      .optional(),
  ),
  tax_id: z.string().trim().min(2).max(64).nullable().optional(),
  vat_number: z.string().trim().min(2).max(64).nullable().optional(),
  trade_license_number: z.string().trim().min(2).max(80).nullable().optional(),
  email: z.preprocess(emptyToUndefined, z.email().trim().toLowerCase().nullable().optional()),
  phone: z.preprocess(emptyToUndefined, z.string().trim().min(6).max(30).nullable().optional()),
  address_line1: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(200).nullable().optional()),
  address_line2: z.preprocess(emptyToUndefined, z.string().trim().max(200).nullable().optional()),
  city: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(80).nullable().optional()),
  region: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(80).nullable().optional()),
  postal_code: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(20).nullable().optional()),
  country_code: z.string().trim().toUpperCase().length(2).optional(),
  default_currency_code: z.string().trim().toUpperCase().length(3).optional(),
  default_locale: z.preprocess(
    emptyToUndefined,
    z.string().trim().toLowerCase().min(2).max(16).nullable().optional(),
  ),
  timezone: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(64).nullable().optional()),
  description: z.preprocess(emptyToUndefined, z.string().trim().max(2000).nullable().optional()),
  b2b_min_order_value: decimalStringSchema.optional(),
  b2b_min_order_currency_code: z.string().trim().toUpperCase().length(3).optional(),
});

export type UpdateSellerInput = z.infer<typeof updateSellerSchema>;

export const createSellerInvitationSchema = z.object({
  email: z.email("Valid email is required").trim().toLowerCase(),
  role_code: z.enum(["seller_manager", "seller_staff"]),
});

export type CreateSellerInvitationInput = z.infer<typeof createSellerInvitationSchema>;

export const updateSellerMemberSchema = z.object({
  role_code: z.enum(["seller_manager", "seller_staff"]).optional(),
  status: z.enum(["active", "suspended"]).optional(),
});

export type UpdateSellerMemberInput = z.infer<typeof updateSellerMemberSchema>;
