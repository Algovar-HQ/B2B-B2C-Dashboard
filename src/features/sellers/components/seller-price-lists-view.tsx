"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeDollarSign,
  Loader2,
  Plus,
  Search,
  Store,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  Table,
  TableBody,
  TableCell,
  TableEmptyRow,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMySellerQuery } from "../api/sellers.api";
import {
  type PriceListDto,
  useCreatePriceList,
  useDeletePriceList,
  useSellerPriceLists,
  useSellerPricingOptions,
} from "../api/seller-pricing.api";

export function SellerPriceListsView() {
  const router = useRouter();
  const { data: seller, isLoading: loadingSeller } = useMySellerQuery();
  const sellerId = seller?.id;

  const [page, setPage] = React.useState(1);
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"" | "true" | "false">(
    "",
  );
  const [createOpen, setCreateOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<PriceListDto | null>(
    null,
  );

  const [name, setName] = React.useState("");
  const [currencyCode, setCurrencyCode] = React.useState("USD");
  const [countryCode, setCountryCode] = React.useState("");
  const [priority, setPriority] = React.useState("0");
  const [startsAt, setStartsAt] = React.useState("");
  const [endsAt, setEndsAt] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const { data: pageData, isLoading } = useSellerPriceLists(sellerId, {
    page,
    limit: 20,
    search,
    is_active:
      statusFilter === "true"
        ? true
        : statusFilter === "false"
          ? false
          : undefined,
  });
  const { data: options } = useSellerPricingOptions(
    createOpen ? sellerId : undefined,
  );
  const createPriceList = useCreatePriceList(sellerId);
  const deletePriceList = useDeletePriceList(sellerId);

  const currencyOptions = React.useMemo(
    () =>
      (options?.currencies ?? []).map((c) => ({
        value: c.code,
        label: `${c.code} — ${c.name} (${c.minor_unit} dec)`,
      })),
    [options?.currencies],
  );

  const countryOptions = React.useMemo(
    () =>
      (options?.countries ?? []).map((c) => ({
        value: c.code,
        label: `${c.name} (${c.code})`,
      })),
    [options?.countries],
  );

  const openCreate = () => {
    setName("");
    setCurrencyCode(seller?.default_currency_code ?? "USD");
    setCountryCode("");
    setPriority("0");
    setStartsAt("");
    setEndsAt("");
    setIsActive(true);
    setCreateOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Price list name is required.");
      return;
    }
    try {
      const created = await createPriceList.mutateAsync({
        name: name.trim(),
        currency_code: currencyCode,
        country_code: countryCode || null,
        priority: Number(priority) || 0,
        starts_at: startsAt ? new Date(startsAt).toISOString() : null,
        ends_at: endsAt ? new Date(endsAt).toISOString() : null,
        is_active: isActive,
      });
      toast.success("Price list created!");
      setCreateOpen(false);
      router.push(`/seller/price-lists/${created.id}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create price list.",
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePriceList.mutateAsync(deleteTarget.id);
      toast.success("Price list deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete price list.",
      );
    }
  };

  if (loadingSeller) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!seller) {
    return (
      <Card className="rounded-md border-border bg-card shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Store className="size-4 text-primary" />
            Store Onboarding Required
          </CardTitle>
          <CardDescription className="text-xs">
            Complete store onboarding before creating B2B contract price lists.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="sm" className="rounded-md text-xs">
            <Link href="/seller/onboarding">Go to Store Onboarding</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const rows = pageData?.data ?? [];
  const meta = pageData?.meta;

  return (
    <div className="space-y-4">
      <PageHeader
        title="B2B Price Lists"
        description="Manage negotiated contract pricing lists for specific B2B companies, currencies, and validity windows."
        actions={
          <Button size="sm" className="rounded-md text-xs" onClick={openCreate}>
            <Plus className="size-3.5" />
            New Price List
          </Button>
        }
      />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search price lists..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="h-9 rounded-md pl-8 text-xs"
              />
            </div>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:w-44"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "" | "true" | "false");
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 text-xs">Name</TableHead>
                  <TableHead className="px-3 text-xs">
                    Currency / Country
                  </TableHead>
                  <TableHead className="px-3 text-xs">Priority</TableHead>
                  <TableHead className="px-3 text-xs">Companies</TableHead>
                  <TableHead className="px-3 text-xs">Items</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableEmptyRow colSpan={7} message="Loading price lists..." />
              ) : rows.length === 0 ? (
                <TableEmptyRow
                  colSpan={7}
                  message="No B2B price lists yet. Create one to offer contract pricing to verified buyer companies."
                />
              ) : (
                rows.map((list) => (
                  <TableRow key={list.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <BadgeDollarSign className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{list.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-sm">
                        {list.currency_code}
                      </span>
                      {list.country_code && (
                        <span className="ml-2 text-xs text-muted-foreground">
                          ({list.country_code})
                        </span>
                      )}
                    </TableCell>
                    <TableCell>{list.priority}</TableCell>
                    <TableCell>{list.companies_count}</TableCell>
                    <TableCell>{list.items_count}</TableCell>
                    <TableCell>
                      <Badge variant={list.is_active ? "default" : "secondary"}>
                        {list.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/seller/price-lists/${list.id}`}>
                            Manage
                            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget(list)}
                          title="Delete price list"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {meta && meta.total_pages > 1 && (
            <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
              <span>
                Page {meta.page} of {meta.total_pages} ({meta.total} total)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-md text-xs"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-md text-xs"
                  disabled={meta.page >= meta.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
          </div>
        </CardContent>
      </Card>

      <Sheet open={createOpen} onOpenChange={setCreateOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">Create B2B Price List</SheetTitle>
            <SheetDescription className="text-xs">
              Currency is locked after creation to guarantee contract pricing
              consistency across all items.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleCreate} className="space-y-4 p-4">
            <div className="space-y-2">
              <Label htmlFor="pl-name">Name *</Label>
              <Input
                id="pl-name"
                placeholder="e.g. EU Tier-1 Distributors 2027"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Currency *</Label>
                <SearchableSelect
                  options={currencyOptions}
                  value={currencyCode}
                  onValueChange={setCurrencyCode}
                  placeholder="Select currency..."
                />
              </div>
              <div className="space-y-2">
                <Label>Country Scope</Label>
                <SearchableSelect
                  options={countryOptions}
                  value={countryCode}
                  onValueChange={setCountryCode}
                  placeholder="All countries"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="pl-priority">Priority</Label>
                <Input
                  id="pl-priority"
                  type="number"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pl-start">Starts At</Label>
                <Input
                  id="pl-start"
                  type="date"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pl-end">Ends At</Label>
                <Input
                  id="pl-end"
                  type="date"
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium">
              <Checkbox
                checked={isActive}
                onCheckedChange={(checked) => setIsActive(Boolean(checked))}
              />
              <span>Active</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                disabled={createPriceList.isPending}
              >
                {createPriceList.isPending && (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
                Create Price List
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Price List?"
        description={`Delete "${deleteTarget?.name}" and all its assigned companies and items?`}
        confirmLabel="Delete"
        loading={deletePriceList.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
