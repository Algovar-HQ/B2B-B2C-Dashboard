"use client";

import * as React from "react";
import { CheckCircle2, Search, Store, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TablePagination } from "@/components/common/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
import type { AdminSellerQueueItem } from "@/features/admin-verifications/api/admin-verifications.api";
import {
  useAdminSellersQueue,
  useSellerVerificationsHistory,
  useVerifySeller,
} from "@/features/admin-verifications/hooks/use-admin-verifications";
import { ApiError } from "@/lib/api/errors";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  return err instanceof Error ? err.message : "Request failed.";
}

export function SellersQueueView() {
  const [statusFilter, setStatusFilter] = React.useState<string>("pending");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(15);

  const query = useAdminSellersQueue({
    verification_status: statusFilter || undefined,
    search: search.trim() || undefined,
    page,
    page_size: pageSize,
  });
  const verifySeller = useVerifySeller();

  const [selected, setSelected] = React.useState<AdminSellerQueueItem | null>(
    null,
  );
  const historyQuery = useSellerVerificationsHistory(selected?.id ?? null);

  const [decision, setDecision] = React.useState<"approved" | "rejected">(
    "approved",
  );
  const [payoutHold, setPayoutHold] = React.useState(false);
  const [reviewNote, setReviewNote] = React.useState("");
  const [modalError, setModalError] = React.useState<string | null>(null);

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;

  const openReview = (
    seller: AdminSellerQueueItem,
    nextDecision: "approved" | "rejected",
  ) => {
    setSelected(seller);
    setDecision(nextDecision);
    setPayoutHold(seller.payout_hold);
    setReviewNote(seller.rejection_reason ?? "");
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
      await verifySeller.mutateAsync({
        id: selected.id,
        payload: {
          decision,
          payout_hold: payoutHold,
          ...(reviewNote.trim() ? { review_note: reviewNote.trim() } : {}),
        },
      });
      toast.success(
        decision === "approved"
          ? `Approved seller "${selected.store_name}".`
          : `Rejected seller "${selected.store_name}".`,
      );
      setSelected(null);
    } catch (err) {
      setModalError(formatError(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Seller Stores & KYC Approvals"
        description="Review seller onboarding submissions, inspect verification history, and approve or reject KYC."
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Store className="size-4 text-primary" />
              Seller KYC Queue
            </CardTitle>
            <CardDescription className="text-xs">
              Filter by KYC status or search store name, slug, legal entity, or tax ID.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search sellers..."
                className="h-8 w-52 pl-8 text-xs"
              />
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
          </div>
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
                    <TableHead>Store & Legal Entity</TableHead>
                    <TableHead>Country / Currency</TableHead>
                    <TableHead>Tax / Payout</TableHead>
                    <TableHead>Docs / Tax Regs</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.length === 0 ? (
                    <TableEmptyRow colSpan={6} />
                  ) : (
                    items.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>
                          <div className="font-medium">{s.store_name}</div>
                          <div className="text-xs text-muted-foreground">
                            {s.legal_name} • @{s.store_slug}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {s.country_code} / {s.default_currency_code}
                        </TableCell>
                        <TableCell className="text-xs">
                          <div>{s.tax_id ?? s.vat_number ?? "—"}</div>
                          {s.payout_hold ? (
                            <Badge variant="destructive" className="mt-0.5 text-[10px]">
                              Payout Hold
                            </Badge>
                          ) : null}
                        </TableCell>
                        <TableCell className="text-xs tabular-nums">
                          <Badge variant="secondary" className="mr-1 text-[10px]">
                            {s.documents_count} docs
                          </Badge>
                          <Badge variant="outline" className="text-[10px]">
                            {s.tax_registrations_count} tax
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={s.verification_status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openReview(s, "approved")}
                            >
                              <CheckCircle2 className="size-3.5" />
                              Review
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => openReview(s, "rejected")}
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
                pageSize={pageSize}
                total={total}
                onPageChange={setPage}
                onPageSizeChange={(next) => {
                  setPageSize(next);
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
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">Review Seller KYC</SheetTitle>
            <SheetDescription className="text-xs">
              {selected?.store_name} ({selected?.legal_name})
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
                Approve Store
              </Button>
              <Button
                type="button"
                size="sm"
                className="rounded-md text-xs"
                variant={decision === "rejected" ? "destructive" : "outline"}
                onClick={() => setDecision("rejected")}
              >
                Reject Store
              </Button>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Checkbox
                checked={payoutHold}
                onCheckedChange={(v) => setPayoutHold(v === true)}
              />
              Place Payout Hold on Seller
            </label>

            <div className="space-y-1.5">
              <Label htmlFor="seller-review-note">
                Review Note {decision === "rejected" ? "(Required)" : "(Optional)"}
              </Label>
              <Input
                id="seller-review-note"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Reason or verification summary..."
                required={decision === "rejected"}
              />
            </div>

            <div className="space-y-1.5 rounded-md border border-border p-3">
              <div className="text-xs font-medium">Submission History</div>
              {historyQuery.isLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : (historyQuery.data ?? []).length === 0 ? (
                <div className="text-xs text-muted-foreground">
                  No verification history recorded yet.
                </div>
              ) : (
                <div className="max-h-32 space-y-1.5 overflow-y-auto text-xs">
                  {(historyQuery.data ?? []).map((h) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between gap-2 border-b border-border/60 pb-1 last:border-b-0"
                    >
                      <StatusBadge status={h.status} />
                      <span className="truncate text-muted-foreground">
                        {h.review_note ?? "Submitted"}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {new Date(h.submitted_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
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
                loading={verifySeller.isPending}
              >
                {decision === "approved" ? "Approve Seller" : "Reject Seller"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
