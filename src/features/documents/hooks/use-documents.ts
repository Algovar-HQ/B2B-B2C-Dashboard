"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import { documentsApi } from "@/features/documents/api/documents.api";
import type { ListDocumentsQuery } from "@/features/documents/schemas/documents.schema";

export function useDocumentsList(query: ListDocumentsQuery, enabled = true) {
  return useQuery({
    queryKey: queryKeys.documents.list({ ...query }),
    queryFn: () => documentsApi.listDocuments(query),
    enabled,
  });
}
