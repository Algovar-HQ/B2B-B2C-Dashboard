"use client";

import * as React from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  RefreshCw,
} from "lucide-react";
import { ApiError } from "@/lib/api/errors";
import type { PaginationMeta } from "@/types/api";
import { documentsApi } from "@/features/documents/api/documents.api";
import { useDocumentsList } from "@/features/documents/hooks/use-documents";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const QUEUE_SELECT_CLASS =
  "h-9 rounded-md border border-input bg-background px-2.5 text-xs text-foreground shadow-none outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

export const QUEUE_TEXTAREA_CLASS =
  "min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = React.useState(value);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function extractErrorMessage(
  error: unknown,
  fallback = "Request failed. Please try again.",
): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export function QueueErrorBanner({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col justify-between gap-3 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive sm:flex-row sm:items-center">
      <div className="flex items-start gap-2">
        <AlertCircle className="mt-0.5 size-4 shrink-0" />
        <div>
          <p className="font-medium">Unable to load records</p>
          <p className="text-destructive/90">{extractErrorMessage(error)}</p>
        </div>
      </div>
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="shrink-0 rounded-md border-destructive/30 bg-background text-xs text-foreground"
        >
          <RefreshCw className="size-3.5" />
          Retry
        </Button>
      ) : null}
    </div>
  );
}

export function QueuePagination({
  meta,
  isFetching,
  onPageChange,
}: {
  meta: PaginationMeta | undefined;
  isFetching: boolean;
  onPageChange: (nextPage: number) => void;
}) {
  if (!meta) return null;

  const start = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const end = Math.min(meta.page * meta.limit, meta.total);

  return (
    <div className="flex flex-col justify-between gap-2 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center">
      <p className="tabular-nums">
        Showing <span className="font-medium text-foreground">{start}</span>–
        <span className="font-medium text-foreground">{end}</span> of{" "}
        <span className="font-medium text-foreground">{meta.total}</span>
      </p>
      <div className="flex items-center gap-2">
        <span className="tabular-nums">
          Page {meta.page} of {meta.total_pages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={meta.page <= 1 || isFetching}
          onClick={() => onPageChange(meta.page - 1)}
          className="h-7 rounded-md px-2 text-xs"
        >
          <ChevronLeft className="size-3.5" />
          Prev
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={meta.page >= meta.total_pages || isFetching}
          onClick={() => onPageChange(meta.page + 1)}
          className="h-7 rounded-md px-2 text-xs"
        >
          Next
          <ChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}

export function DetailField({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="space-y-0.5 rounded-sm border border-border bg-muted/30 px-2.5 py-2">
      <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
      <div
        className={
          mono
            ? "break-all font-mono text-xs text-foreground"
            : "break-words text-xs text-foreground"
        }
      >
        {value ?? "—"}
      </div>
    </div>
  );
}

export function AttachedDocumentsSection({
  ownerType,
  ownerId,
}: {
  ownerType: "company" | "seller";
  ownerId: string | null;
}) {
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);
  const [downloadError, setDownloadError] = React.useState<string | null>(null);

  const query =
    ownerType === "company"
      ? { company_id: ownerId ?? undefined, limit: 20 }
      : { seller_id: ownerId ?? undefined, limit: 20 };

  const docsQuery = useDocumentsList(query, Boolean(ownerId));

  async function handleDownload(docId: string, fileName: string) {
    setDownloadError(null);
    setDownloadingId(docId);
    try {
      await documentsApi.downloadDocument(docId, fileName);
    } catch (error) {
      setDownloadError(extractErrorMessage(error, "Could not download document"));
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {ownerType === "company" ? "KYB Documents" : "KYC Documents"}
        </h3>
        {docsQuery.data ? (
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {docsQuery.data.meta.total} file(s)
          </span>
        ) : null}
      </div>

      {downloadError ? (
        <p className="rounded-sm border border-destructive/30 bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
          {downloadError}
        </p>
      ) : null}

      {docsQuery.isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-11 w-full rounded-md" />
          <Skeleton className="h-11 w-full rounded-md" />
        </div>
      ) : docsQuery.isError ? (
        <p className="rounded-sm border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          {extractErrorMessage(docsQuery.error, "Unable to load documents.")}
        </p>
      ) : !docsQuery.data || docsQuery.data.items.length === 0 ? (
        <p className="rounded-sm border border-dashed border-border bg-muted/20 px-3 py-3 text-xs text-muted-foreground">
          No documents uploaded yet.
        </p>
      ) : (
        <div className="space-y-1.5">
          {docsQuery.data.items.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <FileText className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-foreground">
                    {doc.file_name}
                  </p>
                  <p className="truncate font-mono text-[11px] text-muted-foreground">
                    {doc.document_type_code}
                    {doc.reference_number ? ` · ${doc.reference_number}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <StatusBadge status={doc.status} />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={downloadingId === doc.id}
                  onClick={() => handleDownload(doc.id, doc.file_name)}
                  className="h-7 rounded-md px-2 text-xs"
                >
                  <Download className="size-3.5" />
                  <span className="sr-only">Download {doc.file_name}</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
