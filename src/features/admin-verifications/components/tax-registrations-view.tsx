"use client";

import * as React from "react";
import { CheckCircle2, ReceiptText, Search, Star, XCircle } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TablePagination } from "@/components/common/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  const verifyTax = useVerifyTaxRegistration();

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
    <div className="space-y-6">
      <PageHeader
        title="Country Tax Registrations"
        description="Verify or reject VAT, GST, TIN, and sales tax registrations submitted by B2B companies and sellers."
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <ReceiptText className="size-4 text-primary" />
              Tax Registration Queue
            </CardTitle>
            <CardDescription className="text-xs">
              Country-scoped tax IDs used for invoicing, reverse-charge VAT, and exemptions.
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
                placeholder="Search tax ID or owner..."
                className="h-8 w-52 pl-8 text-xs"
              />
            </div>
            <select
              aria-label="Filter by owner type"
              value={ownerTypeFilter}
              onChange={(e) => {
                setOwnerTypeFilter(e.target.value);
                setPage(1);
              }}
              className="h-8 rounded-md border border-input bg-transparent px-2.5 text-xs"
            >
              <option value="">All Owners</option>
              <option value="seller">Sellers</option>
              <option value="company">B2B Companies</option>
            </select>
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
              <option value="verified">Verified</option>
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
                    <TableHead>Owner</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>Tax Type & ID</TableHead>
                    <TableHead>Primary / Expiry</TableHead>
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
                        <TableCell>
                          <div className="font-medium">{r.owner_name}</div>
                          <Badge variant="secondary" className="mt-0.5 text-[10px]">
                            {r.owner_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs">
                          <span className="font-mono font-medium">
                            {r.country_code}
                          </span>{" "}
                          — {r.country_name}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="mr-1.5 text-[10px]">
                            {r.tax_type}
                          </Badge>
                          <span className="font-mono text-xs font-medium">
                            {r.tax_id}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs">
                          {r.is_primary ? (
                            <Badge className="mr-1 text-[10px]">
                              <Star className="size-3" />
                              Primary
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">Secondary</span>
                          )}
                          <div className="text-muted-foreground">
                            {r.expires_on ? `Exp: ${r.expires_on}` : "No expiry"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={r.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openModal(r, "verified")}
                            >
                              <CheckCircle2 className="size-3.5" />
                              Verify
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => openModal(r, "rejected")}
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

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {statusDecision === "verified"
                ? "Verify Tax Registration"
                : "Reject Tax Registration"}
            </DialogTitle>
            <DialogDescription>
              {selected?.owner_name} • {selected?.country_code} ({selected?.tax_type}:{" "}
              {selected?.tax_id})
            </DialogDescription>
          </DialogHeader>
          {modalError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {modalError}
            </div>
          ) : null}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={statusDecision === "verified" ? "default" : "outline"}
                onClick={() => setStatusDecision("verified")}
              >
                Verify
              </Button>
              <Button
                type="button"
                size="sm"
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
                variant={statusDecision === "rejected" ? "destructive" : "default"}
                loading={verifyTax.isPending}
              >
                {statusDecision === "verified"
                  ? "Confirm Verification"
                  : "Reject Registration"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
