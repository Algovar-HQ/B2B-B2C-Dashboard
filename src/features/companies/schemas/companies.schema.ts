import { z } from "zod";
import type { DocumentRecord } from "@/features/documents/schemas/documents.schema";

export type CompanyVerificationStatus = "pending" | "verified" | "rejected";

export interface CompanyRecord {
  id: string;
  legal_name: string;
  trading_name: string | null;
  tax_id: string | null;
  vat_number: string | null;
  trade_license_number: string | null;
  email: string | null;
  phone: string | null;
  country_code: string;
  default_currency_code: string;
  default_locale: string | null;
  timezone: string | null;
  is_tax_exempt: boolean;
  tax_exempt_reference: string | null;
  tax_exempt_until: string | null;
  verification_status: CompanyVerificationStatus | string;
  rejection_reason: string | null;
  verified_at: string | null;
  created_by_user_id: string;
  created_at: string;
  updated_at: string;
  documents?: DocumentRecord[];
}

export interface ListCompaniesQuery {
  page?: number;
  limit?: number;
  search?: string;
  verification_status?: CompanyVerificationStatus;
  country_code?: string;
  is_tax_exempt?: boolean;
}

export const verifyCompanySchema = z
  .object({
    decision: z.enum(["verified", "rejected"]),
    is_tax_exempt: z.boolean().optional(),
    tax_exempt_reference: z
      .string()
      .trim()
      .max(120, "Tax exempt reference must be at most 120 characters")
      .nullable()
      .optional()
      .refine(
        (val) => !val || val.length >= 2,
        "Tax exempt reference must be at least 2 characters",
      ),
    tax_exempt_until: z
      .string()
      .trim()
      .nullable()
      .optional()
      .refine(
        (val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val),
        "Tax exempt expiry must be in YYYY-MM-DD format",
      ),
    rejection_reason: z.string().trim().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.decision === "rejected" &&
      (!data.rejection_reason || data.rejection_reason.trim().length < 3)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["rejection_reason"],
        message: "Rejection reason (min 3 characters) is required when rejecting",
      });
    }
  });

export type VerifyCompanyInput = z.infer<typeof verifyCompanySchema>;
