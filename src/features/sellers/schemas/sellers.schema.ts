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
    review_note: z.string().trim().max(500).optional(),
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
