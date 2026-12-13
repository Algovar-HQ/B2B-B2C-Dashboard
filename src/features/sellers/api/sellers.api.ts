import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { queryKeys } from "@/lib/api/query-keys";
import type {
  CreateSellerInput,
  CreateSellerInvitationInput,
  UpdateSellerInput,
  UpdateSellerMemberInput,
} from "@/features/sellers/schemas/sellers.schema";

export interface SellerDocumentDto {
  id: string;
  entity_type: string;
  entity_id: string;
  document_type_code: string;
  original_filename: string;
  mime_type: string;
  size_bytes: number;
  status: string;
  rejection_reason?: string | null;
  created_at: string;
}

export interface DocumentTypeDto {
  code: string;
  name: string;
  entity_type: string;
  country_code: string | null;
  is_required: boolean;
  is_active: boolean;
}

export interface SellerDto {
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
  documents?: SellerDocumentDto[];
}

export interface SellerWithMembershipDto extends SellerDto {
  my_role: string;
  member_status: string;
}

export interface SellerVerificationDto {
  id: string;
  seller_id: string;
  status: string;
  submitted_at: string;
  reviewed_at: string | null;
  review_note: string | null;
}

export interface SellerMemberDto {
  id: string;
  seller_id: string;
  user_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role_code: string;
  role_name: string;
  status: string;
  created_at: string;
}

export interface SellerInvitationDto {
  id: string;
  seller_id: string;
  email: string;
  role_code: string;
  role_name: string;
  status: string;
  expires_at: string;
  accepted_at: string | null;
  created_at: string;
}

export interface CreateSellerFiles {
  trade_license?: File | null;
  tax_certificate?: File | null;
  owner_id?: File | null;
  bank_proof?: File | null;
}

export async function fetchMySeller(): Promise<SellerWithMembershipDto | null> {
  try {
    return await apiRequest<SellerWithMembershipDto>("/sellers/mine");
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 404) {
      return null;
    }
    throw err;
  }
}

export function useMySellerQuery() {
  return useQuery({
    queryKey: queryKeys.sellers.mine(),
    queryFn: fetchMySeller,
  });
}

export function useCreateSellerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { input: CreateSellerInput; files?: CreateSellerFiles }) => {
      const formData = new FormData();
      for (const [key, value] of Object.entries(payload.input)) {
        if (value !== undefined && value !== null && value !== "") {
          formData.append(key, String(value));
        }
      }
      if (payload.files) {
        const fileEntries = Object.entries(payload.files) as Array<
          [keyof CreateSellerFiles, File | null | undefined]
        >;
        for (const [field, file] of fileEntries) {
          if (file) {
            formData.append(field, file);
          }
        }
      }
      return apiRequest<SellerDto>("/sellers", {
        method: "POST",
        body: formData,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.sellers.mine() });
    },
  });
}

export function useUpdateSellerMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateSellerInput) =>
      apiRequest<SellerDto>(`/sellers/${sellerId}`, {
        method: "PATCH",
        body: input,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.sellers.mine() });
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.detail(sellerId) });
      }
    },
  });
}

export function useSellerVerificationsQuery(sellerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sellers.verifications(sellerId ?? ""),
    queryFn: () =>
      apiRequest<SellerVerificationDto[]>(`/sellers/${sellerId}/verifications`),
    enabled: Boolean(sellerId),
  });
}

export function useSubmitSellerVerificationMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiRequest<SellerVerificationDto>(`/sellers/${sellerId}/verifications`, {
        method: "POST",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.sellers.mine() });
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.verifications(sellerId) });
      }
    },
  });
}

export function useSellerMembersQuery(sellerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sellers.members(sellerId ?? ""),
    queryFn: () => apiRequest<SellerMemberDto[]>(`/sellers/${sellerId}/members`),
    enabled: Boolean(sellerId),
  });
}

export function useUpdateSellerMemberMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      memberId,
      input,
    }: {
      memberId: string;
      input: UpdateSellerMemberInput;
    }) =>
      apiRequest<SellerMemberDto>(`/sellers/${sellerId}/members/${memberId}`, {
        method: "PATCH",
        body: input,
      }),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.members(sellerId) });
      }
    },
  });
}

export function useRemoveSellerMemberMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) =>
      apiRequest<{ message: string }>(`/sellers/${sellerId}/members/${memberId}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.members(sellerId) });
      }
    },
  });
}

export function useSellerInvitationsQuery(sellerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sellers.invitations(sellerId ?? ""),
    queryFn: () =>
      apiRequest<SellerInvitationDto[]>(`/sellers/${sellerId}/invitations`),
    enabled: Boolean(sellerId),
  });
}

export function useCreateSellerInvitationMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSellerInvitationInput) =>
      apiRequest<SellerInvitationDto>(`/sellers/${sellerId}/invitations`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.invitations(sellerId) });
      }
    },
  });
}

export function useRevokeSellerInvitationMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) =>
      apiRequest<{ message: string }>(
        `/sellers/${sellerId}/invitations/${invitationId}`,
        { method: "DELETE" },
      ),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.invitations(sellerId) });
      }
    },
  });
}

export function useDocumentTypesQuery(entityType = "seller") {
  return useQuery({
    queryKey: queryKeys.documents.types(),
    queryFn: () =>
      apiRequest<DocumentTypeDto[]>("/documents/types", {
        query: { entity_type: entityType },
      }),
  });
}

export function useSellerDocumentsQuery(sellerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.documents.list({ entity_type: "seller", entity_id: sellerId }),
    queryFn: () =>
      apiRequest<{ items: SellerDocumentDto[] } | SellerDocumentDto[]>("/documents", {
        query: { entity_type: "seller", entity_id: sellerId },
      }),
    enabled: Boolean(sellerId),
  });
}

export function useUploadSellerDocumentMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { document_type_code: string; file: File }) => {
      const formData = new FormData();
      formData.append("entity_type", "seller");
      formData.append("entity_id", sellerId ?? "");
      formData.append("document_type_code", payload.document_type_code);
      formData.append("file", payload.file);
      return apiRequest<SellerDocumentDto>("/documents", {
        method: "POST",
        body: formData,
      });
    },
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({
          queryKey: queryKeys.documents.list({ entity_type: "seller", entity_id: sellerId }),
        });
      }
    },
  });
}
