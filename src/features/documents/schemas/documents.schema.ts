import { z } from "zod";

export const reviewDocumentSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  rejection_reason: z.string().trim().optional(),
});

export type ReviewDocumentInput = z.infer<typeof reviewDocumentSchema>;

export interface DocumentRecord {
  id: string;
  document_type_code: string;
  seller_id: string | null;
  company_id: string | null;
  user_id: string | null;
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
  document_type_code?: string;
  status?: "pending" | "approved" | "rejected";
  page?: number;
  limit?: number;
}
