"use client";

import * as React from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { hasAllPermissions } from "@/lib/auth/permissions";
import { COUNTRY_OPTIONS } from "@/lib/data/intl-options";
import { useAuthContext } from "@/providers/auth-provider";
import {
  useCompaniesList,
  useCompanyDetail,
  useVerifyCompany,
} from "@/features/companies/hooks/use-companies";
import {
  type CompanyRecord,
  type CompanyVerificationStatus,
  type ListCompaniesQuery,
  verifyCompanySchema,
} from "@/features/companies/schemas/companies.schema";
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

type StatusFilter = "all" | CompanyVerificationStatus;
type TaxExemptFilter = "all" | "exempt" | "standard";

export function AdminCompaniesView() {
  const { user } = useAuthContext();
  const canVerify = hasAllPermissions(user?.permissions, ["company:write"]);

  const [page, setPage] = React.useState(1);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [countryFilter, setCountryFilter] = React.useState<string>("all");
  const [taxExemptFilter, setTaxExemptFilter] =
    React.useState<TaxExemptFilter>("all");
  const [searchInput, setSearchInput] = React.useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);

  const [selectedCompanyId, setSelectedCompanyId] = React.useState<
    string | null
  >(null);

  const queryParams: ListCompaniesQuery = React.useMemo(
    () => ({
      page,
      limit: 20,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(statusFilter !== "all" ? { verification_status: statusFilter } : {}),
      ...(countryFilter !== "all" ? { country_code: countryFilter } : {}),
      ...(taxExemptFilter === "exempt"
        ? { is_tax_exempt: true }
        : taxExemptFilter === "standard"
          ? { is_tax_exempt: false }
          : {}),
    }),
    [page, debouncedSearch, statusFilter, countryFilter, taxExemptFilter],
  );

  const listQuery = useCompaniesList(queryParams);
  const totalCountQuery = useCompaniesList({ page: 1, limit: 1 });
  const pendingCountQuery = useCompaniesList({
    page: 1,
    limit: 1,
    verification_status: "pending",
  });
  const verifiedCountQuery = useCompaniesList({
    page: 1,
    limit: 1,
    verification_status: "verified",
  });
  const taxExemptCountQuery = useCompaniesList({
    page: 1,
    limit: 1,
    is_tax_exempt: true,
  });

  const statItems: CompactStatItem[] = [
    {
      label: "Total Companies",
      value: String(totalCountQuery.data?.meta.total ?? "—"),
      unit: "Registered",
      icon: Building2,
    },
    {
      label: "Pending KYB",
      value: String(pendingCountQuery.data?.meta.total ?? "—"),
      unit: "Awaiting review",
      icon: Clock,
    },
    {
      label: "Verified Buyers",
      value: String(verifiedCountQuery.data?.meta.total ?? "—"),
      unit: "Approved",
      icon: CheckCircle2,
    },
    {
      label: "Tax Exempt",
      value: String(taxExemptCountQuery.data?.meta.total ?? "—"),
      unit: "Companies",
      icon: ShieldCheck,
    },
  ];

  const selectedFromList =
    listQuery.data?.items.find((c) => c.id === selectedCompanyId) ?? null;

  function handleStatusChange(next: string) {
    setStatusFilter(next as StatusFilter);
    setPage(1);
  }

  function handleCountryChange(next: string) {
    setCountryFilter(next);
    setPage(1);
  }

  function handleTaxExemptChange(next: TaxExemptFilter) {
    setTaxExemptFilter(next);
    setPage(1);
  }

  function handleSearchChange(next: string) {
    setSearchInput(next);
    setPage(1);
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="B2B Companies & Verification"
        description="Inspect corporate B2B buyer registrations, review KYB documents, and approve or reject verification."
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
              void verifiedCountQuery.refetch();
              void taxExemptCountQuery.refetch();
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
                  value={searchInput}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search name, email, license, TIN..."
                  className="h-9 rounded-md pl-8 text-xs"
                  aria-label="Search B2B companies"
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
                value={taxExemptFilter}
                onChange={(e) =>
                  handleTaxExemptChange(e.target.value as TaxExemptFilter)
                }
                aria-label="Filter by tax exemption"
                className={QUEUE_SELECT_CLASS}
              >
                <option value="all">All Tax Statuses</option>
                <option value="exempt">Tax Exempt</option>
                <option value="standard">Standard Tax</option>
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
                  <TableHead className="px-3 text-xs">Company</TableHead>
                  <TableHead className="px-3 text-xs">Contact</TableHead>
                  <TableHead className="px-3 text-xs">Market</TableHead>
                  <TableHead className="px-3 text-xs">
                    Registration & Tax
                  </TableHead>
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
                      No B2B companies match the current filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  listQuery.data.items.map((company) => (
                    <TableRow key={company.id}>
                      <TableCell className="px-3 py-2.5">
                        <div className="space-y-0.5">
                          <p className="text-xs font-medium text-foreground">
                            {company.legal_name}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {company.trading_name
                              ? `${company.trading_name} · `
                              : ""}
                            <span className="font-mono">#{company.id}</span>
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        <p className="text-foreground">
                          {company.email ?? "—"}
                        </p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {company.phone ?? "—"}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        <div className="flex items-center gap-1.5">
                          <Badge
                            variant="outline"
                            className="rounded-sm font-mono text-[11px]"
                          >
                            {company.country_code}
                          </Badge>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {company.default_currency_code}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        <p className="font-mono text-[11px] text-foreground">
                          {company.trade_license_number ?? "No license"}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {company.tax_id ? `TIN: ${company.tax_id}` : "—"}
                          </span>
                          {company.is_tax_exempt ? (
                            <Badge
                              variant="info"
                              className="rounded-sm text-[10px]"
                            >
                              Tax Exempt
                            </Badge>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <StatusBadge status={company.verification_status} />
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs text-muted-foreground tabular-nums">
                        {formatShortDate(company.created_at)}
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedCompanyId(company.id)}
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

      <CompanyReviewSheet
        companyId={selectedCompanyId}
        initialCompany={selectedFromList}
        canVerify={canVerify}
        onClose={() => setSelectedCompanyId(null)}
      />
    </div>
  );
}

function CompanyReviewSheet({
  companyId,
  initialCompany,
  canVerify,
  onClose,
}: {
  companyId: string | null;
  initialCompany: CompanyRecord | null;
  canVerify: boolean;
  onClose: () => void;
}) {
  const detailQuery = useCompanyDetail(companyId);
  const company = detailQuery.data ?? initialCompany;

  return (
    <Sheet open={Boolean(companyId)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="border-b border-border">
          <div className="flex items-center gap-2 pr-6">
            <SheetTitle className="text-base">
              {company?.legal_name ?? "Company Details"}
            </SheetTitle>
            {company ? (
              <StatusBadge status={company.verification_status} />
            ) : null}
          </div>
          <SheetDescription className="text-xs">
            {company
              ? `Company #${company.id} · Submitted ${formatDateTime(company.created_at)}`
              : "Loading company record..."}
          </SheetDescription>
        </SheetHeader>

        {company ? (
          <div className="space-y-5 p-4">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <DetailField label="Legal Name" value={company.legal_name} />
              <DetailField label="Trading Name" value={company.trading_name} />
              <DetailField label="Business Email" value={company.email} />
              <DetailField label="Phone" value={company.phone} mono />
              <DetailField
                label="Trade License"
                value={company.trade_license_number}
                mono
              />
              <DetailField label="Tax ID (TIN)" value={company.tax_id} mono />
              <DetailField
                label="VAT / BIN Number"
                value={company.vat_number}
                mono
              />
              <DetailField
                label="Market / Currency"
                value={`${company.country_code} · ${company.default_currency_code}`}
                mono
              />
              <DetailField label="Timezone" value={company.timezone} mono />
              <DetailField
                label="Verified At"
                value={formatDateTime(company.verified_at)}
              />
            </div>

            {company.rejection_reason ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                <p className="font-semibold">Previous Rejection Reason</p>
                <p className="mt-0.5">{company.rejection_reason}</p>
              </div>
            ) : null}

            <Separator />

            <AttachedDocumentsSection
              ownerType="company"
              ownerId={company.id}
            />

            <Separator />

            <CompanyVerifyForm
              key={company.id}
              company={company}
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

function CompanyVerifyForm({
  company,
  canVerify,
  onClose,
}: {
  company: CompanyRecord;
  canVerify: boolean;
  onClose: () => void;
}) {
  const verifyMutation = useVerifyCompany();

  const [decision, setDecision] = React.useState<"verified" | "rejected">(
    company.verification_status === "rejected" ? "rejected" : "verified",
  );
  const [isTaxExempt, setIsTaxExempt] = React.useState(company.is_tax_exempt);
  const [taxExemptReference, setTaxExemptReference] = React.useState(
    company.tax_exempt_reference ?? "",
  );
  const [taxExemptUntil, setTaxExemptUntil] = React.useState(
    company.tax_exempt_until ?? "",
  );
  const [rejectionReason, setRejectionReason] = React.useState(
    company.rejection_reason ?? "",
  );
  const [formError, setFormError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const payload =
      decision === "verified"
        ? {
            decision: "verified" as const,
            is_tax_exempt: isTaxExempt,
            tax_exempt_reference:
              isTaxExempt && taxExemptReference.trim()
                ? taxExemptReference.trim()
                : null,
            tax_exempt_until:
              isTaxExempt && taxExemptUntil.trim()
                ? taxExemptUntil.trim()
                : null,
          }
        : {
            decision: "rejected" as const,
            rejection_reason: rejectionReason.trim(),
          };

    const parsed = verifyCompanySchema.safeParse(payload);
    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? "Please review the form inputs.",
      );
      return;
    }

    try {
      const updated = await verifyMutation.mutateAsync({
        id: company.id,
        payload: parsed.data,
      });
      setSuccessMessage(
        `Company ${updated.legal_name} marked as ${updated.verification_status}.`,
      );
    } catch (error) {
      setFormError(extractErrorMessage(error, "Verification update failed."));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  KYB Verification Decision
                </h3>
                <p className="text-xs text-muted-foreground">
                  Approve corporate buyer access and tax exemption status, or
                  reject with a clear reason.
                </p>
              </div>

              {!canVerify ? (
                <p className="rounded-md border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                  Read-only access: your role does not include{" "}
                  <span className="font-mono">company:write</span>.
                </p>
              ) : null}

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={decision === "verified" ? "default" : "outline"}
                  size="sm"
                  disabled={!canVerify || verifyMutation.isPending}
                  onClick={() => setDecision("verified")}
                  className="rounded-md text-xs"
                >
                  <CheckCircle2 className="size-3.5" />
                  Approve & Verify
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
                  Reject
                </Button>
              </div>

              {decision === "verified" ? (
                <div className="space-y-3 rounded-md border border-border bg-muted/20 p-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                    <input
                      type="checkbox"
                      checked={isTaxExempt}
                      disabled={!canVerify || verifyMutation.isPending}
                      onChange={(e) => setIsTaxExempt(e.target.checked)}
                      className="size-3.5 rounded-xs accent-primary"
                    />
                    Mark company as tax-exempt
                  </label>

                  {isTaxExempt ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label
                          htmlFor="tax_exempt_reference"
                          className="text-xs"
                        >
                          Exemption Reference
                        </Label>
                        <Input
                          id="tax_exempt_reference"
                          value={taxExemptReference}
                          disabled={!canVerify || verifyMutation.isPending}
                          onChange={(e) =>
                            setTaxExemptReference(e.target.value)
                          }
                          placeholder="TAX-EXEMPT-2026-01"
                          className="h-8 rounded-md font-mono text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="tax_exempt_until" className="text-xs">
                          Valid Until (YYYY-MM-DD)
                        </Label>
                        <Input
                          id="tax_exempt_until"
                          type="date"
                          value={taxExemptUntil}
                          disabled={!canVerify || verifyMutation.isPending}
                          onChange={(e) => setTaxExemptUntil(e.target.value)}
                          className="h-8 rounded-md font-mono text-xs"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="rejection_reason" className="text-xs">
                    Rejection Reason <span className="text-destructive">*</span>
                  </Label>
                  <textarea
                    id="rejection_reason"
                    value={rejectionReason}
                    disabled={!canVerify || verifyMutation.isPending}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Explain which registration or tax document is missing or invalid..."
                    className={QUEUE_TEXTAREA_CLASS}
                  />
                </div>
              )}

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
                    : decision === "verified"
                      ? "Save Verification"
                      : "Confirm Rejection"}
                </Button>
              </div>
            </form>
  );
}
