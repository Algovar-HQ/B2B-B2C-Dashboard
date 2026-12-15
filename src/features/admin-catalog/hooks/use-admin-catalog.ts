"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import {
  adminCatalogApi,
  type ListingStatus,
  type QuestionStatus,
  type ReviewStatus,
} from "@/features/admin-catalog/api/admin-catalog.api";

export function useAdminListings(params?: {
  page?: number;
  page_size?: number;
  search?: string;
  status?: ListingStatus;
}) {
  return useQuery({
    queryKey: queryKeys.admin.listings(params as Record<string, unknown>),
    queryFn: () => adminCatalogApi.listListings(params),
  });
}

export function useReviewListing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminCatalogApi.reviewListing>[1];
    }) => adminCatalogApi.reviewListing(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.listings() }),
  });
}

export function useAdminQuestions(params?: {
  page?: number;
  page_size?: number;
  search?: string;
  status?: QuestionStatus;
}) {
  return useQuery({
    queryKey: queryKeys.admin.questions(params as Record<string, unknown>),
    queryFn: () => adminCatalogApi.listQuestions(params),
  });
}

export function useModerateQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminCatalogApi.moderateQuestion>[1];
    }) => adminCatalogApi.moderateQuestion(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.questions() }),
  });
}

export function useAdminReviews(params?: {
  page?: number;
  page_size?: number;
  search?: string;
  status?: ReviewStatus;
  rating?: number;
}) {
  return useQuery({
    queryKey: queryKeys.admin.reviews(params as Record<string, unknown>),
    queryFn: () => adminCatalogApi.listReviews(params),
  });
}

export function useModerateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof adminCatalogApi.moderateReview>[1];
    }) => adminCatalogApi.moderateReview(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.reviews() }),
  });
}
