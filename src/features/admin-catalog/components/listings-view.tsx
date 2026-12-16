"use client";

import * as React from "react";
import {
  Ban,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  Tags,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  QUEUE_TEXTAREA_CLASS,
  QueueErrorBanner,
} from "@/components/common/admin-queue-controls";
import {
  CompactStatStrip,
  type CompactStatItem,
} from "@/components/common/compact-stat-strip";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TablePagination } from "@/components/common/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  const totalCountQuery = useAdminListings({ page: 1, page_size: 1 });
  const pendingCountQuery = useAdminListings({
    status: "pending",
    page: 1,
    page_size: 1,
  });
  const approvedCountQuery = useAdminListings({
    status: "approved",
    page: 1,
    page_size: 1,
  });
  const suspendedCountQuery = useAdminListings({
    status: "suspended",
    page: 1,
    page_size: 1,
  });
  const reviewListing = useReviewListing();

  const statItems: CompactStatItem[] = [
    {
      label: "Total Listings",
      value: String(totalCountQuery.data?.total ?? "—"),
      unit: "Submitted",
      icon: Tags,
    },
    {
      label: "Pending Review",
      value: String(pendingCountQuery.data?.total ?? "—"),
      unit: "Awaiting decision",
      icon: Clock,
    },
    {
      label: "Approved",
      value: String(approvedCountQuery.data?.total ?? "—"),
      unit: "Live offers",
      icon: CheckCircle2,
    },
    {
      label: "Suspended",
      value: String(suspendedCountQuery.data?.total ?? "—"),
      unit: "Held listings",
      icon: Ban,
    },
  ];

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
    <div className="space-y-4">
      <PageHeader
        title="Seller Listings Moderation"
        description="Review, approve, reject, or suspend seller storefront listings across B2C and B2B channels."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={query.isFetching}
            onClick={() => {
              void query.refetch();
              void totalCountQuery.refetch();
              void pendingCountQuery.refetch();
              void approvedCountQuery.refetch();
              void suspendedCountQuery.refetch();
            }}
            className="rounded-md text-xs"
          >
            <RefreshCw
              className={
                query.isFetching ? "size-3.5 animate-spin" : "size-3.5"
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
              value={statusFilter || "all"}
              onValueChange={(next) => {
                setStatusFilter(
                  next === "all" ? "" : (next as ListingStatus),
                );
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
                <TabsTrigger value="suspended" className="rounded-sm text-xs">
                  Suspended
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative min-w-56 flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search listings..."
                className="h-9 rounded-md pl-8 text-xs"
              />
            </div>
          </div>

          {query.isError ? (
            <QueueErrorBanner
              error={query.error}
              onRetry={() => void query.refetch()}
            />
          ) : null}

          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 text-xs">Product</TableHead>
                  <TableHead className="px-3 text-xs">Seller Store</TableHead>
                  <TableHead className="px-3 text-xs">Channels</TableHead>
                  <TableHead className="px-3 text-xs">Visibility</TableHead>
                  <TableHead className="px-3 text-xs">Dispatch</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.isLoading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <TableRow key={idx}>
                      <TableCell colSpan={7} className="px-3 py-3">
                        <Skeleton className="h-6 w-full rounded-sm" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : items.length === 0 ? (
                  <TableEmptyRow colSpan={7} />
                ) : (
                  items.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell className="px-3 py-2.5">
                        <div className="text-xs font-medium text-foreground">
                          {l.product_name}
                        </div>
                        <div className="font-mono text-[11px] text-muted-foreground">
                          {l.product_slug}
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs font-medium">
                        {l.seller_name}
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <div className="flex gap-1">
                          {l.sells_b2c ? (
                            <Badge
                              variant="secondary"
                              className="rounded-sm text-[10px]"
                            >
                              B2C
                            </Badge>
                          ) : null}
                          {l.sells_b2b ? (
                            <Badge
                              variant="outline"
                              className="rounded-sm text-[10px]"
                            >
                              B2B
                            </Badge>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        {l.visibility}
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs tabular-nums">
                        {l.dispatch_days}d
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <StatusBadge status={l.status} />
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-right">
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
                                <CheckCircle2 className="size-3.5 text-success" />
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
                                <XCircle className="size-3.5 text-warning" />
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
          </div>
        </CardContent>
      </Card>

      <Sheet
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base capitalize">
              {decision} Listing — {selected?.product_name}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Seller: {selected?.seller_name}
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="space-y-4 p-4">
            <div className="space-y-1.5">
              <Label htmlFor="listing-note">Review Note</Label>
              <textarea
                id="listing-note"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                required={decision !== "approved"}
                rows={4}
                placeholder={
                  decision === "approved"
                    ? "Optional approval note..."
                    : "Required reason..."
                }
                className={QUEUE_TEXTAREA_CLASS}
              />
            </div>
            {error ? <p className="text-xs text-destructive">{error}</p> : null}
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
                variant={decision === "approved" ? "default" : "destructive"}
                loading={reviewListing.isPending}
              >
                {`Confirm ${decision}`}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
