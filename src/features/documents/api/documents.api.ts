import { apiRequest } from "@/lib/api/client";
import { env } from "@/lib/env";
import { tokenStorage } from "@/lib/auth/token-storage";
import type { PaginatedResponse } from "@/types/api";
import type {
  DocumentRecord,
  ListDocumentsQuery,
} from "@/features/documents/schemas/documents.schema";

export const documentsApi = {
  listDocuments(
    query: ListDocumentsQuery = {},
  ): Promise<PaginatedResponse<DocumentRecord>> {
    return apiRequest<PaginatedResponse<DocumentRecord>>("/documents", {
      method: "GET",
      query: { ...query },
    });
  },

  async downloadDocument(id: string, fileName: string): Promise<void> {
    const base = env.NEXT_PUBLIC_API_URL.replace(/\/+$/, "");
    const accessToken = tokenStorage.getAccessToken();
    const response = await fetch(
      `${base}/documents/${encodeURIComponent(id)}/download`,
      {
        method: "GET",
        credentials: "include",
        headers: accessToken
          ? { Authorization: `Bearer ${accessToken}` }
          : undefined,
      },
    );

    if (!response.ok) {
      throw new Error(`Failed to download document (${response.status})`);
    }

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  },
};
