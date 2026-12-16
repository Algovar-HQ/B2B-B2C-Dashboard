"use client";

import * as React from "react";
import { CheckCircle2, Download, FileCheck2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TablePagination } from "@/components/common/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableEmptyRow,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  adminVerificationsApi,
  type AdminDocumentItem,
} from "@/features/admin-verifications/api/admin-verifications.api";
import {
  useAdminDocumentsQueue,
  useReviewDocument,
} from "@/features/admin-verifications/hooks/use-admin-verifications";
import { ApiError } from "@/lib/api/errors";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  return err instanceof Error ? err.message : "Request failed.";
}

export function DocumentsQueueView() {
  const [statusFilter, setStatusFilter] = React.useState<string>("pending");
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(15);

  const query = useAdminDocumentsQueue({
    status: statusFilter || undefined,
    page,
    limit,
  });
  const reviewDocument = useReviewDocument();

  const [selected, setSelected] = React.useState<AdminDocumentItem | null>(
    null,
  );
  const [decision, setDecision] = React.useState<"approved" | "rejected">(
    "approved",
  );
  const [reviewNote, setReviewNote] = React.useState("");
  const [modalError, setModalError] = React.useState<string | null>(null);
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);

  const items = query.data?.items ?? [];
  const total = query.data?.meta.total ?? 0;

  const handleDownload = async (doc: AdminDocumentItem) => {
    setDownloadingId(doc.id);
    try {
      const blob = await adminVerificationsApi.downloadDocumentBlob(doc.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.file_name;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(formatError(err));
    } finally {
      setDownloadingId(null);
    }
  };

  const openReview = (
    doc: AdminDocumentItem,
    nextDecision: "approved" | "rejected",
  ) => {
    setSelected(doc);
    setDecision(nextDecision);
    setReviewNote(doc.review_note ?? "");
    setModalError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setModalError(null);
    if (decision === "rejected" && reviewNote.trim().length < 3) {
      setModalError("Please provide a review note (at least 3 characters).");
      return;
    }

    try {
      await reviewDocument.mutateAsync({
        id: selected.id,
        payload: {
          decision,
          ...(reviewNote.trim() ? { review_note: reviewNote.trim() } : {}),
        },
      });
      toast.success(
        decision === "approved"
          ? `Approved document "${selected.file_name}".`
          : `Rejected document "${selected.file_name}".`,
      );
      setSelected(null);
    } catch (err) {
      setModalError(formatError(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="KYC & KYB Document Review Queue"
        description="Inspect uploaded seller and company compliance documents, download files, and record review decisions."
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileCheck2 className="size-4 text-primary" />
              Uploaded Compliance Documents
            </CardTitle>
            <CardDescription className="text-xs">
              Filter by review status and download or approve/reject submissions.
            </CardDescription>
          </div>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-8 rounded-md border border-input bg-transparent px-2.5 text-xs"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </CardHeader>

        <CardContent className="p-0">
          {query.isLoading ? (
            <div className="p-6">
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>Type / Owner</TableHead>
                    <TableHead>Reference / Expiry</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.length === 0 ? (
                    <TableEmptyRow colSpan={5} />
                  ) : (
                    items.map((d) => (
                      <TableRow key={d.id}>
                        <TableCell>
                          <div className="font-medium">{d.file_name}</div>
                          <div className="font-mono text-[11px] text-muted-foreground">
                            {d.mime_type} • {(Number(d.size_bytes) / 1024).toFixed(1)} KB
                          </div>
                        </TableCell>
                        <TableCell className="text-xs">
                          <div className="font-mono">{d.document_type_code}</div>
                          <Badge variant="secondary" className="mt-0.5 text-[10px]">
                            {d.owner_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs">
                          <div>{d.reference_number ?? "—"}</div>
                          <div className="text-muted-foreground">
                            {d.expires_on ? `Exp: ${d.expires_on}` : "No expiry"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={d.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              title="Download document"
                              aria-label="Download document"
                              loading={downloadingId === d.id}
                              onClick={() => handleDownload(d)}
                            >
                              <Download className="size-3.5" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openReview(d, "approved")}
                            >
                              <CheckCircle2 className="size-3.5" />
                              Review
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => openReview(d, "rejected")}
                            >
                              <XCircle className="size-3.5 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              <TablePagination
                page={page}
                pageSize={limit}
                total={total}
                onPageChange={setPage}
                onPageSizeChange={(next) => {
                  setLimit(next);
                  setPage(1);
                }}
              />
            </>
          )}
        </CardContent>
      </Card>

      <Sheet
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">Review Document</SheetTitle>
            <SheetDescription className="text-xs">
              {selected?.file_name} ({selected?.document_type_code})
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="space-y-4 p-4">
            {modalError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {modalError}
              </div>
            ) : null}
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                className="rounded-md text-xs"
                variant={decision === "approved" ? "default" : "outline"}
                onClick={() => setDecision("approved")}
              >
                Approve
              </Button>
              <Button
                type="button"
                size="sm"
                className="rounded-md text-xs"
                variant={decision === "rejected" ? "destructive" : "outline"}
                onClick={() => setDecision("rejected")}
              >
                Reject
              </Button>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="doc-review-note">
                Review Note {decision === "rejected" ? "(Required)" : "(Optional)"}
              </Label>
              <Input
                id="doc-review-note"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Verified against registry or document expired..."
                required={decision === "rejected"}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setSelected(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                variant={decision === "rejected" ? "destructive" : "default"}
                loading={reviewDocument.isPending}
              >
                {decision === "approved" ? "Approve Document" : "Reject Document"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
