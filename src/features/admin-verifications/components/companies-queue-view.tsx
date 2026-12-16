"use client";

import * as React from "react";
import { Building2, CheckCircle2, Search, XCircle } from "lucide-react";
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
import type { AdminCompanyQueueItem } from "@/features/admin-verifications/api/admin-verifications.api";
import {
  useAdminCompaniesQueue,
  useVerifyCompany,
} from "@/features/admin-verifications/hooks/use-admin-verifications";
import { ApiError } from "@/lib/api/errors";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  return err instanceof Error ? err.message : "Request failed.";
}

export function CompaniesQueueView() {
  const [statusFilter, setStatusFilter] = React.useState<string>("pending");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(15);

  const query = useAdminCompaniesQueue({
    verification_status: statusFilter || undefined,
    search: search.trim() || undefined,
    page,
    page_size: pageSize,
  });
  const verifyCompany = useVerifyCompany();

  const [selected, setSelected] = React.useState<AdminCompanyQueueItem | null>(
    null,
  );
  const [decision, setDecision] = React.useState<"verified" | "rejected">(
    "verified",
  );
  const [isTaxExempt, setIsTaxExempt] = React.useState(false);
  const [taxExemptRef, setTaxExemptRef] = React.useState("");
  const [taxExemptUntil, setTaxExemptUntil] = React.useState("");
  const [rejectionReason, setRejectionReason] = React.useState("");
  const [modalError, setModalError] = React.useState<string | null>(null);

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;

  const openReview = (
    company: AdminCompanyQueueItem,
    nextDecision: "verified" | "rejected",
  ) => {
    setSelected(company);
    setDecision(nextDecision);
    setIsTaxExempt(company.is_tax_exempt);
    setTaxExemptRef("");
    setTaxExemptUntil("");
    setRejectionReason(company.rejection_reason ?? "");
    setModalError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setModalError(null);
    if (decision === "rejected" && rejectionReason.trim().length < 3) {
      setModalError("Please enter a rejection reason (at least 3 characters).");
      return;
    }

    try {
      await verifyCompany.mutateAsync({
        id: selected.id,
        payload: {
          decision,
          ...(decision === "verified"
            ? {
                is_tax_exempt: isTaxExempt,
                tax_exempt_reference: taxExemptRef.trim() || null,
                tax_exempt_until: taxExemptUntil.trim() || null,
              }
            : { rejection_reason: rejectionReason.trim() }),
        },
      });
      toast.success(
        decision === "verified"
          ? `Verified company "${selected.legal_name}".`
          : `Rejected company "${selected.legal_name}".`,
      );
      setSelected(null);
    } catch (err) {
      setModalError(formatError(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="B2B Companies & KYB Verification"
        description="Inspect corporate buyer registrations, tax exemption claims, and approve or reject KYB."
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="size-4 text-primary" />
              Company Verification Queue
            </CardTitle>
            <CardDescription className="text-xs">
              Filter by verification status or search legal name, trade license, tax ID, or email.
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
                placeholder="Search companies..."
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
                    <TableHead>Company</TableHead>
                    <TableHead>Country / Currency</TableHead>
                    <TableHead>Tax / License</TableHead>
                    <TableHead>Docs / Tax Regs</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.length === 0 ? (
                    <TableEmptyRow colSpan={6} />
                  ) : (
                    items.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell>
                          <div className="font-medium">{c.legal_name}</div>
                          <div className="text-xs text-muted-foreground">
                            {c.created_by.full_name}
                            {c.email ? ` • ${c.email}` : ""}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {c.country_code} / {c.default_currency_code}
                        </TableCell>
                        <TableCell className="text-xs">
                          <div>{c.tax_id ?? c.vat_number ?? "—"}</div>
                          <div className="text-muted-foreground">
                            {c.trade_license_number ?? "No trade license"}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs tabular-nums">
                          <Badge variant="secondary" className="mr-1 text-[10px]">
                            {c.documents_count} docs
                          </Badge>
                          <Badge variant="outline" className="text-[10px]">
                            {c.tax_registrations_count} tax
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={c.verification_status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openReview(c, "verified")}
                            >
                              <CheckCircle2 className="size-3.5" />
                              Verify
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => openReview(c, "rejected")}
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
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {decision === "verified" ? "Verify Company KYB" : "Reject Company KYB"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              {selected?.legal_name} ({selected?.country_code})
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
                variant={decision === "verified" ? "default" : "outline"}
                onClick={() => setDecision("verified")}
              >
                Approve / Verify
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

            {decision === "verified" ? (
              <div className="space-y-3">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                  <Checkbox
                    checked={isTaxExempt}
                    onCheckedChange={(v) => setIsTaxExempt(v === true)}
                  />
                  Mark Company as Tax Exempt
                </label>
                {isTaxExempt ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="tax-exempt-ref">Exemption Reference</Label>
                      <Input
                        id="tax-exempt-ref"
                        value={taxExemptRef}
                        onChange={(e) => setTaxExemptRef(e.target.value)}
                        placeholder="EXEMPT-2026-01"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="tax-exempt-until">Valid Until</Label>
                      <Input
                        id="tax-exempt-until"
                        type="date"
                        value={taxExemptUntil}
                        onChange={(e) => setTaxExemptUntil(e.target.value)}
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="company-reject-reason">Rejection Reason</Label>
                <Input
                  id="company-reject-reason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Trade license document expired or illegible"
                  required
                />
              </div>
            )}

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
                loading={verifyCompany.isPending}
              >
                {decision === "verified" ? "Confirm Verification" : "Reject Company"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
