"use client";

import * as React from "react";
import { CheckCircle2, EyeOff, Search, Star, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TablePagination } from "@/components/common/table-pagination";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  const moderate = useModerateReview();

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
    <div className="space-y-6">
      <PageHeader
        title="Review Moderation"
        description="Approve, reject, or hide verified buyer product and seller reviews."
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Customer Reviews</CardTitle>
            <CardDescription>
              Filter by moderation status or search by review text, product, or
              seller.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as ReviewStatus | "");
                setPage(1);
              }}
              className="h-8 rounded-md border border-border bg-background px-2.5 text-xs"
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="hidden">Hidden</option>
            </select>
            <div className="relative w-56">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search reviews..."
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
                    <TableHead>Product / Seller</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Review</TableHead>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.length === 0 ? (
                    <TableEmptyRow colSpan={6} />
                  ) : (
                    items.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="text-xs">
                          <div className="font-medium">{r.product_name}</div>
                          <div className="text-muted-foreground">
                            {r.seller_name}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="inline-flex items-center gap-1 text-xs font-medium">
                            <Star className="size-3.5 fill-amber-400 text-amber-400" />
                            {r.rating}/5
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs text-xs">
                          {r.title ? (
                            <div className="font-medium">{r.title}</div>
                          ) : null}
                          <div className="text-muted-foreground">
                            {r.body ?? "—"}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs">
                          {r.user_name ?? `User #${r.user_id}`}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={r.status} />
                        </TableCell>
                        <TableCell className="text-right">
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
                                  <CheckCircle2 className="size-3.5 text-emerald-600" />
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
                                  <XCircle className="size-3.5 text-amber-600" />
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
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
