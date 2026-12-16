import { z } from "zod";

export const reviewDocumentSchema = z
  .object({
    decision: z.enum(["approved", "rejected"]),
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
        message: "Review note (min 3 characters) is required when rejecting",
      });
    }
  });

export type ReviewDocumentInput = z.infer<typeof reviewDocumentSchema>;

export interface DocumentTypeRecord {
  code: string;
  name: string;
  applies_to: "user" | "seller" | "company" | "product" | string;
  country_code: string | null;
  is_required: boolean;
  has_expiry: boolean;
  is_active: boolean;
}

export interface DocumentRecord {
  id: string;
  document_type_code: string;
  seller_id: string | null;
  company_id: string | null;
  user_id: string | null;
  product_id: string | null;
  status: "pending" | "approved" | "rejected" | string;
  reference_number: string | null;
  file_name: string;
  mime_type: string;
  size_bytes: string;
  checksum_sha256: string;
  issued_on: string | null;
  expires_on: string | null;
  reviewed_by_user_id: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  replaces_document_id: string | null;
  uploaded_by_user_id: string;
  download_path: string;
  created_at: string;
  updated_at: string;
}

export interface ListDocumentsQuery {
  seller_id?: string;
  company_id?: string;
  user_id?: string;
  product_id?: string;
  document_type_code?: string;
  status?: "pending" | "approved" | "rejected";
  page?: number;
  limit?: number;
}
