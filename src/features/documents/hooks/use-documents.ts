"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import { documentsApi } from "@/features/documents/api/documents.api";
import type {
  ListDocumentsQuery,
  ReviewDocumentInput,
} from "@/features/documents/schemas/documents.schema";

export function useDocumentTypes(enabled = true) {
  return useQuery({
    queryKey: queryKeys.documents.types(),
    queryFn: () => documentsApi.listDocumentTypes(true),
    enabled,
  });
}

export function useDocumentsList(query: ListDocumentsQuery, enabled = true) {
  return useQuery({
    queryKey: queryKeys.documents.list({ ...query }),
    queryFn: () => documentsApi.listDocuments(query),
    enabled,
    placeholderData: (previous) => previous,
  });
}

export function useDocumentDetail(id: string | null) {
  return useQuery({
    queryKey: queryKeys.documents.detail(id ?? ""),
    queryFn: () => documentsApi.getDocument(id!),
    enabled: Boolean(id),
  });
}

export function useReviewDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ReviewDocumentInput;
    }) => documentsApi.reviewDocument(id, payload),
    onSuccess: async (updated) => {
      queryClient.setQueryData(queryKeys.documents.detail(updated.id), updated);
      await queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
    },
  });
}
