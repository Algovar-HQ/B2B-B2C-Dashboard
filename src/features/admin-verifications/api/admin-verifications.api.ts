import { apiRequest } from "@/lib/api/client";
import { env } from "@/lib/env";
import { tokenStorage } from "@/lib/auth/token-storage";

export type VerificationStatus = "pending" | "approved" | "rejected";
export type TaxRegistrationStatus = "pending" | "verified" | "rejected";

export interface VerificationOwnerSummary {
  id: string;
  full_name: string;
  email: string | null;
}

export interface AdminCompanyQueueItem {
  id: string;
  legal_name: string;
  trading_name: string | null;
  trade_license_number: string | null;
  tax_id: string | null;
  vat_number: string | null;
  email: string | null;
  phone: string | null;
  country_code: string;
  default_currency_code: string;
  is_tax_exempt: boolean;
  verification_status: VerificationStatus;
  rejection_reason: string | null;
  verified_at: string | null;
  documents_count: number;
  tax_registrations_count: number;
  created_by: VerificationOwnerSummary;
  created_at: string;
  updated_at: string;
}

export interface AdminSellerQueueItem {
  id: string;
  store_name: string;
  store_slug: string;
  legal_name: string;
  tax_id: string | null;
  vat_number: string | null;
  trade_license_number: string | null;
  email: string | null;
  phone: string | null;
  country_code: string;
  default_currency_code: string;
  payout_hold: boolean;
  verification_status: VerificationStatus;
  rejection_reason: string | null;
  approved_at: string | null;
  documents_count: number;
  verifications_count: number;
  tax_registrations_count: number;
  created_by: VerificationOwnerSummary;
  created_at: string;
  updated_at: string;
}

export interface SellerVerificationHistoryItem {
  id: string;
  seller_id: string;
  status: string;
  submitted_by_user_id: string;
  reviewed_by_user_id: string | null;
  review_note: string | null;
  submitted_at: string;
  reviewed_at: string | null;
}

export interface AdminDocumentItem {
  id: string;
  document_type_code: string;
  owner_type: string;
  seller_id?: string | null;
  company_id?: string | null;
  user_id?: string | null;
  status: "pending" | "approved" | "rejected";
  reference_number: string | null;
  file_name: string;
  mime_type: string;
  size_bytes: string;
  issued_on: string | null;
  expires_on: string | null;
  reviewed_by_user_id: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  download_path: string;
  created_at: string;
  updated_at: string;
}

export interface AdminTaxRegistrationItem {
  id: string;
  owner_type: "company" | "seller";
  company_id: string | null;
  seller_id: string | null;
  owner_name: string;
  country_code: string;
  country_name: string;
  tax_type: string;
  tax_id: string;
  is_primary: boolean;
  status: TaxRegistrationStatus;
  rejection_reason: string | null;
  verified_at: string | null;
  expires_on: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedQueue<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface PaginatedDocuments {
  items: AdminDocumentItem[];
  meta: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export const adminVerificationsApi = {
  listCompanies: (params?: {
    verification_status?: string;
    country_code?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }) =>
    apiRequest<PaginatedQueue<AdminCompanyQueueItem>>("/admin/companies", {
      query: params,
    }),

  verifyCompany: (
    id: string,
    payload: {
      decision: "verified" | "rejected";
      is_tax_exempt?: boolean;
      tax_exempt_reference?: string | null;
      tax_exempt_until?: string | null;
      rejection_reason?: string;
    },
  ) =>
    apiRequest<unknown>(`/companies/${id}/verify`, {
      method: "PATCH",
      body: payload,
    }),

  listSellers: (params?: {
    verification_status?: string;
    country_code?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }) =>
    apiRequest<PaginatedQueue<AdminSellerQueueItem>>("/admin/sellers", {
      query: params,
    }),

  listSellerVerifications: (sellerId: string) =>
    apiRequest<SellerVerificationHistoryItem[]>(
      `/sellers/${sellerId}/verifications`,
    ),

  verifySeller: (
    id: string,
    payload: {
      decision: "approved" | "rejected";
      payout_hold?: boolean;
      review_note?: string;
    },
  ) =>
    apiRequest<unknown>(`/sellers/${id}/verify`, {
      method: "PATCH",
      body: payload,
    }),

  listDocuments: (params?: {
    status?: string;
    document_type_code?: string;
    page?: number;
    limit?: number;
  }) =>
    apiRequest<PaginatedDocuments>("/documents", {
      query: params,
    }),

  reviewDocument: (
    id: string,
    payload: { decision: "approved" | "rejected"; review_note?: string },
  ) =>
    apiRequest<AdminDocumentItem>(`/documents/${id}/review`, {
      method: "PATCH",
      body: payload,
    }),

  downloadDocumentBlob: async (id: string): Promise<Blob> => {
    const token = tokenStorage.getAccessToken();
    const res = await fetch(`${env.NEXT_PUBLIC_API_URL}/documents/${id}/download`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      credentials: "include",
    });
    if (!res.ok) {
      throw new Error(`Failed to download document (${res.status})`);
    }
    return res.blob();
  },

  listTaxRegistrations: (params?: {
    status?: string;
    owner_type?: string;
    country_code?: string;
    tax_type?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }) =>
    apiRequest<PaginatedQueue<AdminTaxRegistrationItem>>(
      "/admin/tax-registrations",
      { query: params },
    ),

  verifyTaxRegistration: (
    id: string,
    payload: {
      status: "verified" | "rejected";
      rejection_reason?: string | null;
    },
  ) =>
    apiRequest<AdminTaxRegistrationItem>(
      `/admin/tax-registrations/${id}/verify`,
      { method: "PATCH", body: payload },
    ),
};
