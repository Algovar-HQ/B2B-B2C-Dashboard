"use client";

import * as React from "react";
import {
  CheckCircle2,
  Clock,
  ReceiptText,
  RefreshCw,
  Search,
  Star,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  QUEUE_SELECT_CLASS,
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
import type { AdminTaxRegistrationItem } from "@/features/admin-verifications/api/admin-verifications.api";
import {
  useAdminTaxRegistrations,
  useVerifyTaxRegistration,
} from "@/features/admin-verifications/hooks/use-admin-verifications";
import { ApiError } from "@/lib/api/errors";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  return err instanceof Error ? err.message : "Request failed.";
}

export function TaxRegistrationsView() {
  const [statusFilter, setStatusFilter] = React.useState<string>("");
  const [ownerTypeFilter, setOwnerTypeFilter] = React.useState<string>("");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(15);

  const query = useAdminTaxRegistrations({
    status: statusFilter || undefined,
    owner_type: ownerTypeFilter || undefined,
    search: search.trim() || undefined,
    page,
    page_size: pageSize,
  });
  const totalCountQuery = useAdminTaxRegistrations({ page: 1, page_size: 1 });
  const pendingCountQuery = useAdminTaxRegistrations({
    status: "pending",
    page: 1,
    page_size: 1,
  });
  const verifiedCountQuery = useAdminTaxRegistrations({
    status: "verified",
    page: 1,
    page_size: 1,
  });
  const rejectedCountQuery = useAdminTaxRegistrations({
    status: "rejected",
    page: 1,
    page_size: 1,
  });
  const verifyTax = useVerifyTaxRegistration();

  const statItems: CompactStatItem[] = [
    {
      label: "Total Registrations",
      value: String(totalCountQuery.data?.total ?? "—"),
      unit: "Submitted",
      icon: ReceiptText,
    },
    {
      label: "Pending Review",
      value: String(pendingCountQuery.data?.total ?? "—"),
      unit: "Awaiting check",
      icon: Clock,
    },
    {
      label: "Verified IDs",
      value: String(verifiedCountQuery.data?.total ?? "—"),
      unit: "Approved",
      icon: CheckCircle2,
    },
    {
      label: "Rejected",
      value: String(rejectedCountQuery.data?.total ?? "—"),
      unit: "Needs update",
      icon: XCircle,
    },
  ];

  const [selected, setSelected] =
    React.useState<AdminTaxRegistrationItem | null>(null);
  const [statusDecision, setStatusDecision] = React.useState<
    "verified" | "rejected"
  >("verified");
  const [rejectionReason, setRejectionReason] = React.useState("");
  const [modalError, setModalError] = React.useState<string | null>(null);

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;

  const openModal = (
    item: AdminTaxRegistrationItem,
    nextStatus: "verified" | "rejected",
  ) => {
    setSelected(item);
    setStatusDecision(nextStatus);
    setRejectionReason(item.rejection_reason ?? "");
    setModalError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setModalError(null);
    if (statusDecision === "rejected" && !rejectionReason.trim()) {
      setModalError("Rejection reason is required.");
      return;
    }

    try {
      await verifyTax.mutateAsync({
        id: selected.id,
        payload: {
          status: statusDecision,
          ...(statusDecision === "rejected"
            ? { rejection_reason: rejectionReason.trim() }
            : {}),
        },
      });
      toast.success(
        statusDecision === "verified"
          ? `Verified tax registration ${selected.tax_id}.`
          : `Rejected tax registration ${selected.tax_id}.`,
      );
      setSelected(null);
    } catch (err) {
      setModalError(formatError(err));
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Country Tax Registrations"
        description="Verify or reject VAT, GST, TIN, and sales tax registrations submitted by B2B companies and sellers."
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
              void verifiedCountQuery.refetch();
              void rejectedCountQuery.refetch();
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
                setStatusFilter(next === "all" ? "" : next);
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
                <TabsTrigger value="verified" className="rounded-sm text-xs">
                  Verified
                </TabsTrigger>
                <TabsTrigger value="rejected" className="rounded-sm text-xs">
                  Rejected
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-56 flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search tax ID or owner..."
                  className="h-9 rounded-md pl-8 text-xs"
                />
              </div>
              <select
                aria-label="Filter by owner type"
                value={ownerTypeFilter}
                onChange={(e) => {
                  setOwnerTypeFilter(e.target.value);
                  setPage(1);
                }}
                className={QUEUE_SELECT_CLASS}
              >
                <option value="">All Owners</option>
                <option value="seller">Sellers</option>
                <option value="company">B2B Companies</option>
              </select>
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
                  <TableHead className="px-3 text-xs">Owner</TableHead>
                  <TableHead className="px-3 text-xs">Country</TableHead>
                  <TableHead className="px-3 text-xs">Tax Type & ID</TableHead>
                  <TableHead className="px-3 text-xs">Primary / Expiry</TableHead>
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
                      <TableCell className="px-3 py-2.5">
                        <div className="text-xs font-medium text-foreground">
                          {r.owner_name}
                        </div>
                        <Badge
                          variant="secondary"
                          className="mt-0.5 rounded-sm text-[10px]"
                        >
                          {r.owner_type}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        <span className="font-mono font-medium">
                          {r.country_code}
                        </span>{" "}
                        — {r.country_name}
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <Badge
                          variant="outline"
                          className="mr-1.5 rounded-sm text-[10px]"
                        >
                          {r.tax_type}
                        </Badge>
                        <span className="font-mono text-xs font-medium">
                          {r.tax_id}
                        </span>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        {r.is_primary ? (
                          <Badge className="mr-1 rounded-sm text-[10px]">
                            <Star className="size-3" />
                            Primary
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">Secondary</span>
                        )}
                        <div className="text-[11px] text-muted-foreground tabular-nums">
                          {r.expires_on ? `Exp: ${r.expires_on}` : "No expiry"}
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <StatusBadge status={r.status} />
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openModal(r, "verified")}
                            className="h-7 rounded-md px-2.5 text-xs"
                          >
                            <CheckCircle2 className="size-3.5" />
                            Verify
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openModal(r, "rejected")}
                            className="h-7 rounded-md px-2 text-xs text-destructive"
                          >
                            <XCircle className="size-3.5" />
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
          </div>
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
            <SheetTitle className="text-base">
              {statusDecision === "verified"
                ? "Verify Tax Registration"
                : "Reject Tax Registration"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              {selected?.owner_name} • {selected?.country_code} ({selected?.tax_type}:{" "}
              {selected?.tax_id})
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
                variant={statusDecision === "verified" ? "default" : "outline"}
                onClick={() => setStatusDecision("verified")}
              >
                Verify
              </Button>
              <Button
                type="button"
                size="sm"
                className="rounded-md text-xs"
                variant={statusDecision === "rejected" ? "destructive" : "outline"}
                onClick={() => setStatusDecision("rejected")}
              >
                Reject
              </Button>
            </div>
            {statusDecision === "rejected" ? (
              <div className="space-y-1.5">
                <Label htmlFor="tax-reg-reject">Rejection Reason</Label>
                <Input
                  id="tax-reg-reject"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Tax ID not found in national registry"
                  required
                />
              </div>
            ) : null}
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
                variant={statusDecision === "rejected" ? "destructive" : "default"}
                loading={verifyTax.isPending}
              >
                {statusDecision === "verified"
                  ? "Confirm Verification"
                  : "Reject Registration"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
