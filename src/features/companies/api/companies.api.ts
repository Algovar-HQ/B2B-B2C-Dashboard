import { apiRequest } from "@/lib/api/client";
import type { PaginatedResponse } from "@/types/api";
import type {
  CompanyRecord,
  ListCompaniesQuery,
  VerifyCompanyInput,
} from "@/features/companies/schemas/companies.schema";

export const companiesApi = {
  listCompanies(
    query: ListCompaniesQuery = {},
  ): Promise<PaginatedResponse<CompanyRecord>> {
    return apiRequest<PaginatedResponse<CompanyRecord>>("/companies", {
      method: "GET",
      query: { ...query },
    });
  },

  getCompany(id: string): Promise<CompanyRecord> {
    return apiRequest<CompanyRecord>(`/companies/${encodeURIComponent(id)}`, {
      method: "GET",
    });
  },

  verifyCompany(
    id: string,
    payload: VerifyCompanyInput,
  ): Promise<CompanyRecord> {
    return apiRequest<CompanyRecord>(
      `/companies/${encodeURIComponent(id)}/verify`,
      {
        method: "PATCH",
        body: payload,
      },
    );
  },
};
