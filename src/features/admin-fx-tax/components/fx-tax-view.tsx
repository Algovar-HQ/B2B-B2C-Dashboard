"use client";

import * as React from "react";
import {
  ArrowLeftRight,
  Landmark,
  Pencil,
  Percent,
  Plus,
  RefreshCw,
  Tags,
  Trash2,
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
import { ConfirmDialog } from "@/components/common/confirm-dialog";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  TableEmptyRow,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  AdminExchangeRate,
  AdminTaxCategory,
  AdminTaxJurisdiction,
  AdminTaxRate,
  TaxType,
} from "@/features/admin-fx-tax/api/admin-fx-tax.api";
import {
  useCreateExchangeRate,
  useCreateTaxCategory,
  useCreateTaxJurisdiction,
  useCreateTaxRate,
  useDeleteExchangeRate,
  useDeleteTaxCategory,
  useDeleteTaxJurisdiction,
  useDeleteTaxRate,
  useExchangeRates,
  useTaxCategories,
  useTaxJurisdictions,
  useTaxRates,
  useUpdateExchangeRate,
  useUpdateTaxCategory,
  useUpdateTaxJurisdiction,
  useUpdateTaxRate,
} from "@/features/admin-fx-tax/hooks/use-admin-fx-tax";
import {
  useAdminCountries,
  useAdminCurrencies,
} from "@/features/admin-reference/hooks/use-admin-reference";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { ApiError } from "@/lib/api/errors";
import { hasAllPermissions } from "@/lib/auth/permissions";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  if (err instanceof Error) return err.message;
  return "Request failed. Please try again.";
}

export function FxTaxView() {
  const { data: currentUser } = useCurrentUser();
  const canWrite = hasAllPermissions(currentUser?.permissions, ["fx_tax:write"]);

  const [fxPage, setFxPage] = React.useState(1);
  const [fxPageSize, setFxPageSize] = React.useState(15);
  const [catPage, setCatPage] = React.useState(1);
  const [catPageSize, setCatPageSize] = React.useState(15);
  const [jurPage, setJurPage] = React.useState(1);
  const [jurPageSize, setJurPageSize] = React.useState(15);
  const [ratePage, setRatePage] = React.useState(1);
  const [ratePageSize, setRatePageSize] = React.useState(15);

  const currenciesQuery = useAdminCurrencies({ page: 1, page_size: 500 });
  const countriesQuery = useAdminCountries({ page: 1, page_size: 500 });
  const fxQuery = useExchangeRates({ page: fxPage, page_size: fxPageSize });
  const categoriesQuery = useTaxCategories({ page: catPage, page_size: catPageSize });
  const jurisdictionsQuery = useTaxJurisdictions({ page: jurPage, page_size: jurPageSize });
  const ratesQuery = useTaxRates({ page: ratePage, page_size: ratePageSize });
  const allCategoriesQuery = useTaxCategories({ page: 1, page_size: 500 });
  const allJurisdictionsQuery = useTaxJurisdictions({ page: 1, page_size: 500 });

  const createFx = useCreateExchangeRate();
  const updateFx = useUpdateExchangeRate();
  const deleteFx = useDeleteExchangeRate();
  const createCategory = useCreateTaxCategory();
  const updateCategory = useUpdateTaxCategory();
  const deleteCategory = useDeleteTaxCategory();
  const createJurisdiction = useCreateTaxJurisdiction();
  const updateJurisdiction = useUpdateTaxJurisdiction();
  const deleteJurisdiction = useDeleteTaxJurisdiction();
  const createRate = useCreateTaxRate();
  const updateRate = useUpdateTaxRate();
  const deleteRate = useDeleteTaxRate();

  const [deleteTarget, setDeleteTarget] = React.useState<
    | { kind: "fx"; id: string; label: string }
    | { kind: "category"; id: string; label: string }
    | { kind: "jurisdiction"; id: string; label: string }
    | { kind: "rate"; id: string; label: string }
    | null
  >(null);

  const isDeleting =
    deleteFx.isPending ||
    deleteCategory.isPending ||
    deleteJurisdiction.isPending ||
    deleteRate.isPending;

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === "fx") {
        await deleteFx.mutateAsync(deleteTarget.id);
        toast.success(`Deleted exchange rate ${deleteTarget.label}.`);
      } else if (deleteTarget.kind === "category") {
        await deleteCategory.mutateAsync(deleteTarget.id);
        toast.success(`Deleted tax category ${deleteTarget.label}.`);
      } else if (deleteTarget.kind === "jurisdiction") {
        await deleteJurisdiction.mutateAsync(deleteTarget.id);
        toast.success(`Deleted tax jurisdiction ${deleteTarget.label}.`);
      } else if (deleteTarget.kind === "rate") {
        await deleteRate.mutateAsync(deleteTarget.id);
        toast.success(`Deleted tax rate ${deleteTarget.label}.`);
      }
      setDeleteTarget(null);
    } catch (err) {
      toast.error(formatError(err));
    }
  }

  const currencies = currenciesQuery.data?.items ?? [];
  const countries = countriesQuery.data?.items ?? [];
  const fxRates = fxQuery.data?.items ?? [];
  const fxTotal = fxQuery.data?.total ?? 0;
  const categories = allCategoriesQuery.data?.items ?? categoriesQuery.data?.items ?? [];
  const categoryRows = categoriesQuery.data?.items ?? [];
  const categoryTotal = categoriesQuery.data?.total ?? 0;
  const jurisdictions =
    allJurisdictionsQuery.data?.items ?? jurisdictionsQuery.data?.items ?? [];
  const jurisdictionRows = jurisdictionsQuery.data?.items ?? [];
  const jurisdictionTotal = jurisdictionsQuery.data?.total ?? 0;
  const taxRates = ratesQuery.data?.items ?? [];
  const rateTotal = ratesQuery.data?.total ?? 0;

  // FX Modal
  const [fxOpen, setFxOpen] = React.useState(false);
  const [editingFx, setEditingFx] = React.useState<AdminExchangeRate | null>(
    null,
  );
  const [fxBase, setFxBase] = React.useState("USD");
  const [fxQuote, setFxQuote] = React.useState("BDT");
  const [fxRate, setFxRate] = React.useState("1");
  const [fxSource, setFxSource] = React.useState("Manual");
  const [fxError, setFxError] = React.useState<string | null>(null);

  // Category Modal
  const [catOpen, setCatOpen] = React.useState(false);
  const [editingCat, setEditingCat] = React.useState<AdminTaxCategory | null>(
    null,
  );
  const [catCode, setCatCode] = React.useState("");
  const [catName, setCatName] = React.useState("");
  const [catError, setCatError] = React.useState<string | null>(null);

  // Jurisdiction Modal
  const [jurOpen, setJurOpen] = React.useState(false);
  const [editingJur, setEditingJur] =
    React.useState<AdminTaxJurisdiction | null>(null);
  const [jurCountry, setJurCountry] = React.useState("US");
  const [jurCode, setJurCode] = React.useState("");
  const [jurName, setJurName] = React.useState("");
  const [jurActive, setJurActive] = React.useState(true);
  const [jurError, setJurError] = React.useState<string | null>(null);

  // Tax Rate Modal
  const [rateOpen, setRateOpen] = React.useState(false);
  const [editingRate, setEditingRate] = React.useState<AdminTaxRate | null>(
    null,
  );
  const [rateCatId, setRateCatId] = React.useState("");
  const [rateJurId, setRateJurId] = React.useState("");
  const [rateType, setRateType] = React.useState<TaxType>("VAT");
  const [rateVal, setRateVal] = React.useState("0.15");
  const [rateInclusive, setRateInclusive] = React.useState(false);
  const [rateReverseCharge, setRateReverseCharge] = React.useState(false);
  const [rateValidFrom, setRateValidFrom] = React.useState("2026-01-01");
  const [rateValidTo, setRateValidTo] = React.useState("");
  const [rateActive, setRateActive] = React.useState(true);
  const [rateError, setRateError] = React.useState<string | null>(null);

  const handleSaveFx = async (e: React.FormEvent) => {
    e.preventDefault();
    setFxError(null);
    try {
      if (editingFx) {
        await updateFx.mutateAsync({
          id: editingFx.id,
          payload: {
            rate: Number(fxRate),
            source: fxSource.trim() || null,
          },
        });
        toast.success(
          `Updated FX rate ${editingFx.base_currency_code}/${editingFx.quote_currency_code}.`,
        );
      } else {
        await createFx.mutateAsync({
          base_currency_code: fxBase,
          quote_currency_code: fxQuote,
          rate: Number(fxRate),
          source: fxSource.trim() || null,
        });
        toast.success(`Recorded FX rate ${fxBase}/${fxQuote}.`);
      }
      setFxOpen(false);
    } catch (err) {
      setFxError(formatError(err));
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatError(null);
    try {
      if (editingCat) {
        await updateCategory.mutateAsync({
          id: editingCat.id,
          name: catName.trim(),
        });
        toast.success(`Updated tax category "${editingCat.code}".`);
      } else {
        const created = await createCategory.mutateAsync({
          code: catCode.trim().toLowerCase(),
          name: catName.trim(),
        });
        toast.success(`Added tax category "${created.code}".`);
      }
      setCatOpen(false);
    } catch (err) {
      setCatError(formatError(err));
    }
  };

  const handleSaveJurisdiction = async (e: React.FormEvent) => {
    e.preventDefault();
    setJurError(null);
    try {
      if (editingJur) {
        await updateJurisdiction.mutateAsync({
          id: editingJur.id,
          payload: { name: jurName.trim(), is_active: jurActive },
        });
        toast.success(`Updated jurisdiction "${editingJur.code}".`);
      } else {
        const created = await createJurisdiction.mutateAsync({
          country_code: jurCountry,
          code: jurCode.trim().toUpperCase(),
          name: jurName.trim(),
          is_active: jurActive,
        });
        toast.success(`Added jurisdiction "${created.code}".`);
      }
      setJurOpen(false);
    } catch (err) {
      setJurError(formatError(err));
    }
  };

  const handleSaveRate = async (e: React.FormEvent) => {
    e.preventDefault();
    setRateError(null);
    try {
      if (editingRate) {
        await updateRate.mutateAsync({
          id: editingRate.id,
          payload: {
            tax_type: rateType,
            rate: Number(rateVal),
            is_inclusive: rateInclusive,
            reverse_charge: rateReverseCharge,
            valid_from: rateValidFrom,
            valid_to: rateValidTo || null,
            is_active: rateActive,
          },
        });
        toast.success("Updated tax rate.");
      } else {
        await createRate.mutateAsync({
          tax_category_id: rateCatId,
          jurisdiction_id: rateJurId,
          tax_type: rateType,
          rate: Number(rateVal),
          is_inclusive: rateInclusive,
          reverse_charge: rateReverseCharge,
          valid_from: rateValidFrom,
          valid_to: rateValidTo || null,
          is_active: rateActive,
        });
        toast.success("Added tax rate.");
      }
      setRateOpen(false);
    } catch (err) {
      setRateError(formatError(err));
    }
  };

  const isFetching =
    fxQuery.isFetching ||
    categoriesQuery.isFetching ||
    jurisdictionsQuery.isFetching ||
    ratesQuery.isFetching;

  const statItems: CompactStatItem[] = React.useMemo(
    () => [
      {
        label: "Exchange Rates",
        value: String(fxTotal),
        unit: "FX pairs",
        icon: ArrowLeftRight,
      },
      {
        label: "Tax Categories",
        value: String(categoryTotal),
        unit: "classes",
        icon: Tags,
      },
      {
        label: "Jurisdictions",
        value: String(jurisdictionTotal),
        unit: "authorities",
        icon: Landmark,
      },
      {
        label: "Tax Rates",
        value: String(rateTotal),
        unit: "rules",
        icon: Percent,
      },
    ],
    [fxTotal, categoryTotal, jurisdictionTotal, rateTotal],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="FX & Multi-Jurisdiction Tax Engine"
        description="Manage currency exchange rate history, tax categories, jurisdictions, and effective tax rates."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-md text-xs"
            onClick={() => {
              void fxQuery.refetch();
              void categoriesQuery.refetch();
              void jurisdictionsQuery.refetch();
              void ratesQuery.refetch();
            }}
            disabled={isFetching}
          >
            <RefreshCw
              className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        }
      />

      <CompactStatStrip items={statItems} />

      <Tabs
        defaultValue="fx"
        orientation="vertical"
        className="grid gap-4 lg:grid-cols-12 lg:items-start"
      >
        <Card className="rounded-md border-border bg-card p-2 shadow-none lg:col-span-3">
          <TabsList className="flex h-auto w-full flex-col items-stretch gap-1 bg-transparent p-0">
            <TabsTrigger
              value="fx"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <ArrowLeftRight className="size-3.5" />
              Exchange Rates
            </TabsTrigger>
            <TabsTrigger
              value="categories"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Tags className="size-3.5" />
              Tax Categories
            </TabsTrigger>
            <TabsTrigger
              value="jurisdictions"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Landmark className="size-3.5" />
              Tax Jurisdictions
            </TabsTrigger>
            <TabsTrigger
              value="rates"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Percent className="size-3.5" />
              Tax Rates
            </TabsTrigger>
          </TabsList>
        </Card>

        <div className="min-w-0 lg:col-span-9">
          <TabsContent value="fx" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Exchange Rates
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Historical currency conversion rates used for multi-currency snapshots.
                  </CardDescription>
                </div>
                {canWrite ? (
                  <Button
                    type="button"
                    size="sm"
                    className="rounded-md text-xs"
                    onClick={() => {
                      setEditingFx(null);
                      setFxBase(currencies[0]?.code ?? "USD");
                      setFxQuote(currencies[1]?.code ?? "EUR");
                      setFxRate("1");
                      setFxSource("Manual");
                      setFxError(null);
                      setFxOpen(true);
                    }}
                  >
                    <Plus className="size-3.5" />
                    Add Rate
                  </Button>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                {fxQuery.isError ? (
                  <QueueErrorBanner
                    error={fxQuery.error}
                    onRetry={() => void fxQuery.refetch()}
                  />
                ) : null}
                <div className="overflow-hidden rounded-md border border-border">
                  {fxQuery.isLoading ? (
                    <div className="space-y-2 p-4">
                      <Skeleton className="h-10 w-full rounded-md" />
                      <Skeleton className="h-10 w-full rounded-md" />
                    </div>
                  ) : (
                    <>
                      <Table>
                        <TableHeader className="bg-muted/40">
                          <TableRow className="hover:bg-transparent">
                            <TableHead className="px-3 text-xs">Pair</TableHead>
                            <TableHead className="px-3 text-xs">Rate</TableHead>
                            <TableHead className="px-3 text-xs">
                              Effective At
                            </TableHead>
                            <TableHead className="px-3 text-xs">Source</TableHead>
                            <TableHead className="px-3 text-right text-xs">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                      <TableBody>
                        {fxRates.length === 0 ? (
                          <TableEmptyRow colSpan={5} />
                        ) : (
                          fxRates.map((r) => (
                          <TableRow key={r.id}>
                            <TableCell className="font-mono text-xs font-medium">
                              {r.base_currency_code} / {r.quote_currency_code}
                            </TableCell>
                            <TableCell className="font-mono text-xs tabular-nums">
                              {r.rate}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {new Date(r.effective_at).toLocaleString()}
                            </TableCell>
                            <TableCell className="text-xs">
                              {r.source ?? "—"}
                            </TableCell>
                            <TableCell className="text-right">
                              {canWrite ? (
                                <div className="inline-flex items-center justify-end gap-1">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    title="Edit exchange rate"
                                    aria-label="Edit exchange rate"
                                    onClick={() => {
                                      setEditingFx(r);
                                      setFxBase(r.base_currency_code);
                                      setFxQuote(r.quote_currency_code);
                                      setFxRate(r.rate);
                                      setFxSource(r.source ?? "");
                                      setFxError(null);
                                      setFxOpen(true);
                                    }}
                                  >
                                    <Pencil className="size-3.5" />
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    title="Delete exchange rate"
                                    aria-label="Delete exchange rate"
                                    onClick={() =>
                                      setDeleteTarget({
                                        kind: "fx",
                                        id: r.id,
                                        label: `${r.base_currency_code}/${r.quote_currency_code}`,
                                      })
                                    }
                                  >
                                    <Trash2 className="size-3.5 text-destructive" />
                                  </Button>
                                </div>
                              ) : null}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                    <TablePagination
                      page={fxPage}
                      pageSize={fxPageSize}
                      total={fxTotal}
                      onPageChange={setFxPage}
                      onPageSizeChange={(next) => {
                        setFxPageSize(next);
                        setFxPage(1);
                      }}
                    />
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="categories" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Tax Categories
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Catalog tax classifications (e.g. standard, reduced, zero, exempt).
                  </CardDescription>
                </div>
                {canWrite ? (
                  <Button
                    type="button"
                    size="sm"
                    className="rounded-md text-xs"
                    onClick={() => {
                      setEditingCat(null);
                      setCatCode("");
                      setCatName("");
                      setCatError(null);
                      setCatOpen(true);
                    }}
                  >
                    <Plus className="size-3.5" />
                    Add Category
                  </Button>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                {categoriesQuery.isError ? (
                  <QueueErrorBanner
                    error={categoriesQuery.error}
                    onRetry={() => void categoriesQuery.refetch()}
                  />
                ) : null}
                <div className="overflow-hidden rounded-md border border-border">
                  <Table>
                    <TableHeader className="bg-muted/40">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="px-3 text-xs">Code</TableHead>
                        <TableHead className="px-3 text-xs">Name</TableHead>
                        <TableHead className="px-3 text-right text-xs">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                  <TableBody>
                    {categoryRows.length === 0 ? (
                      <TableEmptyRow colSpan={3} />
                    ) : (
                      categoryRows.map((c) => (
                        <TableRow key={c.id}>
                          <TableCell className="font-mono text-xs font-medium">
                            {c.code}
                          </TableCell>
                          <TableCell className="font-medium">
                            {c.name}
                          </TableCell>
                          <TableCell className="text-right">
                            {canWrite ? (
                              <div className="inline-flex items-center justify-end gap-1">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  title="Edit category"
                                  aria-label="Edit category"
                                  onClick={() => {
                                    setEditingCat(c);
                                    setCatCode(c.code);
                                    setCatName(c.name);
                                    setCatError(null);
                                    setCatOpen(true);
                                  }}
                                >
                                  <Pencil className="size-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  title="Delete category"
                                  aria-label="Delete category"
                                  onClick={() =>
                                    setDeleteTarget({
                                      kind: "category",
                                      id: c.id,
                                      label: `${c.code} (${c.name})`,
                                    })
                                  }
                                >
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
                              </div>
                            ) : null}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
                <TablePagination
                  page={catPage}
                  pageSize={catPageSize}
                  total={categoryTotal}
                  onPageChange={setCatPage}
                  onPageSizeChange={(next) => {
                    setCatPageSize(next);
                    setCatPage(1);
                  }}
                />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="jurisdictions" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Tax Jurisdictions
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Country-level and regional tax authorities.
                  </CardDescription>
                </div>
                {canWrite ? (
                  <Button
                    type="button"
                    size="sm"
                    className="rounded-md text-xs"
                    onClick={() => {
                      setEditingJur(null);
                      setJurCountry(countries[0]?.code ?? "US");
                      setJurCode("");
                      setJurName("");
                      setJurActive(true);
                      setJurError(null);
                      setJurOpen(true);
                    }}
                  >
                    <Plus className="size-3.5" />
                    Add Jurisdiction
                  </Button>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                {jurisdictionsQuery.isError ? (
                  <QueueErrorBanner
                    error={jurisdictionsQuery.error}
                    onRetry={() => void jurisdictionsQuery.refetch()}
                  />
                ) : null}
                <div className="overflow-hidden rounded-md border border-border">
                  <Table>
                    <TableHeader className="bg-muted/40">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="px-3 text-xs">Code</TableHead>
                        <TableHead className="px-3 text-xs">Name</TableHead>
                        <TableHead className="px-3 text-xs">Country</TableHead>
                        <TableHead className="px-3 text-xs">Status</TableHead>
                        <TableHead className="px-3 text-right text-xs">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                  <TableBody>
                    {jurisdictionRows.length === 0 ? (
                      <TableEmptyRow colSpan={5} />
                    ) : (
                      jurisdictionRows.map((j) => (
                        <TableRow key={j.id}>
                          <TableCell className="font-mono text-xs font-medium">
                            {j.code}
                          </TableCell>
                          <TableCell className="font-medium">
                            {j.name}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {j.country_code}
                          </TableCell>
                          <TableCell>
                            <StatusBadge
                              status={j.is_active ? "active" : "inactive"}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            {canWrite ? (
                              <div className="inline-flex items-center justify-end gap-1">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  title="Edit jurisdiction"
                                  aria-label="Edit jurisdiction"
                                  onClick={() => {
                                    setEditingJur(j);
                                    setJurCountry(j.country_code);
                                    setJurCode(j.code);
                                    setJurName(j.name);
                                    setJurActive(j.is_active);
                                    setJurError(null);
                                    setJurOpen(true);
                                  }}
                                >
                                  <Pencil className="size-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  title="Delete jurisdiction"
                                  aria-label="Delete jurisdiction"
                                  onClick={() =>
                                    setDeleteTarget({
                                      kind: "jurisdiction",
                                      id: j.id,
                                      label: `${j.code} (${j.name})`,
                                    })
                                  }
                                >
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
                              </div>
                            ) : null}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
                <TablePagination
                  page={jurPage}
                  pageSize={jurPageSize}
                  total={jurisdictionTotal}
                  onPageChange={setJurPage}
                  onPageSizeChange={(next) => {
                    setJurPageSize(next);
                    setJurPage(1);
                  }}
                />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rates" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Tax Rates
                  </CardTitle>
                  <CardDescription className="text-xs">
                    VAT, GST, sales tax, withholding, and customs rules by jurisdiction and category.
                  </CardDescription>
                </div>
                {canWrite ? (
                  <Button
                    type="button"
                    size="sm"
                    className="rounded-md text-xs"
                    onClick={() => {
                      setEditingRate(null);
                      setRateCatId(categories[0]?.id ?? "");
                      setRateJurId(jurisdictions[0]?.id ?? "");
                      setRateType("VAT");
                      setRateVal("0.15");
                      setRateInclusive(false);
                      setRateReverseCharge(false);
                      setRateValidFrom("2026-01-01");
                      setRateValidTo("");
                      setRateActive(true);
                      setRateError(null);
                      setRateOpen(true);
                    }}
                  >
                    <Plus className="size-3.5" />
                    Add Tax Rate
                  </Button>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                {ratesQuery.isError ? (
                  <QueueErrorBanner
                    error={ratesQuery.error}
                    onRetry={() => void ratesQuery.refetch()}
                  />
                ) : null}
                <div className="overflow-hidden rounded-md border border-border">
                  <Table>
                    <TableHeader className="bg-muted/40">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="px-3 text-xs">
                          Jurisdiction
                        </TableHead>
                        <TableHead className="px-3 text-xs">Category</TableHead>
                        <TableHead className="px-3 text-xs">Type</TableHead>
                        <TableHead className="px-3 text-xs">Rate</TableHead>
                        <TableHead className="px-3 text-xs">
                          Valid From
                        </TableHead>
                        <TableHead className="px-3 text-xs">Status</TableHead>
                        <TableHead className="px-3 text-right text-xs">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                  <TableBody>
                    {taxRates.length === 0 ? (
                      <TableEmptyRow colSpan={7} />
                    ) : (
                      taxRates.map((r) => (
                        <TableRow key={r.id}>
                          <TableCell className="font-mono text-xs font-medium">
                            {r.jurisdiction_code}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {r.tax_category_code}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-[10px]">
                              {r.tax_type}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono text-xs tabular-nums">
                            {(Number(r.rate) * 100).toFixed(2)}%
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {r.valid_from}
                          </TableCell>
                          <TableCell>
                            <StatusBadge
                              status={r.is_active ? "active" : "inactive"}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            {canWrite ? (
                              <div className="inline-flex items-center justify-end gap-1">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  title="Edit tax rate"
                                  aria-label="Edit tax rate"
                                  onClick={() => {
                                    setEditingRate(r);
                                    setRateCatId(r.tax_category_id);
                                    setRateJurId(r.jurisdiction_id);
                                    setRateType(r.tax_type);
                                    setRateVal(r.rate);
                                    setRateInclusive(r.is_inclusive);
                                    setRateReverseCharge(r.reverse_charge);
                                    setRateValidFrom(r.valid_from);
                                    setRateValidTo(r.valid_to ?? "");
                                    setRateActive(r.is_active);
                                    setRateError(null);
                                    setRateOpen(true);
                                  }}
                                >
                                  <Pencil className="size-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  title="Delete tax rate"
                                  aria-label="Delete tax rate"
                                  onClick={() =>
                                    setDeleteTarget({
                                      kind: "rate",
                                      id: r.id,
                                      label: `${r.jurisdiction_code} / ${r.tax_category_code} (${r.tax_type})`,
                                    })
                                  }
                                >
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
                              </div>
                            ) : null}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
                <TablePagination
                  page={ratePage}
                  pageSize={ratePageSize}
                  total={rateTotal}
                  onPageChange={setRatePage}
                  onPageSizeChange={(next) => {
                    setRatePageSize(next);
                    setRatePage(1);
                  }}
                />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>

      {/* FX Drawer */}
      <Sheet open={fxOpen} onOpenChange={setFxOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingFx
                ? `Edit Exchange Rate (${editingFx.base_currency_code}/${editingFx.quote_currency_code})`
                : "Record Exchange Rate"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              {editingFx
                ? "Update the conversion rate or source for this currency pair."
                : "Add a currency pair rate (e.g. 1 USD = 0.92 EUR)."}
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveFx} className="space-y-4 p-4">
            {fxError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {fxError}
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="fx-base">Base Currency</Label>
                <select
                  id="fx-base"
                  value={fxBase}
                  disabled={Boolean(editingFx)}
                  onChange={(e) => setFxBase(e.target.value)}
                  className={`${QUEUE_SELECT_CLASS} w-full disabled:opacity-60`}
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fx-quote">Quote Currency</Label>
                <select
                  id="fx-quote"
                  value={fxQuote}
                  disabled={Boolean(editingFx)}
                  onChange={(e) => setFxQuote(e.target.value)}
                  className={`${QUEUE_SELECT_CLASS} w-full disabled:opacity-60`}
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="fx-rate">Rate</Label>
                <Input
                  id="fx-rate"
                  type="number"
                  step="any"
                  min="0.000001"
                  value={fxRate}
                  onChange={(e) => setFxRate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fx-source">Source</Label>
                <Input
                  id="fx-source"
                  value={fxSource}
                  onChange={(e) => setFxSource(e.target.value)}
                  placeholder="ECB"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setFxOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={createFx.isPending || updateFx.isPending}
              >
                {editingFx ? "Save Changes" : "Save Rate"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Category Drawer */}
      <Sheet open={catOpen} onOpenChange={setCatOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingCat
                ? `Edit Tax Category (${editingCat.code})`
                : "Add Tax Category"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Define catalog tax classification.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveCategory} className="space-y-4 p-4">
            {catError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {catError}
              </div>
            ) : null}
            {!editingCat ? (
              <div className="space-y-1.5">
                <Label htmlFor="cat-code">Code (snake_case)</Label>
                <Input
                  id="cat-code"
                  value={catCode}
                  onChange={(e) => setCatCode(e.target.value.toLowerCase())}
                  placeholder="luxury"
                  required
                />
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Name</Label>
              <Input
                id="cat-name"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Luxury Goods Rate"
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setCatOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={createCategory.isPending || updateCategory.isPending}
              >
                {editingCat ? "Save Changes" : "Add Category"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Jurisdiction Drawer */}
      <Sheet open={jurOpen} onOpenChange={setJurOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingJur
                ? `Edit Jurisdiction (${editingJur.code})`
                : "Add Tax Jurisdiction"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Configure country-level tax jurisdiction.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveJurisdiction} className="space-y-4 p-4">
            {jurError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {jurError}
              </div>
            ) : null}
            {!editingJur ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="jur-country">Country</Label>
                  <select
                    id="jur-country"
                    value={jurCountry}
                    onChange={(e) => setJurCountry(e.target.value)}
                    className={`${QUEUE_SELECT_CLASS} w-full`}
                  >
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="jur-code">Code</Label>
                  <Input
                    id="jur-code"
                    value={jurCode}
                    onChange={(e) => setJurCode(e.target.value.toUpperCase())}
                    placeholder="US-FED"
                    required
                  />
                </div>
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="jur-name">Name</Label>
              <Input
                id="jur-name"
                value={jurName}
                onChange={(e) => setJurName(e.target.value)}
                placeholder="United States Federal"
                required
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Checkbox
                checked={jurActive}
                onCheckedChange={(v) => setJurActive(v === true)}
              />
              Active
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setJurOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={
                  createJurisdiction.isPending || updateJurisdiction.isPending
                }
              >
                {editingJur ? "Save Changes" : "Add Jurisdiction"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Tax Rate Drawer */}
      <Sheet open={rateOpen} onOpenChange={setRateOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingRate ? "Edit Tax Rate" : "Add Tax Rate"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Rate is expressed as a decimal between 0 and 1 (e.g. 0.15 = 15%).
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveRate} className="space-y-4 p-4">
            {rateError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {rateError}
              </div>
            ) : null}
            {!editingRate ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="rate-jur">Jurisdiction</Label>
                  <select
                    id="rate-jur"
                    value={rateJurId}
                    onChange={(e) => setRateJurId(e.target.value)}
                    className={`${QUEUE_SELECT_CLASS} w-full`}
                  >
                    {jurisdictions.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.code} ({j.country_code})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rate-cat">Tax Category</Label>
                  <select
                    id="rate-cat"
                    value={rateCatId}
                    onChange={(e) => setRateCatId(e.target.value)}
                    className={`${QUEUE_SELECT_CLASS} w-full`}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="rate-type">Tax Type</Label>
                <select
                  id="rate-type"
                  value={rateType}
                  onChange={(e) => setRateType(e.target.value as TaxType)}
                  className={`${QUEUE_SELECT_CLASS} w-full`}
                >
                  <option value="VAT">VAT</option>
                  <option value="GST">GST</option>
                  <option value="SALES_TAX">SALES_TAX</option>
                  <option value="WITHHOLDING">WITHHOLDING</option>
                  <option value="CUSTOMS">CUSTOMS</option>
                  <option value="OTHER">OTHER</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rate-val">Decimal Rate (0–1)</Label>
                <Input
                  id="rate-val"
                  type="number"
                  step="0.0001"
                  min={0}
                  max={1}
                  value={rateVal}
                  onChange={(e) => setRateVal(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="rate-from">Valid From</Label>
                <Input
                  id="rate-from"
                  type="date"
                  value={rateValidFrom}
                  onChange={(e) => setRateValidFrom(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rate-to">Valid To (Optional)</Label>
                <Input
                  id="rate-to"
                  type="date"
                  value={rateValidTo}
                  onChange={(e) => setRateValidTo(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <Checkbox
                  checked={rateInclusive}
                  onCheckedChange={(v) => setRateInclusive(v === true)}
                />
                Tax Inclusive
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <Checkbox
                  checked={rateReverseCharge}
                  onCheckedChange={(v) => setRateReverseCharge(v === true)}
                />
                Reverse Charge (B2B)
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <Checkbox
                  checked={rateActive}
                  onCheckedChange={(v) => setRateActive(v === true)}
                />
                Active
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setRateOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={createRate.isPending || updateRate.isPending}
              >
                {editingRate ? "Save Changes" : "Add Tax Rate"}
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
        title="Confirm Deletion"
        description={
          deleteTarget
            ? `Delete ${deleteTarget.label}? If it is referenced by other records, deletion will be blocked.`
            : ""
        }
        confirmLabel="Delete"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
