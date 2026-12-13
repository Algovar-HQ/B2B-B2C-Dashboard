import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import type { PaginatedResponse } from "@/types/api";
import type {
  CreateSellerInput,
  ListSellersQuery,
  SellerKycFiles,
  SellerStore,
  SellerVerificationRecord,
  SellerWithMembership,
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
