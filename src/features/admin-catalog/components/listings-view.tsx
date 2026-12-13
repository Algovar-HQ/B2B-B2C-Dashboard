"use client";

import * as React from "react";
import { Ban, CheckCircle2, Loader2, Search, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TablePagination } from "@/components/common/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import type {
  AdminListing,
  ListingStatus,
} from "@/features/admin-catalog/api/admin-catalog.api";
import {
  useAdminListings,
  useReviewListing,
} from "@/features/admin-catalog/hooks/use-admin-catalog";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { ApiError } from "@/lib/api/errors";
import { hasAllPermissions } from "@/lib/auth/permissions";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  return err instanceof Error ? err.message : "Request failed.";
}

export function ListingsView() {
  const { data: currentUser } = useCurrentUser();
  const canWrite = hasAllPermissions(currentUser?.permissions, [
    "moderation:write",
  ]);

  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(15);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<ListingStatus | "">(
    "",
  );

  const query = useAdminListings({
    page,
    page_size: pageSize,
    search: search.trim() || undefined,
    status: statusFilter || undefined,
  });
  const reviewListing = useReviewListing();

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;

  const [selected, setSelected] = React.useState<AdminListing | null>(null);
  const [decision, setDecision] = React.useState<
    "approved" | "rejected" | "suspended"
  >("approved");
  const [reviewNote, setReviewNote] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setError(null);
    try {
      await reviewListing.mutateAsync({
        id: selected.id,
        payload: { decision, review_note: reviewNote.trim() || null },
      });
      toast.success(`Listing for "${selected.product_name}" marked ${decision}.`);
      setSelected(null);
    } catch (err) {
      setError(formatError(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Seller Listings Moderation"
        description="Review, approve, reject, or suspend seller storefront listings across B2C and B2B channels."
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Seller Listings</CardTitle>
            <CardDescription>
              Filter by moderation status or search by product or seller store.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as ListingStatus | "");
                setPage(1);
              }}
              className="h-8 rounded-md border border-border bg-background px-2.5 text-xs"
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="suspended">Suspended</option>
            </select>
            <div className="relative w-56">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search listings..."
                className="h-8 pl-8 text-xs"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {query.isLoading ? (
            <div className="p-6">
              <Skeleton className="h-44 w-full" />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Seller Store</TableHead>
                    <TableHead>Channels</TableHead>
                    <TableHead>Visibility</TableHead>
                    <TableHead>Dispatch</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.length === 0 ? (
                    <TableEmptyRow colSpan={7} />
                  ) : (
                    items.map((l) => (
                      <TableRow key={l.id}>
                        <TableCell>
                          <div className="font-medium">{l.product_name}</div>
                          <div className="font-mono text-[11px] text-muted-foreground">
                            {l.product_slug}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs font-medium">
                          {l.seller_name}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {l.sells_b2c ? (
                              <Badge variant="secondary" className="text-[10px]">
                                B2C
                              </Badge>
                            ) : null}
                            {l.sells_b2b ? (
                              <Badge variant="outline" className="text-[10px]">
                                B2B
                              </Badge>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs">{l.visibility}</TableCell>
                        <TableCell className="text-xs">
                          {l.dispatch_days}d
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={l.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          {canWrite ? (
                            <div className="inline-flex items-center justify-end gap-1">
                              {l.status !== "approved" ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  title="Approve listing"
                                  onClick={() => {
                                    setSelected(l);
                                    setDecision("approved");
                                    setReviewNote("");
                                    setError(null);
                                  }}
                                >
                                  <CheckCircle2 className="size-3.5 text-emerald-600" />
                                </Button>
                              ) : null}
                              {l.status !== "rejected" ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  title="Reject listing"
                                  onClick={() => {
                                    setSelected(l);
                                    setDecision("rejected");
                                    setReviewNote("");
                                    setError(null);
                                  }}
                                >
                                  <XCircle className="size-3.5 text-amber-600" />
                                </Button>
                              ) : null}
                              {l.status !== "suspended" ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  title="Suspend listing"
                                  onClick={() => {
                                    setSelected(l);
                                    setDecision("suspended");
                                    setReviewNote("");
                                    setError(null);
                                  }}
                                >
                                  <Ban className="size-3.5 text-destructive" />
                                </Button>
                              ) : null}
                            </div>
                          ) : null}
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

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="capitalize">
              {decision} Listing — {selected?.product_name}
            </DialogTitle>
            <DialogDescription>
              Seller: {selected?.seller_name}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="listing-note">Review Note</Label>
              <textarea
                id="listing-note"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                required={decision !== "approved"}
                rows={3}
                placeholder={
                  decision === "approved"
                    ? "Optional approval note..."
                    : "Required reason..."
                }
                className="flex min-h-20 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            {error ? <p className="text-xs text-destructive">{error}</p> : null}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelected(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant={decision === "approved" ? "default" : "destructive"}
                disabled={reviewListing.isPending}
              >
                {reviewListing.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving
                  </>
                ) : (
                  `Confirm ${decision}`
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
