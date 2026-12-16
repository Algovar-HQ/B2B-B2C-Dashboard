import { z } from "zod";

const optionalTrimmed = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined))
    .refine(
      (val) => !val || (val.length >= min && val.length <= max),
      `${label} must be between ${min} and ${max} characters`,
    );

export const createSellerSchema = z.object({
  legal_name: z
    .string()
    .trim()
    .min(2, "Legal business name must be at least 2 characters")
    .max(160, "Legal business name is too long"),
  store_name: z
    .string()
    .trim()
    .min(2, "Store name must be at least 2 characters")
    .max(120, "Store name is too long"),
  store_slug: z
    .string()
    .trim()
    .toLowerCase()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined))
    .refine(
      (val) =>
        !val ||
        (val.length >= 3 &&
          val.length <= 80 &&
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val)),
      "Store slug must be 3-80 lowercase letters, numbers, or hyphens",
    ),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined))
    .refine(
      (val) => !val || z.string().email().safeParse(val).success,
      "Enter a valid business email address",
    ),
  phone: optionalTrimmed(6, 30, "Phone number"),
  trade_license_number: optionalTrimmed(2, 80, "Trade license number"),
  tax_id: optionalTrimmed(2, 64, "Tax ID (TIN)"),
  vat_number: optionalTrimmed(2, 64, "VAT / BIN number"),
  address_line1: optionalTrimmed(2, 200, "Address line 1"),
  city: optionalTrimmed(2, 80, "City"),
  region: optionalTrimmed(2, 80, "Region / Division"),
  postal_code: optionalTrimmed(2, 20, "Postal code"),
  country_code: z
    .string()
    .trim()
    .toUpperCase()
    .length(2, "Use 2-letter country code (e.g. BD)")
    .default("BD"),
  default_currency_code: z
    .string()
    .trim()
    .toUpperCase()
    .length(3, "Use 3-letter currency code (e.g. BDT)")
    .default("BDT"),
  default_locale: z.enum(["en", "bn"]).default("en"),
  b2b_min_order_value: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : "0.00"))
    .refine(
      (val) => /^\d+(\.\d{1,4})?$/.test(val),
      "Minimum order value must be a valid non-negative number (e.g. 5000.00)",
    ),
  b2b_min_order_currency_code: z
    .string()
    .trim()
    .toUpperCase()
    .length(3)
    .default("BDT"),
  description: optionalTrimmed(1, 2000, "Store description"),
  terms_accepted: z
    .boolean()
    .refine((value) => value === true, "You must accept the Seller Terms"),
});

export type CreateSellerInput = z.infer<typeof createSellerSchema>;

export interface SellerKycFiles {
  trade_license?: File | null;
  tax_certificate?: File | null;
  owner_id?: File | null;
  bank_proof?: File | null;
}

export interface SellerDocumentSummary {
  id: string;
  document_type_code?: string;
  status: string;
  file_name?: string;
  created_at: string;
}

export interface SellerStore {
  id: string;
  legal_name: string;
  store_name: string;
  store_slug: string;
  tax_id: string | null;
  vat_number: string | null;
  trade_license_number: string | null;
  email: string | null;
  phone: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  region: string | null;
  postal_code: string | null;
  country_code: string;
  default_currency_code: string;
  default_locale: string | null;
  timezone: string | null;
  logo_url: string | null;
  banner_url: string | null;
  description: string | null;
  b2b_min_order_value: string;
  b2b_min_order_currency_code: string;
  payout_hold: boolean;
  verification_status: string;
  rejection_reason: string | null;
  approved_at: string | null;
  created_by_user_id: string;
  created_at: string;
  updated_at: string;
  documents?: SellerDocumentSummary[];
}

export interface SellerWithMembership extends SellerStore {
  my_role: string;
  member_status: string;
}

export type SellerVerificationStatus = "pending" | "approved" | "rejected";

export interface ListSellersQuery {
  page?: number;
  limit?: number;
  search?: string;
  verification_status?: SellerVerificationStatus;
  country_code?: string;
  payout_hold?: boolean;
}

export interface SellerVerificationRecord {
  id: string;
  seller_id: string;
  status: string;
  submitted_at: string;
  reviewed_at: string | null;
  review_note: string | null;
}

export const verifySellerSchema = z
  .object({
    decision: z.enum(["approved", "rejected"]),
    payout_hold: z.boolean().optional(),
    review_note: z
      .string()
      .trim()
      .max(500)
      .optional()
      .refine(
        (val) => !val || val.length >= 3,
        "Review note must be at least 3 characters",
      ),
  })
  .superRefine((data, ctx) => {
    if (
      data.decision === "rejected" &&
      (!data.review_note || data.review_note.trim().length < 3)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["review_note"],
        message: "Review note (min 3 characters) is required when rejecting a store",
      });
    }
  });

export type VerifySellerInput = z.infer<typeof verifySellerSchema>;

// --- Extended Seller Portal Schemas (from feat/shakil) ---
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

export const createSellerPayoutMethodSchema = z.object({
  type: z.enum(["bank", "mfs"]),
  provider_name: z.string().trim().min(2, "Provider name is required").max(120),
  account_holder_name: z
    .string()
    .trim()
    .min(2, "Account holder name is required")
    .max(160),
  account_number: z.string().trim().min(4, "Account number is required").max(64),
  branch_name: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(120).optional()),
  bank_name: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(120).optional()),
  iban: z.preprocess(emptyToUndefined, z.string().trim().min(8).max(34).optional()),
  swift_bic: z.preprocess(emptyToUndefined, z.string().trim().min(8).max(11).optional()),
  bank_country_code: z.preprocess(
    emptyToUndefined,
    z.string().trim().toUpperCase().length(2).optional(),
  ),
  account_currency_code: z
    .string()
    .trim()
    .toUpperCase()
    .length(3, "Account currency is required"),
  is_default: z.boolean().default(false),
});

export type CreateSellerPayoutMethodInput = z.infer<
  typeof createSellerPayoutMethodSchema
>;

export const updateSellerPayoutMethodSchema = z.object({
  type: z.enum(["bank", "mfs"]).optional(),
  provider_name: z.string().trim().min(2).max(120).optional(),
  account_holder_name: z.string().trim().min(2).max(160).optional(),
  account_number: z.preprocess(
    emptyToUndefined,
    z.string().trim().min(4).max(64).optional(),
  ),
  branch_name: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(120).nullable().optional()),
  bank_name: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(120).nullable().optional()),
  iban: z.preprocess(emptyToUndefined, z.string().trim().min(8).max(34).nullable().optional()),
  swift_bic: z.preprocess(emptyToUndefined, z.string().trim().min(8).max(11).nullable().optional()),
  bank_country_code: z.preprocess(
    emptyToUndefined,
    z.string().trim().toUpperCase().length(2).nullable().optional(),
  ),
  account_currency_code: z.string().trim().toUpperCase().length(3).optional(),
  is_default: z.boolean().optional(),
});

export type UpdateSellerPayoutMethodInput = z.infer<
  typeof updateSellerPayoutMethodSchema
>;

export const createSellerPolicySchema = z.object({
  type: z.enum(["return", "shipping", "warranty", "b2b_terms"]),
  content: z
    .string()
    .trim()
    .min(10, "Policy content must be at least 10 characters")
    .max(10000),
  return_window_days: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number().int().min(0).max(365).optional(),
  ),
});

export type CreateSellerPolicyInput = z.infer<typeof createSellerPolicySchema>;

export const createSellerTaxRegistrationSchema = z.object({
  country_code: z.string().trim().toUpperCase().length(2, "Country is required"),
  tax_type: z.string().trim().toUpperCase().min(2).max(20).default("VAT"),
  tax_id: z.string().trim().min(2, "Tax ID is required").max(64),
  is_primary: z.boolean().default(false),
  expires_on: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Expiry date must be YYYY-MM-DD")
      .optional(),
  ),
});

export type CreateSellerTaxRegistrationInput = z.infer<
  typeof createSellerTaxRegistrationSchema
>;

export const updateSellerTaxRegistrationSchema = z.object({
  country_code: z.string().trim().toUpperCase().length(2).optional(),
  tax_type: z.string().trim().toUpperCase().min(2).max(20).optional(),
  tax_id: z.string().trim().min(2).max(64).optional(),
  is_primary: z.boolean().optional(),
  expires_on: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Expiry date must be YYYY-MM-DD")
    .nullable()
    .optional(),
});

export type UpdateSellerTaxRegistrationInput = z.infer<
  typeof updateSellerTaxRegistrationSchema
>;

export const createWarehouseSchema = z.object({
  name: z.string().trim().min(2, "Warehouse name is required").max(120),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(2, "Warehouse code is required")
    .max(40)
    .regex(/^[A-Z0-9_-]+$/, "Code must be uppercase alphanumeric, hyphen, or underscore"),
  phone: z.preprocess(emptyToUndefined, z.string().trim().min(5).max(30).optional()),
  line1: z.string().trim().min(2, "Address line 1 is required").max(200),
  line2: z.preprocess(emptyToUndefined, z.string().trim().max(200).optional()),
  city: z.string().trim().min(2, "City is required").max(80),
  region: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(80).optional()),
  postal_code: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(20).optional()),
  country_code: z.string().trim().toUpperCase().length(2, "Country is required"),
  is_default: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export type CreateWarehouseInput = z.infer<typeof createWarehouseSchema>;

export const updateWarehouseSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(2)
    .max(40)
    .regex(/^[A-Z0-9_-]+$/, "Code must be uppercase alphanumeric, hyphen, or underscore")
    .optional(),
  phone: z.string().trim().min(5).max(30).nullable().optional(),
  line1: z.string().trim().min(2).max(200).optional(),
  line2: z.string().trim().max(200).nullable().optional(),
  city: z.string().trim().min(2).max(80).optional(),
  region: z.string().trim().min(2).max(80).nullable().optional(),
  postal_code: z.string().trim().min(2).max(20).nullable().optional(),
  country_code: z.string().trim().toUpperCase().length(2).optional(),
  is_default: z.boolean().optional(),
  is_active: z.boolean().optional(),
});

export type UpdateWarehouseInput = z.infer<typeof updateWarehouseSchema>;

export const createSupplierSchema = z.object({
  name: z.string().trim().min(2, "Supplier name is required").max(160),
  contact_name: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(120).optional()),
  email: z.preprocess(emptyToUndefined, z.email("Invalid email").trim().toLowerCase().optional()),
  phone: z.preprocess(emptyToUndefined, z.string().trim().min(5).max(30).optional()),
  address: z.preprocess(emptyToUndefined, z.string().trim().max(300).optional()),
  country_code: z.string().trim().toUpperCase().length(2, "Country is required"),
  region: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(80).optional()),
  tax_id: z.preprocess(emptyToUndefined, z.string().trim().min(2).max(64).optional()),
  is_active: z.boolean().default(true),
});

export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;

export const updateSupplierSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  contact_name: z.string().trim().min(2).max(120).nullable().optional(),
  email: z.email("Invalid email").trim().toLowerCase().nullable().optional(),
  phone: z.string().trim().min(5).max(30).nullable().optional(),
  address: z.string().trim().max(300).nullable().optional(),
  country_code: z.string().trim().toUpperCase().length(2).optional(),
  region: z.string().trim().min(2).max(80).nullable().optional(),
  tax_id: z.string().trim().min(2).max(64).nullable().optional(),
  is_active: z.boolean().optional(),
});

export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;
