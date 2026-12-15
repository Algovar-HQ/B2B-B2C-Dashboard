import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { queryKeys } from "@/lib/api/query-keys";
import type { PaginatedResponse } from "@/types/api";
import type {
  CreateSellerInput,
  CreateSellerInvitationInput,
  CreateSellerPayoutMethodInput,
  CreateSellerPolicyInput,
  CreateSellerTaxRegistrationInput,
  CreateSupplierInput,
  CreateWarehouseInput,
  ListSellersQuery,
  SellerKycFiles,
  SellerStore,
  SellerVerificationRecord,
  SellerWithMembership,
  UpdateSellerInput,
  UpdateSellerMemberInput,
  UpdateSellerPayoutMethodInput,
  UpdateSellerTaxRegistrationInput,
  UpdateSupplierInput,
  UpdateWarehouseInput,
  VerifySellerInput,
} from "@/features/sellers/schemas/sellers.schema";

export const sellersApi = {
  listSellers(
    query: ListSellersQuery = {},
  ): Promise<PaginatedResponse<SellerStore>> {
    return apiRequest<PaginatedResponse<SellerStore>>("/sellers", {
      method: "GET",
      query: { ...query },
    });
  },

  getSeller(id: string): Promise<SellerStore> {
    return apiRequest<SellerStore>(`/sellers/${encodeURIComponent(id)}`, {
      method: "GET",
    });
  },

  getSellerVerifications(id: string): Promise<SellerVerificationRecord[]> {
    return apiRequest<SellerVerificationRecord[]>(
      `/sellers/${encodeURIComponent(id)}/verifications`,
      {
        method: "GET",
      },
    );
  },

  verifySeller(id: string, payload: VerifySellerInput): Promise<SellerStore> {
    return apiRequest<SellerStore>(`/sellers/${encodeURIComponent(id)}/verify`, {
      method: "PATCH",
      body: payload,
    });
  },

  async getMySeller(): Promise<SellerWithMembership | null> {
    try {
      return await apiRequest<SellerWithMembership>("/sellers/mine", {
        method: "GET",
      });
    } catch (error) {
      if (error instanceof ApiError && error.statusCode === 404) {
        return null;
      }
      throw error;
    }
  },

  async createSeller(
    payload: CreateSellerInput,
    files?: SellerKycFiles,
  ): Promise<SellerStore> {
    const hasFiles = Boolean(
      files?.trade_license ||
        files?.tax_certificate ||
        files?.owner_id ||
        files?.bank_proof,
    );

    if (!hasFiles) {
      return apiRequest<SellerStore>("/sellers", {
        method: "POST",
        body: payload,
      });
    }

    const formData = new FormData();
    for (const [key, value] of Object.entries(payload)) {
      if (value !== undefined && value !== null && value !== "") {
        formData.append(key, String(value));
      }
    }

    if (files?.trade_license) {
      formData.append("trade_license", files.trade_license);
    }
    if (files?.tax_certificate) {
      formData.append("tax_certificate", files.tax_certificate);
    }
    if (files?.owner_id) {
      formData.append("owner_id", files.owner_id);
    }
    if (files?.bank_proof) {
      formData.append("bank_proof", files.bank_proof);
    }

    return apiRequest<SellerStore>("/sellers", {
      method: "POST",
      body: formData,
      timeoutMs: 45_000,
    });
  },
};

// --- Extended Seller Portal APIs & Hooks (from feat/shakil) ---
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

export interface SellerPayoutMethodDto {
  id: string;
  seller_id: string;
  type: "bank" | "mfs" | string;
  provider_name: string;
  account_holder_name: string;
  account_last4: string;
  branch_name: string | null;
  bank_name: string | null;
  iban: string | null;
  swift_bic: string | null;
  bank_country_code: string | null;
  account_currency_code: string;
  is_default: boolean;
  verified_at: string | null;
  created_at: string;
}

export interface SellerPolicyDto {
  id: string;
  seller_id: string;
  type: string;
  version: number;
  content: string;
  return_window_days: number | null;
  effective_from: string;
  created_at: string;
}

export interface SellerTaxRegistrationDto {
  id: string;
  seller_id: string;
  country_code: string;
  tax_type: string;
  tax_id: string;
  is_primary: boolean;
  status: string;
  rejection_reason: string | null;
  verified_at: string | null;
  expires_on: string | null;
  created_at: string;
  updated_at: string;
}

export interface WarehouseDto {
  id: string;
  seller_id: string;
  name: string;
  code: string;
  phone: string | null;
  line1: string;
  line2: string | null;
  city: string;
  region: string | null;
  postal_code: string | null;
  country_code: string;
  is_default: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SupplierDto {
  id: string;
  seller_id: string;
  name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  country_code: string;
  region: string | null;
  tax_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaginatedSellerList<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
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

export function useSellerPayoutMethodsQuery(sellerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sellers.payoutMethods(sellerId ?? ""),
    queryFn: () =>
      apiRequest<SellerPayoutMethodDto[]>(`/sellers/${sellerId}/payout-methods`),
    enabled: Boolean(sellerId),
  });
}

export function useAddSellerPayoutMethodMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSellerPayoutMethodInput) =>
      apiRequest<SellerPayoutMethodDto>(`/sellers/${sellerId}/payout-methods`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.payoutMethods(sellerId) });
      }
    },
  });
}

export function useUpdateSellerPayoutMethodMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      methodId,
      input,
    }: {
      methodId: string;
      input: UpdateSellerPayoutMethodInput;
    }) =>
      apiRequest<SellerPayoutMethodDto>(
        `/sellers/${sellerId}/payout-methods/${methodId}`,
        { method: "PATCH", body: input },
      ),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.payoutMethods(sellerId) });
      }
    },
  });
}

export function useSetDefaultSellerPayoutMethodMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (methodId: string) =>
      apiRequest<SellerPayoutMethodDto>(
        `/sellers/${sellerId}/payout-methods/${methodId}/default`,
        { method: "POST" },
      ),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.payoutMethods(sellerId) });
      }
    },
  });
}

export function useDeleteSellerPayoutMethodMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (methodId: string) =>
      apiRequest<{ message: string }>(
        `/sellers/${sellerId}/payout-methods/${methodId}`,
        { method: "DELETE" },
      ),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.payoutMethods(sellerId) });
      }
    },
  });
}

export function useSellerPoliciesQuery(sellerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sellers.policies(sellerId ?? ""),
    queryFn: () => apiRequest<SellerPolicyDto[]>(`/sellers/${sellerId}/policies`),
    enabled: Boolean(sellerId),
  });
}

export function useCreateSellerPolicyMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSellerPolicyInput) =>
      apiRequest<SellerPolicyDto>(`/sellers/${sellerId}/policies`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.policies(sellerId) });
      }
    },
  });
}

export function useSellerTaxRegistrationsQuery(sellerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sellers.taxRegistrations(sellerId ?? ""),
    queryFn: () =>
      apiRequest<SellerTaxRegistrationDto[]>(
        `/sellers/${sellerId}/tax-registrations`,
      ),
    enabled: Boolean(sellerId),
  });
}

export function useCreateSellerTaxRegistrationMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSellerTaxRegistrationInput) =>
      apiRequest<SellerTaxRegistrationDto>(
        `/sellers/${sellerId}/tax-registrations`,
        { method: "POST", body: input },
      ),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({
          queryKey: queryKeys.sellers.taxRegistrations(sellerId),
        });
      }
    },
  });
}

export function useUpdateSellerTaxRegistrationMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      registrationId,
      input,
    }: {
      registrationId: string;
      input: UpdateSellerTaxRegistrationInput;
    }) =>
      apiRequest<SellerTaxRegistrationDto>(
        `/sellers/${sellerId}/tax-registrations/${registrationId}`,
        { method: "PATCH", body: input },
      ),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({
          queryKey: queryKeys.sellers.taxRegistrations(sellerId),
        });
      }
    },
  });
}

export function useDeleteSellerTaxRegistrationMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (registrationId: string) =>
      apiRequest<{ message: string }>(
        `/sellers/${sellerId}/tax-registrations/${registrationId}`,
        { method: "DELETE" },
      ),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({
          queryKey: queryKeys.sellers.taxRegistrations(sellerId),
        });
      }
    },
  });
}

export function useSellerWarehousesQuery(
  sellerId: string | undefined,
  params: { page?: number; limit?: number; search?: string } = {},
) {
  return useQuery({
    queryKey: queryKeys.sellers.warehouses(sellerId ?? "", params),
    queryFn: () =>
      apiRequest<PaginatedSellerList<WarehouseDto>>(
        `/sellers/${sellerId}/warehouses`,
        { query: params },
      ),
    enabled: Boolean(sellerId),
  });
}

export function useCreateWarehouseMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateWarehouseInput) =>
      apiRequest<WarehouseDto>(`/sellers/${sellerId}/warehouses`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.warehouses(sellerId) });
      }
    },
  });
}

export function useUpdateWarehouseMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      warehouseId,
      input,
    }: {
      warehouseId: string;
      input: UpdateWarehouseInput;
    }) =>
      apiRequest<WarehouseDto>(`/sellers/${sellerId}/warehouses/${warehouseId}`, {
        method: "PATCH",
        body: input,
      }),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.warehouses(sellerId) });
      }
    },
  });
}

export function useSetDefaultWarehouseMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (warehouseId: string) =>
      apiRequest<WarehouseDto>(
        `/sellers/${sellerId}/warehouses/${warehouseId}/default`,
        { method: "POST" },
      ),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.warehouses(sellerId) });
      }
    },
  });
}

export function useDeleteWarehouseMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (warehouseId: string) =>
      apiRequest<{ message: string }>(
        `/sellers/${sellerId}/warehouses/${warehouseId}`,
        { method: "DELETE" },
      ),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.warehouses(sellerId) });
      }
    },
  });
}

export function useSellerSuppliersQuery(
  sellerId: string | undefined,
  params: { page?: number; limit?: number; search?: string } = {},
) {
  return useQuery({
    queryKey: queryKeys.sellers.suppliers(sellerId ?? "", params),
    queryFn: () =>
      apiRequest<PaginatedSellerList<SupplierDto>>(
        `/sellers/${sellerId}/suppliers`,
        { query: params },
      ),
    enabled: Boolean(sellerId),
  });
}

export function useCreateSupplierMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSupplierInput) =>
      apiRequest<SupplierDto>(`/sellers/${sellerId}/suppliers`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.suppliers(sellerId) });
      }
    },
  });
}

export function useUpdateSupplierMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      supplierId,
      input,
    }: {
      supplierId: string;
      input: UpdateSupplierInput;
    }) =>
      apiRequest<SupplierDto>(`/sellers/${sellerId}/suppliers/${supplierId}`, {
        method: "PATCH",
        body: input,
      }),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.suppliers(sellerId) });
      }
    },
  });
}

export function useDeleteSupplierMutation(sellerId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (supplierId: string) =>
      apiRequest<{ message: string }>(
        `/sellers/${sellerId}/suppliers/${supplierId}`,
        { method: "DELETE" },
      ),
    onSuccess: () => {
      if (sellerId) {
        qc.invalidateQueries({ queryKey: queryKeys.sellers.suppliers(sellerId) });
      }
    },
  });
}
