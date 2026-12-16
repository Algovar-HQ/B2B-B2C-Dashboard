"use client";

import * as React from "react";
import {
  Ban,
  CheckCircle2,
  Clock,
  Eye,
  RefreshCw,
  Search,
  Store,
  XCircle,
} from "lucide-react";
import { hasAllPermissions } from "@/lib/auth/permissions";
import { COUNTRY_OPTIONS } from "@/lib/data/intl-options";
import { useAuthContext } from "@/providers/auth-provider";
import {
  useSellerDetail,
  useSellersList,
  useSellerVerifications,
  useVerifySeller,
} from "@/features/sellers/hooks/use-sellers";
import {
  type ListSellersQuery,
  type SellerStore,
  type SellerVerificationStatus,
  verifySellerSchema,
} from "@/features/sellers/schemas/sellers.schema";
import {
  AttachedDocumentsSection,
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

type StatusFilter = "all" | SellerVerificationStatus;
type PayoutHoldFilter = "all" | "hold" | "active";

export function AdminSellersView() {
  const { user } = useAuthContext();
  const canVerify = hasAllPermissions(user?.permissions, ["seller:write"]);

  const [page, setPage] = React.useState(1);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [countryFilter, setCountryFilter] = React.useState<string>("all");
  const [payoutHoldFilter, setPayoutHoldFilter] =
    React.useState<PayoutHoldFilter>("all");
  const [searchInput, setSearchInput] = React.useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);

  const [selectedSellerId, setSelectedSellerId] = React.useState<string | null>(
    null,
  );

  const queryParams: ListSellersQuery = React.useMemo(
    () => ({
      page,
      limit: 20,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(statusFilter !== "all" ? { verification_status: statusFilter } : {}),
      ...(countryFilter !== "all" ? { country_code: countryFilter } : {}),
      ...(payoutHoldFilter === "hold"
        ? { payout_hold: true }
        : payoutHoldFilter === "active"
          ? { payout_hold: false }
          : {}),
    }),
    [page, debouncedSearch, statusFilter, countryFilter, payoutHoldFilter],
  );

  const listQuery = useSellersList(queryParams);
  const totalCountQuery = useSellersList({ page: 1, limit: 1 });
  const pendingCountQuery = useSellersList({
    page: 1,
    limit: 1,
    verification_status: "pending",
  });
  const approvedCountQuery = useSellersList({
    page: 1,
    limit: 1,
    verification_status: "approved",
  });
  const payoutHoldCountQuery = useSellersList({
    page: 1,
    limit: 1,
    payout_hold: true,
  });

  const statItems: CompactStatItem[] = [
    {
      label: "Total Stores",
      value: String(totalCountQuery.data?.meta.total ?? "—"),
      unit: "Registered",
      icon: Store,
    },
    {
      label: "Pending KYC",
      value: String(pendingCountQuery.data?.meta.total ?? "—"),
      unit: "Awaiting review",
      icon: Clock,
    },
    {
      label: "Approved Stores",
      value: String(approvedCountQuery.data?.meta.total ?? "—"),
      unit: "Live storefronts",
      icon: CheckCircle2,
    },
    {
      label: "Payout Hold",
      value: String(payoutHoldCountQuery.data?.meta.total ?? "—"),
      unit: "Restricted",
      icon: Ban,
    },
  ];

  const selectedFromList =
    listQuery.data?.items.find((s) => s.id === selectedSellerId) ?? null;

  function handleStatusChange(next: string) {
    setStatusFilter(next as StatusFilter);
    setPage(1);
  }

  function handleCountryChange(next: string) {
    setCountryFilter(next);
    setPage(1);
  }

  function handlePayoutHoldChange(next: PayoutHoldFilter) {
    setPayoutHoldFilter(next);
    setPage(1);
  }

  function handleSearchChange(next: string) {
    setSearchInput(next);
    setPage(1);
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Seller Stores & Approvals"
        description="Review seller store onboarding submissions, KYC documents, verification snapshots, and approve or reject stores."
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
              void payoutHoldCountQuery.refetch();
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
            <Tabs value={statusFilter} onValueChange={handleStatusChange}>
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
              <div className="relative min-w-56 flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search store, slug, legal name, TIN..."
                  className="h-9 rounded-md pl-8 text-xs"
                  aria-label="Search seller stores"
                />
              </div>

              <select
                value={countryFilter}
                onChange={(e) => handleCountryChange(e.target.value)}
                aria-label="Filter by country"
                className={QUEUE_SELECT_CLASS}
              >
                <option value="all">All Countries</option>
                {COUNTRY_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label} ({c.value})
                  </option>
                ))}
              </select>

              <select
                value={payoutHoldFilter}
                onChange={(e) =>
                  handlePayoutHoldChange(e.target.value as PayoutHoldFilter)
                }
                aria-label="Filter by payout hold"
                className={QUEUE_SELECT_CLASS}
              >
                <option value="all">All Payout States</option>
                <option value="hold">Payout Hold</option>
                <option value="active">Payouts Active</option>
              </select>
            </div>
          </div>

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
                  <TableHead className="px-3 text-xs">Store</TableHead>
                  <TableHead className="px-3 text-xs">Contact</TableHead>
                  <TableHead className="px-3 text-xs">Market & B2B</TableHead>
                  <TableHead className="px-3 text-xs">Registration</TableHead>
                  <TableHead className="px-3 text-xs">Payouts</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-xs">Created</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {listQuery.isLoading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <TableRow key={idx}>
                      <TableCell colSpan={8} className="px-3 py-3">
                        <Skeleton className="h-6 w-full rounded-sm" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : !listQuery.data || listQuery.data.items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="px-3 py-10 text-center text-xs text-muted-foreground"
                    >
                      No seller stores match the current filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  listQuery.data.items.map((seller) => (
                    <TableRow key={seller.id}>
                      <TableCell className="px-3 py-2.5">
                        <div className="space-y-0.5">
                          <p className="text-xs font-medium text-foreground">
                            {seller.store_name}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {seller.legal_name} ·{" "}
                            <span className="font-mono">
                              /{seller.store_slug}
                            </span>
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        <p className="text-foreground">{seller.email ?? "—"}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {seller.phone ?? "—"}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        <div className="flex items-center gap-1.5">
                          <Badge
                            variant="outline"
                            className="rounded-sm font-mono text-[11px]"
                          >
                            {seller.country_code}
                          </Badge>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {seller.default_currency_code}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                          Min: {seller.b2b_min_order_value}{" "}
                          {seller.b2b_min_order_currency_code}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        <p className="font-mono text-[11px] text-foreground">
                          {seller.trade_license_number ?? "No license"}
                        </p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {seller.tax_id ? `TIN: ${seller.tax_id}` : "—"}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <Badge
                          variant={seller.payout_hold ? "warning" : "secondary"}
                          className="rounded-sm text-[11px]"
                        >
                          {seller.payout_hold ? "On Hold" : "Active"}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <StatusBadge status={seller.verification_status} />
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs text-muted-foreground tabular-nums">
                        {formatShortDate(seller.created_at)}
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedSellerId(seller.id)}
                          className="h-7 rounded-md px-2.5 text-xs"
                        >
                          <Eye className="size-3.5" />
                          Review
                        </Button>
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

      <SellerReviewSheet
        sellerId={selectedSellerId}
        initialSeller={selectedFromList}
        canVerify={canVerify}
        onClose={() => setSelectedSellerId(null)}
      />
    </div>
  );
}

function SellerReviewSheet({
  sellerId,
  initialSeller,
  canVerify,
  onClose,
}: {
  sellerId: string | null;
  initialSeller: SellerStore | null;
  canVerify: boolean;
  onClose: () => void;
}) {
  const detailQuery = useSellerDetail(sellerId);
  const verificationsQuery = useSellerVerifications(sellerId);

  const seller = detailQuery.data ?? initialSeller;

  const addressSummary = seller
    ? [
        seller.address_line1,
        seller.address_line2,
        seller.city,
        seller.region,
        seller.postal_code,
      ]
        .filter(Boolean)
        .join(", ") || null
    : null;

  return (
    <Sheet open={Boolean(sellerId)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="border-b border-border">
          <div className="flex items-center gap-2 pr-6">
            <SheetTitle className="text-base">
              {seller?.store_name ?? "Seller Store Details"}
            </SheetTitle>
            {seller ? (
              <StatusBadge status={seller.verification_status} />
            ) : null}
          </div>
          <SheetDescription className="text-xs">
            {seller
              ? `Store #${seller.id} · /${seller.store_slug} · Created ${formatDateTime(seller.created_at)}`
              : "Loading seller store..."}
          </SheetDescription>
        </SheetHeader>

        {seller ? (
          <div className="space-y-5 p-4">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <DetailField label="Legal Name" value={seller.legal_name} />
              <DetailField
                label="Store Slug"
                value={`/${seller.store_slug}`}
                mono
              />
              <DetailField label="Business Email" value={seller.email} />
              <DetailField label="Phone" value={seller.phone} mono />
              <DetailField
                label="Trade License"
                value={seller.trade_license_number}
                mono
              />
              <DetailField label="Tax ID (TIN)" value={seller.tax_id} mono />
              <DetailField
                label="VAT / BIN Number"
                value={seller.vat_number}
                mono
              />
              <DetailField
                label="Market / Currency"
                value={`${seller.country_code} · ${seller.default_currency_code}`}
                mono
              />
              <DetailField
                label="B2B Minimum Order"
                value={`${seller.b2b_min_order_value} ${seller.b2b_min_order_currency_code}`}
                mono
              />
              <DetailField
                label="Approved At"
                value={formatDateTime(seller.approved_at)}
              />
            </div>

            {addressSummary ? (
              <DetailField label="Store Address" value={addressSummary} />
            ) : null}

            {seller.description ? (
              <DetailField
                label="Store Description"
                value={seller.description}
              />
            ) : null}

            {seller.rejection_reason ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                <p className="font-semibold">Previous Rejection Note</p>
                <p className="mt-0.5">{seller.rejection_reason}</p>
              </div>
            ) : null}

            <Separator />

            <AttachedDocumentsSection ownerType="seller" ownerId={seller.id} />

            <Separator />

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Verification Submissions
              </h3>
              {verificationsQuery.isLoading ? (
                <Skeleton className="h-14 w-full rounded-md" />
              ) : verificationsQuery.isError ? (
                <p className="rounded-sm border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                  {extractErrorMessage(
                    verificationsQuery.error,
                    "Unable to load verification history.",
                  )}
                </p>
              ) : !verificationsQuery.data ||
                verificationsQuery.data.length === 0 ? (
                <p className="rounded-sm border border-dashed border-border bg-muted/20 px-3 py-2.5 text-xs text-muted-foreground">
                  No verification snapshots recorded.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {verificationsQuery.data.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex flex-col justify-between gap-1 rounded-md border border-border bg-card px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-muted-foreground">
                          Submission #{entry.id}
                        </span>
                        <StatusBadge status={entry.status} />
                      </div>
                      <p className="text-[11px] text-muted-foreground tabular-nums">
                        Submitted {formatDateTime(entry.submitted_at)}
                        {entry.reviewed_at
                          ? ` · Reviewed ${formatDateTime(entry.reviewed_at)}`
                          : ""}
                      </p>
                      {entry.review_note ? (
                        <p className="text-xs text-foreground">
                          {entry.review_note}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Separator />

            <SellerVerifyForm
              key={seller.id}
              seller={seller}
              canVerify={canVerify}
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

function SellerVerifyForm({
  seller,
  canVerify,
  onClose,
}: {
  seller: SellerStore;
  canVerify: boolean;
  onClose: () => void;
}) {
  const verifyMutation = useVerifySeller();

  const [decision, setDecision] = React.useState<"approved" | "rejected">(
    seller.verification_status === "rejected" ? "rejected" : "approved",
  );
  const [payoutHold, setPayoutHold] = React.useState(seller.payout_hold);
  const [reviewNote, setReviewNote] = React.useState(
    seller.rejection_reason ?? "",
  );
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
      payout_hold: payoutHold,
      ...(reviewNote.trim() ? { review_note: reviewNote.trim() } : {}),
    };

    const parsed = verifySellerSchema.safeParse(payload);
    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? "Please review the form inputs.",
      );
      return;
    }

    try {
      const updated = await verifyMutation.mutateAsync({
        id: seller.id,
        payload: parsed.data,
      });
      setSuccessMessage(
        `Store ${updated.store_name} marked as ${updated.verification_status}.`,
      );
    } catch (error) {
      setFormError(extractErrorMessage(error, "Store verification failed."));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Store Approval Decision
                </h3>
                <p className="text-xs text-muted-foreground">
                  Approve this storefront for marketplace selling, manage payout
                  hold, or reject with feedback.
                </p>
              </div>

              {!canVerify ? (
                <p className="rounded-md border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                  Read-only access: your role does not include{" "}
                  <span className="font-mono">seller:write</span>.
                </p>
              ) : null}

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={decision === "approved" ? "default" : "outline"}
                  size="sm"
                  disabled={!canVerify || verifyMutation.isPending}
                  onClick={() => setDecision("approved")}
                  className="rounded-md text-xs"
                >
                  <CheckCircle2 className="size-3.5" />
                  Approve Store
                </Button>
                <Button
                  type="button"
                  variant={decision === "rejected" ? "destructive" : "outline"}
                  size="sm"
                  disabled={!canVerify || verifyMutation.isPending}
                  onClick={() => setDecision("rejected")}
                  className="rounded-md text-xs"
                >
                  <XCircle className="size-3.5" />
                  Reject Store
                </Button>
              </div>

              <div className="rounded-md border border-border bg-muted/20 p-3">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={payoutHold}
                    disabled={!canVerify || verifyMutation.isPending}
                    onChange={(e) => setPayoutHold(e.target.checked)}
                    className="size-3.5 rounded-xs accent-primary"
                  />
                  Place payouts on hold
                </label>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="review_note" className="text-xs">
                  Review Note{" "}
                  {decision === "rejected" ? (
                    <span className="text-destructive">*</span>
                  ) : (
                    <span className="text-muted-foreground">(optional)</span>
                  )}
                </Label>
                <textarea
                  id="review_note"
                  value={reviewNote}
                  disabled={!canVerify || verifyMutation.isPending}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder={
                    decision === "rejected"
                      ? "Explain what must be corrected before resubmission..."
                      : "Optional internal verification note..."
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
                  disabled={!canVerify || verifyMutation.isPending}
                  className="rounded-md text-xs"
                >
                  {verifyMutation.isPending
                    ? "Saving..."
                    : decision === "approved"
                      ? "Save Approval"
                      : "Confirm Rejection"}
                </Button>
              </div>
            </form>
  );
}
