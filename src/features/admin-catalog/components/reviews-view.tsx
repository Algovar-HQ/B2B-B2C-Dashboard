"use client";

import * as React from "react";
import {
  CheckCircle2,
  Clock,
  EyeOff,
  RefreshCw,
  Search,
  Star,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { QueueErrorBanner } from "@/components/common/admin-queue-controls";
import {
  CompactStatStrip,
  type CompactStatItem,
} from "@/components/common/compact-stat-strip";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TablePagination } from "@/components/common/table-pagination";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import type { ReviewStatus } from "@/features/admin-catalog/api/admin-catalog.api";
import {
  useAdminReviews,
  useModerateReview,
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

export function ReviewsView() {
  const { data: currentUser } = useCurrentUser();
  const canWrite = hasAllPermissions(currentUser?.permissions, [
    "moderation:write",
  ]);

  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(15);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<ReviewStatus | "">("");

  const query = useAdminReviews({
    page,
    page_size: pageSize,
    search: search.trim() || undefined,
    status: statusFilter || undefined,
  });
  const totalCountQuery = useAdminReviews({ page: 1, page_size: 1 });
  const pendingCountQuery = useAdminReviews({
    status: "pending",
    page: 1,
    page_size: 1,
  });
  const approvedCountQuery = useAdminReviews({
    status: "approved",
    page: 1,
    page_size: 1,
  });
  const hiddenCountQuery = useAdminReviews({
    status: "hidden",
    page: 1,
    page_size: 1,
  });
  const moderate = useModerateReview();

  const statItems: CompactStatItem[] = [
    {
      label: "Total Reviews",
      value: String(totalCountQuery.data?.total ?? "—"),
      unit: "Submitted",
      icon: Star,
    },
    {
      label: "Pending",
      value: String(pendingCountQuery.data?.total ?? "—"),
      unit: "Awaiting check",
      icon: Clock,
    },
    {
      label: "Approved",
      value: String(approvedCountQuery.data?.total ?? "—"),
      unit: "Visible on PDP",
      icon: CheckCircle2,
    },
    {
      label: "Hidden",
      value: String(hiddenCountQuery.data?.total ?? "—"),
      unit: "Suppressed",
      icon: EyeOff,
    },
  ];

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;

  const handleStatus = async (id: string, status: ReviewStatus) => {
    try {
      await moderate.mutateAsync({ id, payload: { status } });
      toast.success(`Review marked ${status}.`);
    } catch (err) {
      toast.error(formatError(err));
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Review Moderation"
        description="Approve, reject, or hide verified buyer product and seller reviews."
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
              void hiddenCountQuery.refetch();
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
                setStatusFilter(next === "all" ? "" : (next as ReviewStatus));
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
                <TabsTrigger value="hidden" className="rounded-sm text-xs">
                  Hidden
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
                placeholder="Search reviews..."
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
                  <TableHead className="px-3 text-xs">
                    Product / Seller
                  </TableHead>
                  <TableHead className="px-3 text-xs">Rating</TableHead>
                  <TableHead className="px-3 text-xs">Review</TableHead>
                  <TableHead className="px-3 text-xs">Buyer</TableHead>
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
                      <TableCell colSpan={6} className="px-3 py-3">
                        <Skeleton className="h-6 w-full rounded-sm" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : items.length === 0 ? (
                  <TableEmptyRow colSpan={6} />
                ) : (
                  items.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="px-3 py-2.5 text-xs">
                        <div className="font-medium text-foreground">
                          {r.product_name}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {r.seller_name}
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <div className="inline-flex items-center gap-1 text-xs font-medium tabular-nums">
                          <Star className="size-3.5 fill-warning text-warning" />
                          {r.rating}/5
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs px-3 py-2.5 text-xs">
                        {r.title ? (
                          <div className="font-medium text-foreground">
                            {r.title}
                          </div>
                        ) : null}
                        <div className="text-muted-foreground">
                          {r.body ?? "—"}
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        {r.user_name ?? `User #${r.user_id}`}
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <StatusBadge status={r.status} />
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-right">
                        {canWrite ? (
                          <div className="inline-flex items-center justify-end gap-1">
                            {r.status !== "approved" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                title="Approve review"
                                onClick={() => handleStatus(r.id, "approved")}
                              >
                                <CheckCircle2 className="size-3.5 text-success" />
                              </Button>
                            ) : null}
                            {r.status !== "rejected" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                title="Reject review"
                                onClick={() => handleStatus(r.id, "rejected")}
                              >
                                <XCircle className="size-3.5 text-warning" />
                              </Button>
                            ) : null}
                            {r.status !== "hidden" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                title="Hide review"
                                onClick={() => handleStatus(r.id, "hidden")}
                              >
                                <EyeOff className="size-3.5 text-destructive" />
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
    </div>
  );
}
