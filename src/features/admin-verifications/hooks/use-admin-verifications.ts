"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminVerificationsApi } from "@/features/admin-verifications/api/admin-verifications.api";
import { queryKeys } from "@/lib/api/query-keys";

export function useAdminCompaniesQueue(params?: {
  verification_status?: string;
  country_code?: string;
  search?: string;
  page?: number;
  page_size?: number;
}) {
  return useQuery({
    queryKey: queryKeys.admin.companiesQueue(params as Record<string, unknown>),
    queryFn: () => adminVerificationsApi.listCompanies(params),
  });
}

export function useVerifyCompany() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminVerificationsApi.verifyCompany>[1];
    }) => adminVerificationsApi.verifyCompany(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.all }),
  });
}

export function useAdminSellersQueue(params?: {
  verification_status?: string;
  country_code?: string;
  search?: string;
  page?: number;
  page_size?: number;
}) {
  return useQuery({
    queryKey: queryKeys.admin.sellersQueue(params as Record<string, unknown>),
    queryFn: () => adminVerificationsApi.listSellers(params),
  });
}

export function useSellerVerificationsHistory(sellerId: string | null) {
  return useQuery({
    queryKey: queryKeys.sellers.verifications(sellerId ?? "none"),
    queryFn: () => adminVerificationsApi.listSellerVerifications(sellerId!),
    enabled: Boolean(sellerId),
  });
}

export function useVerifySeller() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminVerificationsApi.verifySeller>[1];
    }) => adminVerificationsApi.verifySeller(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.all });
      qc.invalidateQueries({ queryKey: queryKeys.sellers.all });
    },
  });
}

export function useAdminDocumentsQueue(params?: {
  status?: string;
  document_type_code?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: queryKeys.documents.list(params as Record<string, unknown>),
    queryFn: () => adminVerificationsApi.listDocuments(params),
  });
}

export function useReviewDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminVerificationsApi.reviewDocument>[1];
    }) => adminVerificationsApi.reviewDocument(id, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: queryKeys.documents.all }),
  });
}

export function useAdminTaxRegistrations(params?: {
  status?: string;
  owner_type?: string;
  country_code?: string;
  tax_type?: string;
  search?: string;
  page?: number;
  page_size?: number;
}) {
  return useQuery({
    queryKey: queryKeys.admin.taxRegistrations(params as Record<string, unknown>),
    queryFn: () => adminVerificationsApi.listTaxRegistrations(params),
  });
}

export function useVerifyTaxRegistration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminVerificationsApi.verifyTaxRegistration>[1];
    }) => adminVerificationsApi.verifyTaxRegistration(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.all }),
  });
}
