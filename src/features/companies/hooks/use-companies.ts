"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import { companiesApi } from "@/features/companies/api/companies.api";
import type {
  ListCompaniesQuery,
  VerifyCompanyInput,
} from "@/features/companies/schemas/companies.schema";

export function useCompaniesList(query: ListCompaniesQuery, enabled = true) {
  return useQuery({
    queryKey: queryKeys.companies.list({ ...query }),
    queryFn: () => companiesApi.listCompanies(query),
    enabled,
    placeholderData: (previous) => previous,
  });
}

export function useCompanyDetail(id: string | null) {
  return useQuery({
    queryKey: queryKeys.companies.detail(id ?? ""),
    queryFn: () => companiesApi.getCompany(id!),
    enabled: Boolean(id),
  });
}

export function useVerifyCompany() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: VerifyCompanyInput;
    }) => companiesApi.verifyCompany(id, payload),
    onSuccess: async (updated) => {
      queryClient.setQueryData(queryKeys.companies.detail(updated.id), updated);
      await queryClient.invalidateQueries({ queryKey: queryKeys.companies.all });
    },
  });
}
