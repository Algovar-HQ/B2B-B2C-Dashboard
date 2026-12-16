"use client";

import * as React from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileCheck2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { hasAllPermissions, isPlatformAdmin } from "@/lib/auth/permissions";
import { useAuthContext } from "@/providers/auth-provider";
import { documentsApi } from "@/features/documents/api/documents.api";
import {
  useDocumentDetail,
  useDocumentsList,
  useDocumentTypes,
  useReviewDocument,
} from "@/features/documents/hooks/use-documents";
import {
  type DocumentRecord,
  type ListDocumentsQuery,
  reviewDocumentSchema,
} from "@/features/documents/schemas/documents.schema";
import {
  DetailField,
  extractErrorMessage,
  formatDateTime,
  formatShortDate,
  QUEUE_SELECT_CLASS,
  QUEUE_TEXTAREA_CLASS,
  QueueErrorBanner,
  QueuePagination,
  useDebouncedValue,
} from "@/components/common/admin-queue-controls";
import {
  CompactStatStrip,
  type CompactStatItem,
} from "@/components/common/compact-stat-strip";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type StatusFilter = "all" | "pending" | "approved" | "rejected";
type OwnerKindFilter = "all" | "seller" | "company" | "user" | "product";

function formatFileSize(sizeBytes: string): string {
  const bytes = Number(sizeBytes);
  if (!Number.isFinite(bytes) || bytes < 0) return sizeBytes;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatOwnerTarget(doc: DocumentRecord): string {
  if (doc.seller_id) return `Seller #${doc.seller_id}`;
  if (doc.company_id) return `Company #${doc.company_id}`;
  if (doc.user_id) return `User #${doc.user_id}`;
  if (doc.product_id) return `Product #${doc.product_id}`;
  return `Uploader #${doc.uploaded_by_user_id}`;
}

export function AdminDocumentsView() {
  const { user } = useAuthContext();
  const canReview =
    isPlatformAdmin(user?.roles) &&
    hasAllPermissions(user?.permissions, ["documents:write"]);

  const [page, setPage] = React.useState(1);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [docTypeFilter, setDocTypeFilter] = React.useState<string>("all");
  const [ownerKind, setOwnerKind] = React.useState<OwnerKindFilter>("all");
  const [ownerIdInput, setOwnerIdInput] = React.useState("");
  const debouncedOwnerId = useDebouncedValue(ownerIdInput.trim(), 300);

  const [selectedDocumentId, setSelectedDocumentId] = React.useState<
    string | null
  >(null);
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);
  const [downloadError, setDownloadError] = React.useState<string | null>(null);

  const sanitizedOwnerId = /^\d+$/.test(debouncedOwnerId)
    ? debouncedOwnerId
    : undefined;

  const queryParams: ListDocumentsQuery = React.useMemo(
    () => ({
      page,
      limit: 20,
      ...(statusFilter !== "all" ? { status: statusFilter } : {}),
      ...(docTypeFilter !== "all"
        ? { document_type_code: docTypeFilter }
        : {}),
      ...(ownerKind === "seller" && sanitizedOwnerId
        ? { seller_id: sanitizedOwnerId }
        : ownerKind === "company" && sanitizedOwnerId
          ? { company_id: sanitizedOwnerId }
          : ownerKind === "user" && sanitizedOwnerId
            ? { user_id: sanitizedOwnerId }
            : ownerKind === "product" && sanitizedOwnerId
              ? { product_id: sanitizedOwnerId }
              : {}),
    }),
    [page, statusFilter, docTypeFilter, ownerKind, sanitizedOwnerId],
  );

  const docTypesQuery = useDocumentTypes();
  const listQuery = useDocumentsList(queryParams);
  const totalCountQuery = useDocumentsList({ page: 1, limit: 1 });
  const pendingCountQuery = useDocumentsList({
    page: 1,
    limit: 1,
    status: "pending",
  });
  const approvedCountQuery = useDocumentsList({
    page: 1,
    limit: 1,
    status: "approved",
  });
  const rejectedCountQuery = useDocumentsList({
    page: 1,
    limit: 1,
    status: "rejected",
  });

  const docTypeLabelMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const dt of docTypesQuery.data ?? []) {
      map.set(dt.code, dt.name);
    }
    return map;
  }, [docTypesQuery.data]);

  const statItems: CompactStatItem[] = [
    {
      label: "Total Documents",
      value: String(totalCountQuery.data?.meta.total ?? "—"),
      unit: "Files",
      icon: FileCheck2,
    },
    {
      label: "Pending Review",
      value: String(pendingCountQuery.data?.meta.total ?? "—"),
      unit: "Awaiting decision",
      icon: Clock,
    },
    {
      label: "Approved",
      value: String(approvedCountQuery.data?.meta.total ?? "—"),
      unit: "Verified files",
      icon: CheckCircle2,
    },
    {
      label: "Rejected",
      value: String(rejectedCountQuery.data?.meta.total ?? "—"),
      unit: "Needs re-upload",
      icon: XCircle,
    },
  ];

  const selectedFromList =
    listQuery.data?.items.find((d) => d.id === selectedDocumentId) ?? null;

  async function handleDownload(doc: DocumentRecord) {
    setDownloadError(null);
    setDownloadingId(doc.id);
    try {
      await documentsApi.downloadDocument(doc.id, doc.file_name);
    } catch (error) {
      setDownloadError(
        extractErrorMessage(error, "Could not download document."),
      );
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="KYC Document Review Queue"
        description="Inspect uploaded seller, company, and user compliance documents, download files, and record review decisions."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={listQuery.isFetching}
            onClick={() => {
              void listQuery.refetch();
              void totalCountQuery.refetch();
              void pendingCountQuery.refetch();
              void approvedCountQuery.refetch();
              void rejectedCountQuery.refetch();
            }}
            className="rounded-md text-xs"
          >
            <RefreshCw
              className={
                listQuery.isFetching ? "size-3.5 animate-spin" : "size-3.5"
              }
            />
            Refresh
          </Button>
        }
      />

      <CompactStatStrip items={statItems} />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Tabs
              value={statusFilter}
              onValueChange={(next) => {
                setStatusFilter(next as StatusFilter);
                setPage(1);
              }}
            >
              <TabsList className="rounded-md">
                <TabsTrigger value="all" className="rounded-sm text-xs">
                  All
                </TabsTrigger>
                <TabsTrigger value="pending" className="rounded-sm text-xs">
                  Pending
                </TabsTrigger>
                <TabsTrigger value="approved" className="rounded-sm text-xs">
                  Approved
                </TabsTrigger>
                <TabsTrigger value="rejected" className="rounded-sm text-xs">
                  Rejected
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={docTypeFilter}
                onChange={(e) => {
                  setDocTypeFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by document type"
                className={QUEUE_SELECT_CLASS}
              >
                <option value="all">All Document Types</option>
                {(docTypesQuery.data ?? []).map((dt) => (
                  <option key={dt.code} value={dt.code}>
                    {dt.name} ({dt.applies_to})
                  </option>
                ))}
              </select>

              <select
                value={ownerKind}
                onChange={(e) => {
                  setOwnerKind(e.target.value as OwnerKindFilter);
                  setPage(1);
                }}
                aria-label="Filter by owner type"
                className={QUEUE_SELECT_CLASS}
              >
                <option value="all">All Owners</option>
                <option value="seller">Seller ID</option>
                <option value="company">Company ID</option>
                <option value="user">User ID</option>
                <option value="product">Product ID</option>
              </select>

              {ownerKind !== "all" ? (
                <Input
                  value={ownerIdInput}
                  onChange={(e) => {
                    setOwnerIdInput(e.target.value);
                    setPage(1);
                  }}
                  placeholder={`Numeric ${ownerKind} ID...`}
                  className="h-9 w-40 rounded-md font-mono text-xs"
                  aria-label="Owner numeric ID"
                />
              ) : null}
            </div>
          </div>

          {ownerKind !== "all" &&
          debouncedOwnerId !== "" &&
          !sanitizedOwnerId ? (
            <p className="rounded-sm border border-warning/30 bg-warning/15 px-3 py-1.5 text-xs text-warning-foreground dark:text-warning">
              Owner ID filter must be numeric (e.g. 12).
            </p>
          ) : null}

          {downloadError ? (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {downloadError}
            </p>
          ) : null}

          {listQuery.isError ? (
            <QueueErrorBanner
              error={listQuery.error}
              onRetry={() => void listQuery.refetch()}
            />
          ) : null}

          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 text-xs">Document</TableHead>
                  <TableHead className="px-3 text-xs">Owner</TableHead>
                  <TableHead className="px-3 text-xs">
                    Reference & Dates
                  </TableHead>
                  <TableHead className="px-3 text-xs">File Info</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-xs">Uploaded</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {listQuery.isLoading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <TableRow key={idx}>
                      <TableCell colSpan={7} className="px-3 py-3">
                        <Skeleton className="h-6 w-full rounded-sm" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : !listQuery.data || listQuery.data.items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="px-3 py-10 text-center text-xs text-muted-foreground"
                    >
                      No compliance documents match the current filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  listQuery.data.items.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell className="px-3 py-2.5">
                        <div className="space-y-0.5">
                          <p className="text-xs font-medium text-foreground">
                            {docTypeLabelMap.get(doc.document_type_code) ??
                              doc.document_type_code}
                          </p>
                          <p className="font-mono text-[11px] text-muted-foreground">
                            {doc.file_name} · #{doc.id}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <Badge
                          variant="outline"
                          className="rounded-sm font-mono text-[11px]"
                        >
                          {formatOwnerTarget(doc)}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        <p className="font-mono text-[11px] text-foreground">
                          {doc.reference_number ?? "No ref"}
                        </p>
                        <p className="text-[11px] text-muted-foreground tabular-nums">
                          {doc.expires_on
                            ? `Exp: ${formatShortDate(doc.expires_on)}`
                            : doc.issued_on
                              ? `Issued: ${formatShortDate(doc.issued_on)}`
                              : "No dates"}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        <p className="font-mono text-[11px] text-foreground">
                          {doc.mime_type}
                        </p>
                        <p className="text-[11px] text-muted-foreground tabular-nums">
                          {formatFileSize(doc.size_bytes)}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <StatusBadge status={doc.status} />
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs text-muted-foreground tabular-nums">
                        {formatShortDate(doc.created_at)}
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={downloadingId === doc.id}
                            onClick={() => void handleDownload(doc)}
                            className="h-7 rounded-md px-2 text-xs"
                          >
                            <Download className="size-3.5" />
                            <span className="sr-only">
                              Download {doc.file_name}
                            </span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedDocumentId(doc.id)}
                            className="h-7 rounded-md px-2.5 text-xs"
                          >
                            <Eye className="size-3.5" />
                            Review
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            <QueuePagination
              meta={listQuery.data?.meta}
              isFetching={listQuery.isFetching}
              onPageChange={setPage}
            />
          </div>
        </CardContent>
      </Card>

      <DocumentReviewSheet
        documentId={selectedDocumentId}
        initialDocument={selectedFromList}
        docTypeLabelMap={docTypeLabelMap}
        canReview={canReview}
        onClose={() => setSelectedDocumentId(null)}
      />
    </div>
  );
}

function DocumentReviewSheet({
  documentId,
  initialDocument,
  docTypeLabelMap,
  canReview,
  onClose,
}: {
  documentId: string | null;
  initialDocument: DocumentRecord | null;
  docTypeLabelMap: Map<string, string>;
  canReview: boolean;
  onClose: () => void;
}) {
  const detailQuery = useDocumentDetail(documentId);
  const doc = detailQuery.data ?? initialDocument;

  const [downloading, setDownloading] = React.useState(false);
  const [downloadError, setDownloadError] = React.useState<string | null>(null);

  async function handleDownload() {
    if (!doc) return;
    setDownloadError(null);
    setDownloading(true);
    try {
      await documentsApi.downloadDocument(doc.id, doc.file_name);
    } catch (error) {
      setDownloadError(
        extractErrorMessage(error, "Could not download document."),
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <Sheet
      open={Boolean(documentId)}
      onOpenChange={(open) => !open && onClose()}
    >
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="border-b border-border">
          <div className="flex items-center gap-2 pr-6">
            <SheetTitle className="text-base">
              {doc
                ? (docTypeLabelMap.get(doc.document_type_code) ??
                  doc.document_type_code)
                : "Document Details"}
            </SheetTitle>
            {doc ? <StatusBadge status={doc.status} /> : null}
          </div>
          <SheetDescription className="text-xs">
            {doc
              ? `Document #${doc.id} · ${formatOwnerTarget(doc)} · Uploaded ${formatDateTime(doc.created_at)}`
              : "Loading compliance document..."}
          </SheetDescription>
        </SheetHeader>

        {doc ? (
          <div className="space-y-5 p-4">
            <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-muted/20 p-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-foreground">
                  {doc.file_name}
                </p>
                <p className="font-mono text-[11px] text-muted-foreground">
                  {doc.mime_type} · {formatFileSize(doc.size_bytes)}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={downloading}
                onClick={() => void handleDownload()}
                className="shrink-0 rounded-md text-xs"
              >
                <Download className="size-3.5" />
                {downloading ? "Downloading..." : "Download File"}
              </Button>
            </div>

            {downloadError ? (
              <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {downloadError}
              </p>
            ) : null}

            <div className="grid gap-2.5 sm:grid-cols-2">
              <DetailField
                label="Document Type"
                value={doc.document_type_code}
                mono
              />
              <DetailField label="Owner" value={formatOwnerTarget(doc)} mono />
              <DetailField
                label="Reference Number"
                value={doc.reference_number}
                mono
              />
              <DetailField
                label="Uploader User ID"
                value={`#${doc.uploaded_by_user_id}`}
                mono
              />
              <DetailField
                label="Issued On"
                value={formatShortDate(doc.issued_on)}
              />
              <DetailField
                label="Expires On"
                value={formatShortDate(doc.expires_on)}
              />
              <DetailField
                label="Reviewed At"
                value={formatDateTime(doc.reviewed_at)}
              />
              <DetailField
                label="Replaces Document"
                value={
                  doc.replaces_document_id
                    ? `#${doc.replaces_document_id}`
                    : "—"
                }
                mono
              />
            </div>

            <DetailField
              label="SHA-256 Checksum"
              value={doc.checksum_sha256}
              mono
            />

            {doc.review_note ? (
              <div className="rounded-md border border-border bg-muted/30 px-3 py-2 text-xs">
                <p className="font-semibold text-foreground">
                  Recorded Review Note
                </p>
                <p className="mt-0.5 text-muted-foreground">{doc.review_note}</p>
              </div>
            ) : null}

            <Separator />

            <DocumentReviewForm
              key={doc.id}
              doc={doc}
              canReview={canReview}
              onClose={onClose}
            />
          </div>
        ) : (
          <div className="space-y-3 p-4">
            <Skeleton className="h-24 w-full rounded-md" />
            <Skeleton className="h-24 w-full rounded-md" />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function DocumentReviewForm({
  doc,
  canReview,
  onClose,
}: {
  doc: DocumentRecord;
  canReview: boolean;
  onClose: () => void;
}) {
  const reviewMutation = useReviewDocument();

  const [decision, setDecision] = React.useState<"approved" | "rejected">(
    doc.status === "rejected" ? "rejected" : "approved",
  );
  const [reviewNote, setReviewNote] = React.useState(doc.review_note ?? "");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const payload = {
      decision,
      ...(reviewNote.trim() ? { review_note: reviewNote.trim() } : {}),
    };

    const parsed = reviewDocumentSchema.safeParse(payload);
    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? "Please review the form inputs.",
      );
      return;
    }

    try {
      const updated = await reviewMutation.mutateAsync({
        id: doc.id,
        payload: parsed.data,
      });
      setSuccessMessage(
        `Document #${updated.id} marked as ${updated.status}.`,
      );
    } catch (error) {
      setFormError(extractErrorMessage(error, "Document review failed."));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Document Review Decision
        </h3>
        <p className="text-xs text-muted-foreground">
          Approve verified compliance records or reject illegible/expired files.
        </p>
      </div>

      {!canReview ? (
        <p className="rounded-md border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          Read-only access: your role does not include{" "}
          <span className="font-mono">documents:write</span>.
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant={decision === "approved" ? "default" : "outline"}
          size="sm"
          disabled={!canReview || reviewMutation.isPending}
          onClick={() => setDecision("approved")}
          className="rounded-md text-xs"
        >
          <CheckCircle2 className="size-3.5" />
          Approve
        </Button>
        <Button
          type="button"
          variant={decision === "rejected" ? "destructive" : "outline"}
          size="sm"
          disabled={!canReview || reviewMutation.isPending}
          onClick={() => setDecision("rejected")}
          className="rounded-md text-xs"
        >
          <XCircle className="size-3.5" />
          Reject
        </Button>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="doc_review_note" className="text-xs">
          Review Note{" "}
          {decision === "rejected" ? (
            <span className="text-destructive">*</span>
          ) : (
            <span className="text-muted-foreground">(optional)</span>
          )}
        </Label>
        <textarea
          id="doc_review_note"
          value={reviewNote}
          disabled={!canReview || reviewMutation.isPending}
          onChange={(e) => setReviewNote(e.target.value)}
          placeholder={
            decision === "rejected"
              ? "Explain why this document was rejected..."
              : "Optional verification note..."
          }
          className={QUEUE_TEXTAREA_CLASS}
        />
      </div>

      {formError ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {formError}
        </div>
      ) : null}

      {successMessage ? (
        <div className="rounded-md border border-success/30 bg-success/15 px-3 py-2 text-xs text-success">
          {successMessage}
        </div>
      ) : null}

      <div className="flex justify-end gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          className="rounded-md text-xs"
        >
          Close
        </Button>
        <Button
          type="submit"
          size="sm"
          variant={decision === "rejected" ? "destructive" : "default"}
          disabled={!canReview || reviewMutation.isPending}
          className="rounded-md text-xs"
        >
          {reviewMutation.isPending
            ? "Saving..."
            : decision === "approved"
              ? "Save Approval"
              : "Confirm Rejection"}
        </Button>
      </div>
    </form>
  );
}
