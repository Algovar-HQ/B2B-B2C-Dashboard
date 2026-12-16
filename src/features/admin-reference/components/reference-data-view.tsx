"use client";

import * as React from "react";
import {
  Coins,
  FileText,
  Globe2,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Ruler,
  Search,
  Star,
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
import { useAdminLocales } from "@/features/admin-locales/hooks/use-admin-locales";
import type {
  AdminCountry,
  AdminCountryRegion,
  AdminCurrency,
  AdminDocumentType,
  AdminUnit,
  DocumentAppliesTo,
  RegionKind,
} from "@/features/admin-reference/api/admin-reference.api";
import {
  useAdminCountries,
  useAdminCurrencies,
  useAdminDocumentTypes,
  useAdminUnits,
  useCountryRegions,
  useCreateCountry,
  useCreateCountryRegion,
  useCreateCurrency,
  useCreateDocumentType,
  useCreateUnit,
  useDeleteCountry,
  useDeleteCountryRegion,
  useDeleteCurrency,
  useDeleteDocumentType,
  useDeleteUnit,
  useUpdateCountry,
  useUpdateCountryRegion,
  useUpdateCurrency,
  useUpdateDocumentType,
  useUpdateUnit,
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

export function ReferenceDataView() {
  const { data: currentUser } = useCurrentUser();
  const canWrite = hasAllPermissions(currentUser?.permissions, ["reference:write"]);

  const [currPage, setCurrPage] = React.useState(1);
  const [currPageSize, setCurrPageSize] = React.useState(15);
  const [currSearch, setCurrSearch] = React.useState("");
  const [countryPage, setCountryPage] = React.useState(1);
  const [countryPageSize, setCountryPageSize] = React.useState(15);
  const [countrySearch, setCountrySearch] = React.useState("");
  const [unitPage, setUnitPage] = React.useState(1);
  const [unitPageSize, setUnitPageSize] = React.useState(15);
  const [docPage, setDocPage] = React.useState(1);
  const [docPageSize, setDocPageSize] = React.useState(15);
  const [regionPage, setRegionPage] = React.useState(1);
  const [regionPageSize, setRegionPageSize] = React.useState(10);

  const currenciesQuery = useAdminCurrencies({
    page: currPage,
    page_size: currPageSize,
    search: currSearch.trim() || undefined,
  });
  const allCurrenciesQuery = useAdminCurrencies({ page: 1, page_size: 500 });
  const countriesQuery = useAdminCountries({
    page: countryPage,
    page_size: countryPageSize,
    search: countrySearch.trim() || undefined,
  });
  const allCountriesQuery = useAdminCountries({ page: 1, page_size: 500 });
  const localesQuery = useAdminLocales(true);
  const unitsQuery = useAdminUnits({ page: unitPage, page_size: unitPageSize });
  const docTypesQuery = useAdminDocumentTypes({ page: docPage, page_size: docPageSize });

  const createCurrency = useCreateCurrency();
  const updateCurrency = useUpdateCurrency();
  const createCountry = useCreateCountry();
  const updateCountry = useUpdateCountry();
  const createRegion = useCreateCountryRegion();
  const updateRegion = useUpdateCountryRegion();
  const createUnit = useCreateUnit();
  const updateUnit = useUpdateUnit();
  const createDocType = useCreateDocumentType();
  const updateDocType = useUpdateDocumentType();
  const deleteCurrency = useDeleteCurrency();
  const deleteCountry = useDeleteCountry();
  const deleteRegion = useDeleteCountryRegion();
  const deleteUnit = useDeleteUnit();
  const deleteDocType = useDeleteDocumentType();

  const [deleteTarget, setDeleteTarget] = React.useState<
    | { kind: "currency"; code: string; label: string }
    | { kind: "country"; code: string; label: string }
    | { kind: "region"; countryCode: string; id: string; label: string }
    | { kind: "unit"; code: string; label: string }
    | { kind: "document_type"; code: string; label: string }
    | null
  >(null);

  const isDeleting =
    deleteCurrency.isPending ||
    deleteCountry.isPending ||
    deleteRegion.isPending ||
    deleteUnit.isPending ||
    deleteDocType.isPending;

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === "currency") {
        await deleteCurrency.mutateAsync(deleteTarget.code);
        toast.success(`Deleted currency ${deleteTarget.label}.`);
      } else if (deleteTarget.kind === "country") {
        await deleteCountry.mutateAsync(deleteTarget.code);
        toast.success(`Deleted country ${deleteTarget.label}.`);
      } else if (deleteTarget.kind === "region") {
        await deleteRegion.mutateAsync({
          countryCode: deleteTarget.countryCode,
          regionId: deleteTarget.id,
        });
        toast.success(`Deleted region ${deleteTarget.label}.`);
      } else if (deleteTarget.kind === "unit") {
        await deleteUnit.mutateAsync(deleteTarget.code);
        toast.success(`Deleted unit ${deleteTarget.label}.`);
      } else if (deleteTarget.kind === "document_type") {
        await deleteDocType.mutateAsync(deleteTarget.code);
        toast.success(`Deleted document type ${deleteTarget.label}.`);
      }
      setDeleteTarget(null);
    } catch (err) {
      toast.error(formatError(err));
    }
  }

  // Currency modal state
  const [currencyModalOpen, setCurrencyModalOpen] = React.useState(false);
  const [editingCurrency, setEditingCurrency] =
    React.useState<AdminCurrency | null>(null);
  const [currCode, setCurrCode] = React.useState("");
  const [currName, setCurrName] = React.useState("");
  const [currSymbol, setCurrSymbol] = React.useState("");
  const [currMinorUnit, setCurrMinorUnit] = React.useState(2);
  const [currIsBase, setCurrIsBase] = React.useState(false);
  const [currIsActive, setCurrIsActive] = React.useState(true);
  const [currError, setCurrError] = React.useState<string | null>(null);

  // Country modal state
  const [countryModalOpen, setCountryModalOpen] = React.useState(false);
  const [editingCountry, setEditingCountry] =
    React.useState<AdminCountry | null>(null);
  const [countryCode, setCountryCode] = React.useState("");
  const [countryName, setCountryName] = React.useState("");
  const [countryCurr, setCountryCurr] = React.useState("USD");
  const [countryLocale, setCountryLocale] = React.useState("en");
  const [countryPhone, setCountryPhone] = React.useState("");
  const [countryActive, setCountryActive] = React.useState(true);
  const [countryError, setCountryError] = React.useState<string | null>(null);

  // Regions modal state
  const [regionsCountry, setRegionsCountry] =
    React.useState<AdminCountry | null>(null);
  const regionsQuery = useCountryRegions(regionsCountry?.code ?? null, {
    page: regionPage,
    page_size: regionPageSize,
  });
  const [editingRegion, setEditingRegion] =
    React.useState<AdminCountryRegion | null>(null);
  const [regionCode, setRegionCode] = React.useState("");
  const [regionName, setRegionName] = React.useState("");
  const [regionKind, setRegionKind] = React.useState<RegionKind>("state");
  const [regionActive, setRegionActive] = React.useState(true);
  const [regionError, setRegionError] = React.useState<string | null>(null);

  // Unit modal state
  const [unitModalOpen, setUnitModalOpen] = React.useState(false);
  const [editingUnit, setEditingUnit] = React.useState<AdminUnit | null>(null);
  const [unitCode, setUnitCode] = React.useState("");
  const [unitName, setUnitName] = React.useState("");
  const [unitFraction, setUnitFraction] = React.useState(false);
  const [unitError, setUnitError] = React.useState<string | null>(null);

  // Document Type modal state
  const [docModalOpen, setDocModalOpen] = React.useState(false);
  const [editingDoc, setEditingDoc] =
    React.useState<AdminDocumentType | null>(null);
  const [docCode, setDocCode] = React.useState("");
  const [docName, setDocName] = React.useState("");
  const [docAppliesTo, setDocAppliesTo] =
    React.useState<DocumentAppliesTo>("seller");
  const [docCountry, setDocCountry] = React.useState("");
  const [docRequired, setDocRequired] = React.useState(false);
  const [docExpiry, setDocExpiry] = React.useState(false);
  const [docActive, setDocActive] = React.useState(true);
  const [docError, setDocError] = React.useState<string | null>(null);

  const currencies = React.useMemo(
    () => allCurrenciesQuery.data?.items ?? currenciesQuery.data?.items ?? [],
    [allCurrenciesQuery.data, currenciesQuery.data],
  );
  const currencyRows = currenciesQuery.data?.items ?? [];
  const currencyTotal = currenciesQuery.data?.total ?? 0;
  const countries = React.useMemo(
    () => allCountriesQuery.data?.items ?? countriesQuery.data?.items ?? [],
    [allCountriesQuery.data, countriesQuery.data],
  );
  const countryRows = countriesQuery.data?.items ?? [];
  const countryTotal = countriesQuery.data?.total ?? 0;
  const locales = localesQuery.data ?? [];
  const units = unitsQuery.data?.items ?? [];
  const unitTotal = unitsQuery.data?.total ?? 0;
  const docTypes = docTypesQuery.data?.items ?? [];
  const docTotal = docTypesQuery.data?.total ?? 0;
  const regions = regionsQuery.data?.items ?? [];
  const regionTotal = regionsQuery.data?.total ?? 0;

  const openCreateCurrency = () => {
    setEditingCurrency(null);
    setCurrCode("");
    setCurrName("");
    setCurrSymbol("");
    setCurrMinorUnit(2);
    setCurrIsBase(false);
    setCurrIsActive(true);
    setCurrError(null);
    setCurrencyModalOpen(true);
  };

  const openEditCurrency = (c: AdminCurrency) => {
    setEditingCurrency(c);
    setCurrCode(c.code);
    setCurrName(c.name);
    setCurrSymbol(c.symbol);
    setCurrMinorUnit(c.minor_unit);
    setCurrIsBase(c.is_base);
    setCurrIsActive(c.is_active);
    setCurrError(null);
    setCurrencyModalOpen(true);
  };

  const handleSaveCurrency = async (e: React.FormEvent) => {
    e.preventDefault();
    setCurrError(null);
    try {
      if (editingCurrency) {
        await updateCurrency.mutateAsync({
          code: editingCurrency.code,
          payload: {
            name: currName.trim(),
            symbol: currSymbol.trim(),
            minor_unit: currMinorUnit,
            ...(editingCurrency.is_base ? {} : { is_active: currIsActive }),
            ...(currIsBase && !editingCurrency.is_base
              ? { is_base: true }
              : {}),
          },
        });
        toast.success(`Updated currency ${editingCurrency.code}.`);
      } else {
        const created = await createCurrency.mutateAsync({
          code: currCode.trim().toUpperCase(),
          name: currName.trim(),
          symbol: currSymbol.trim(),
          minor_unit: currMinorUnit,
          is_base: currIsBase,
          is_active: currIsActive,
        });
        toast.success(`Added currency ${created.code}.`);
      }
      setCurrencyModalOpen(false);
    } catch (err) {
      setCurrError(formatError(err));
    }
  };

  const openCreateCountry = () => {
    setEditingCountry(null);
    setCountryCode("");
    setCountryName("");
    setCountryCurr(currencies[0]?.code ?? "USD");
    setCountryLocale(locales[0]?.code ?? "en");
    setCountryPhone("");
    setCountryActive(true);
    setCountryError(null);
    setCountryModalOpen(true);
  };

  const openEditCountry = (c: AdminCountry) => {
    setEditingCountry(c);
    setCountryCode(c.code);
    setCountryName(c.name);
    setCountryCurr(c.default_currency_code);
    setCountryLocale(c.default_locale);
    setCountryPhone(c.phone_code ?? "");
    setCountryActive(c.is_active);
    setCountryError(null);
    setCountryModalOpen(true);
  };

  const handleSaveCountry = async (e: React.FormEvent) => {
    e.preventDefault();
    setCountryError(null);
    try {
      if (editingCountry) {
        await updateCountry.mutateAsync({
          code: editingCountry.code,
          payload: {
            name: countryName.trim(),
            default_currency_code: countryCurr,
            default_locale: countryLocale,
            phone_code: countryPhone.trim() || null,
            is_active: countryActive,
          },
        });
        toast.success(`Updated country ${editingCountry.code}.`);
      } else {
        const created = await createCountry.mutateAsync({
          code: countryCode.trim().toUpperCase(),
          name: countryName.trim(),
          default_currency_code: countryCurr,
          default_locale: countryLocale,
          phone_code: countryPhone.trim() || null,
          is_active: countryActive,
        });
        toast.success(`Added country ${created.name} (${created.code}).`);
      }
      setCountryModalOpen(false);
    } catch (err) {
      setCountryError(formatError(err));
    }
  };

  const handleSaveRegion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regionsCountry) return;
    setRegionError(null);
    try {
      if (editingRegion) {
        await updateRegion.mutateAsync({
          countryCode: regionsCountry.code,
          regionId: editingRegion.id,
          payload: {
            code: regionCode.trim().toUpperCase(),
            name: regionName.trim(),
            kind: regionKind,
            is_active: regionActive,
          },
        });
        toast.success(`Updated region ${regionName.trim()}.`);
      } else {
        await createRegion.mutateAsync({
          countryCode: regionsCountry.code,
          payload: {
            code: regionCode.trim().toUpperCase(),
            name: regionName.trim(),
            kind: regionKind,
            is_active: regionActive,
          },
        });
        toast.success(`Added region ${regionName.trim()}.`);
      }
      setEditingRegion(null);
      setRegionCode("");
      setRegionName("");
      setRegionKind("state");
      setRegionActive(true);
    } catch (err) {
      setRegionError(formatError(err));
    }
  };

  const openCreateUnit = () => {
    setEditingUnit(null);
    setUnitCode("");
    setUnitName("");
    setUnitFraction(false);
    setUnitError(null);
    setUnitModalOpen(true);
  };

  const openEditUnit = (u: AdminUnit) => {
    setEditingUnit(u);
    setUnitCode(u.code);
    setUnitName(u.name);
    setUnitFraction(u.allows_fraction);
    setUnitError(null);
    setUnitModalOpen(true);
  };

  const handleSaveUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnitError(null);
    try {
      if (editingUnit) {
        await updateUnit.mutateAsync({
          code: editingUnit.code,
          payload: { name: unitName.trim(), allows_fraction: unitFraction },
        });
        toast.success(`Updated unit ${editingUnit.code}.`);
      } else {
        const created = await createUnit.mutateAsync({
          code: unitCode.trim().toLowerCase(),
          name: unitName.trim(),
          allows_fraction: unitFraction,
        });
        toast.success(`Added unit ${created.code}.`);
      }
      setUnitModalOpen(false);
    } catch (err) {
      setUnitError(formatError(err));
    }
  };

  const openCreateDoc = () => {
    setEditingDoc(null);
    setDocCode("");
    setDocName("");
    setDocAppliesTo("seller");
    setDocCountry("");
    setDocRequired(false);
    setDocExpiry(false);
    setDocActive(true);
    setDocError(null);
    setDocModalOpen(true);
  };

  const openEditDoc = (d: AdminDocumentType) => {
    setEditingDoc(d);
    setDocCode(d.code);
    setDocName(d.name);
    setDocAppliesTo(d.applies_to);
    setDocCountry(d.country_code ?? "");
    setDocRequired(d.is_required);
    setDocExpiry(d.has_expiry);
    setDocActive(d.is_active);
    setDocError(null);
    setDocModalOpen(true);
  };

  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    setDocError(null);
    try {
      if (editingDoc) {
        await updateDocType.mutateAsync({
          code: editingDoc.code,
          payload: {
            name: docName.trim(),
            applies_to: docAppliesTo,
            country_code: docCountry || null,
            is_required: docRequired,
            has_expiry: docExpiry,
            is_active: docActive,
          },
        });
        toast.success(`Updated document type ${editingDoc.code}.`);
      } else {
        const created = await createDocType.mutateAsync({
          code: docCode.trim().toLowerCase(),
          name: docName.trim(),
          applies_to: docAppliesTo,
          country_code: docCountry || null,
          is_required: docRequired,
          has_expiry: docExpiry,
          is_active: docActive,
        });
        toast.success(`Added document type ${created.code}.`);
      }
      setDocModalOpen(false);
    } catch (err) {
      setDocError(formatError(err));
    }
  };

  const isFetching =
    currenciesQuery.isFetching ||
    countriesQuery.isFetching ||
    unitsQuery.isFetching ||
    docTypesQuery.isFetching;

  const statItems: CompactStatItem[] = React.useMemo(
    () => [
      {
        label: "Currencies",
        value: String(currencyTotal),
        unit: "ISO 4217",
        icon: Coins,
      },
      {
        label: "Countries",
        value: String(countryTotal),
        unit: "regions",
        icon: Globe2,
      },
      {
        label: "Units",
        value: String(unitTotal),
        unit: "measures",
        icon: Ruler,
      },
      {
        label: "Document Types",
        value: String(docTotal),
        unit: "KYC / KYB",
        icon: FileText,
      },
    ],
    [currencyTotal, countryTotal, unitTotal, docTotal],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="International Reference Core"
        description="Manage supported currencies, countries, states/regions, measurement units, and KYC/KYB document types."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-md text-xs"
            onClick={() => {
              void currenciesQuery.refetch();
              void countriesQuery.refetch();
              void unitsQuery.refetch();
              void docTypesQuery.refetch();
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
        defaultValue="currencies"
        orientation="vertical"
        className="grid gap-4 lg:grid-cols-12 lg:items-start"
      >
        <Card className="rounded-md border-border bg-card p-2 shadow-none lg:col-span-3">
          <TabsList className="flex h-auto w-full flex-col items-stretch gap-1 bg-transparent p-0">
            <TabsTrigger
              value="currencies"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Coins className="size-3.5" />
              Currencies
            </TabsTrigger>
            <TabsTrigger
              value="countries"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Globe2 className="size-3.5" />
              Countries & Regions
            </TabsTrigger>
            <TabsTrigger
              value="units"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Ruler className="size-3.5" />
              Units
            </TabsTrigger>
            <TabsTrigger
              value="document-types"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <FileText className="size-3.5" />
              Document Types
            </TabsTrigger>
          </TabsList>
        </Card>

        <div className="min-w-0 lg:col-span-9">
          <TabsContent value="currencies" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Currencies
                  </CardTitle>
                  <CardDescription className="text-xs">
                    ISO 4217 currencies, minor units (0–4 decimals), and single base currency.
                  </CardDescription>
                </div>
                {canWrite ? (
                  <Button
                    type="button"
                    size="sm"
                    className="rounded-md text-xs"
                    onClick={openCreateCurrency}
                  >
                    <Plus className="size-3.5" />
                    Add Currency
                  </Button>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                <div className="relative max-w-xs">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={currSearch}
                    onChange={(e) => {
                      setCurrSearch(e.target.value);
                      setCurrPage(1);
                    }}
                    placeholder="Search code, name, or symbol..."
                    className="h-9 rounded-md pl-8 text-xs"
                  />
                </div>
                {currenciesQuery.isError ? (
                  <QueueErrorBanner
                    error={currenciesQuery.error}
                    onRetry={() => void currenciesQuery.refetch()}
                  />
                ) : null}
                <div className="overflow-hidden rounded-md border border-border">
                  {currenciesQuery.isLoading ? (
                    <div className="space-y-2 p-4">
                      <Skeleton className="h-10 w-full rounded-md" />
                      <Skeleton className="h-10 w-full rounded-md" />
                    </div>
                  ) : (
                    <>
                      <Table>
                        <TableHeader className="bg-muted/40">
                          <TableRow className="hover:bg-transparent">
                            <TableHead className="px-3 text-xs">Code</TableHead>
                            <TableHead className="px-3 text-xs">Name</TableHead>
                            <TableHead className="px-3 text-xs">Symbol</TableHead>
                            <TableHead className="px-3 text-xs">Decimals</TableHead>
                            <TableHead className="px-3 text-xs">Base</TableHead>
                            <TableHead className="px-3 text-xs">Status</TableHead>
                            <TableHead className="px-3 text-right text-xs">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                      <TableBody>
                        {currencyRows.length === 0 ? (
                          <TableEmptyRow colSpan={7} />
                        ) : (
                          currencyRows.map((c) => (
                          <TableRow key={c.code}>
                            <TableCell className="font-mono text-xs font-medium">
                              {c.code}
                            </TableCell>
                            <TableCell className="font-medium">
                              {c.name}
                            </TableCell>
                            <TableCell>{c.symbol}</TableCell>
                            <TableCell className="tabular-nums">
                              {c.minor_unit}
                            </TableCell>
                            <TableCell>
                              {c.is_base ? (
                                <Badge variant="default" className="gap-1 text-[10px]">
                                  <Star className="size-3 fill-current" />
                                  Base
                                </Badge>
                              ) : (
                                <span className="text-xs text-muted-foreground">
                                  —
                                </span>
                              )}
                            </TableCell>
                            <TableCell>
                              <StatusBadge
                                status={c.is_active ? "active" : "inactive"}
                              />
                            </TableCell>
                            <TableCell className="text-right">
                              {canWrite ? (
                                <div className="inline-flex items-center justify-end gap-1">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    title="Edit currency"
                                    aria-label="Edit currency"
                                    onClick={() => openEditCurrency(c)}
                                  >
                                    <Pencil className="size-3.5" />
                                  </Button>
                                  {!c.is_base ? (
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      title="Delete currency"
                                      aria-label="Delete currency"
                                      onClick={() =>
                                        setDeleteTarget({
                                          kind: "currency",
                                          code: c.code,
                                          label: `${c.code} (${c.name})`,
                                        })
                                      }
                                    >
                                      <Trash2 className="size-3.5 text-destructive" />
                                    </Button>
                                  ) : null}
                                </div>
                              ) : (
                                <span className="text-xs text-muted-foreground">
                                  —
                                </span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                    <TablePagination
                      page={currPage}
                      pageSize={currPageSize}
                      total={currencyTotal}
                      onPageChange={setCurrPage}
                      onPageSizeChange={(next) => {
                        setCurrPageSize(next);
                        setCurrPage(1);
                      }}
                    />
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="countries" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Countries & Regions
                  </CardTitle>
                  <CardDescription className="text-xs">
                    ISO 3166-1 alpha-2 countries and their states, provinces, or districts.
                  </CardDescription>
                </div>
                {canWrite ? (
                  <Button
                    type="button"
                    size="sm"
                    className="rounded-md text-xs"
                    onClick={openCreateCountry}
                  >
                    <Plus className="size-3.5" />
                    Add Country
                  </Button>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                <div className="relative max-w-xs">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={countrySearch}
                    onChange={(e) => {
                      setCountrySearch(e.target.value);
                      setCountryPage(1);
                    }}
                    placeholder="Search code, country, currency..."
                    className="h-9 rounded-md pl-8 text-xs"
                  />
                </div>
                {countriesQuery.isError ? (
                  <QueueErrorBanner
                    error={countriesQuery.error}
                    onRetry={() => void countriesQuery.refetch()}
                  />
                ) : null}
                <div className="overflow-hidden rounded-md border border-border">
                  {countriesQuery.isLoading ? (
                    <div className="space-y-2 p-4">
                      <Skeleton className="h-10 w-full rounded-md" />
                      <Skeleton className="h-10 w-full rounded-md" />
                    </div>
                  ) : (
                    <>
                      <Table>
                        <TableHeader className="bg-muted/40">
                          <TableRow className="hover:bg-transparent">
                            <TableHead className="px-3 text-xs">Code</TableHead>
                            <TableHead className="px-3 text-xs">Country</TableHead>
                            <TableHead className="px-3 text-xs">Currency</TableHead>
                            <TableHead className="px-3 text-xs">Locale</TableHead>
                            <TableHead className="px-3 text-xs">Phone</TableHead>
                            <TableHead className="px-3 text-xs">Status</TableHead>
                            <TableHead className="px-3 text-right text-xs">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                      <TableBody>
                        {countryRows.length === 0 ? (
                          <TableEmptyRow colSpan={7} />
                        ) : (
                          countryRows.map((c) => (
                          <TableRow key={c.code}>
                            <TableCell className="font-mono text-xs font-medium">
                              {c.code}
                            </TableCell>
                            <TableCell className="font-medium">
                              {c.name}
                            </TableCell>
                            <TableCell className="font-mono text-xs">
                              {c.default_currency_code}
                            </TableCell>
                            <TableCell className="font-mono text-xs">
                              {c.default_locale}
                            </TableCell>
                            <TableCell className="font-mono text-xs">
                              {c.phone_code ?? "—"}
                            </TableCell>
                            <TableCell>
                              <StatusBadge
                                status={c.is_active ? "active" : "inactive"}
                              />
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="inline-flex items-center justify-end gap-1">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setRegionsCountry(c);
                                    setRegionPage(1);
                                    setEditingRegion(null);
                                    setRegionCode("");
                                    setRegionName("");
                                    setRegionKind("state");
                                    setRegionActive(true);
                                    setRegionError(null);
                                  }}
                                >
                                  <MapPin className="size-3.5" />
                                  Regions
                                </Button>
                                {canWrite ? (
                                  <>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      title="Edit country"
                                      aria-label="Edit country"
                                      onClick={() => openEditCountry(c)}
                                    >
                                      <Pencil className="size-3.5" />
                                    </Button>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      title="Delete country"
                                      aria-label="Delete country"
                                      onClick={() =>
                                        setDeleteTarget({
                                          kind: "country",
                                          code: c.code,
                                          label: `${c.code} (${c.name})`,
                                        })
                                      }
                                    >
                                      <Trash2 className="size-3.5 text-destructive" />
                                    </Button>
                                  </>
                                ) : null}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                    <TablePagination
                      page={countryPage}
                      pageSize={countryPageSize}
                      total={countryTotal}
                      onPageChange={setCountryPage}
                      onPageSizeChange={(next) => {
                        setCountryPageSize(next);
                        setCountryPage(1);
                      }}
                    />
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="units" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Measurement Units
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Catalog and B2B order units of measure.
                  </CardDescription>
                </div>
                {canWrite ? (
                  <Button
                    type="button"
                    size="sm"
                    className="rounded-md text-xs"
                    onClick={openCreateUnit}
                  >
                    <Plus className="size-3.5" />
                    Add Unit
                  </Button>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                {unitsQuery.isError ? (
                  <QueueErrorBanner
                    error={unitsQuery.error}
                    onRetry={() => void unitsQuery.refetch()}
                  />
                ) : null}
                <div className="overflow-hidden rounded-md border border-border">
                  {unitsQuery.isLoading ? (
                    <div className="space-y-2 p-4">
                      <Skeleton className="h-10 w-full rounded-md" />
                      <Skeleton className="h-10 w-full rounded-md" />
                    </div>
                  ) : (
                    <>
                      <Table>
                        <TableHeader className="bg-muted/40">
                          <TableRow className="hover:bg-transparent">
                            <TableHead className="px-3 text-xs">Code</TableHead>
                            <TableHead className="px-3 text-xs">Name</TableHead>
                            <TableHead className="px-3 text-xs">
                              Allows Fraction
                            </TableHead>
                            <TableHead className="px-3 text-right text-xs">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                      <TableBody>
                        {units.length === 0 ? (
                          <TableEmptyRow colSpan={4} />
                        ) : (
                          units.map((u) => (
                          <TableRow key={u.code}>
                            <TableCell className="font-mono text-xs font-medium">
                              {u.code}
                            </TableCell>
                            <TableCell className="font-medium">
                              {u.name}
                            </TableCell>
                            <TableCell className="text-xs">
                              {u.allows_fraction ? "Yes" : "No"}
                            </TableCell>
                            <TableCell className="text-right">
                              {canWrite ? (
                                <div className="inline-flex items-center justify-end gap-1">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    title="Edit unit"
                                    aria-label="Edit unit"
                                    onClick={() => openEditUnit(u)}
                                  >
                                    <Pencil className="size-3.5" />
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    title="Delete unit"
                                    aria-label="Delete unit"
                                    onClick={() =>
                                      setDeleteTarget({
                                        kind: "unit",
                                        code: u.code,
                                        label: `${u.code} (${u.name})`,
                                      })
                                    }
                                  >
                                    <Trash2 className="size-3.5 text-destructive" />
                                  </Button>
                                </div>
                              ) : (
                                <span className="text-xs text-muted-foreground">
                                  —
                                </span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                    <TablePagination
                      page={unitPage}
                      pageSize={unitPageSize}
                      total={unitTotal}
                      onPageChange={setUnitPage}
                      onPageSizeChange={(next) => {
                        setUnitPageSize(next);
                        setUnitPage(1);
                      }}
                    />
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="document-types" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    KYC & KYB Document Types
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Required and optional verification documents by entity type and country.
                  </CardDescription>
                </div>
                {canWrite ? (
                  <Button
                    type="button"
                    size="sm"
                    className="rounded-md text-xs"
                    onClick={openCreateDoc}
                  >
                    <Plus className="size-3.5" />
                    Add Document Type
                  </Button>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                {docTypesQuery.isError ? (
                  <QueueErrorBanner
                    error={docTypesQuery.error}
                    onRetry={() => void docTypesQuery.refetch()}
                  />
                ) : null}
                <div className="overflow-hidden rounded-md border border-border">
                  {docTypesQuery.isLoading ? (
                    <div className="space-y-2 p-4">
                      <Skeleton className="h-10 w-full rounded-md" />
                      <Skeleton className="h-10 w-full rounded-md" />
                    </div>
                  ) : (
                    <>
                      <Table>
                        <TableHeader className="bg-muted/40">
                          <TableRow className="hover:bg-transparent">
                            <TableHead className="px-3 text-xs">Code</TableHead>
                            <TableHead className="px-3 text-xs">Name</TableHead>
                            <TableHead className="px-3 text-xs">
                              Applies To
                            </TableHead>
                            <TableHead className="px-3 text-xs">
                              Country
                            </TableHead>
                            <TableHead className="px-3 text-xs">
                              Required
                            </TableHead>
                            <TableHead className="px-3 text-xs">Status</TableHead>
                            <TableHead className="px-3 text-right text-xs">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                      <TableBody>
                        {docTypes.length === 0 ? (
                          <TableEmptyRow colSpan={7} />
                        ) : (
                          docTypes.map((d) => (
                          <TableRow key={d.code}>
                            <TableCell className="font-mono text-xs font-medium">
                              {d.code}
                            </TableCell>
                            <TableCell className="font-medium">
                              {d.name}
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="text-[10px]">
                                {d.applies_to}
                              </Badge>
                            </TableCell>
                            <TableCell className="font-mono text-xs">
                              {d.country_code ?? "Global"}
                            </TableCell>
                            <TableCell className="text-xs">
                              {d.is_required ? "Required" : "Optional"}
                            </TableCell>
                            <TableCell>
                              <StatusBadge
                                status={d.is_active ? "active" : "inactive"}
                              />
                            </TableCell>
                            <TableCell className="text-right">
                              {canWrite ? (
                                <div className="inline-flex items-center justify-end gap-1">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    title="Edit document type"
                                    aria-label="Edit document type"
                                    onClick={() => openEditDoc(d)}
                                  >
                                    <Pencil className="size-3.5" />
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    title="Delete document type"
                                    aria-label="Delete document type"
                                    onClick={() =>
                                      setDeleteTarget({
                                        kind: "document_type",
                                        code: d.code,
                                        label: `${d.code} (${d.name})`,
                                      })
                                    }
                                  >
                                    <Trash2 className="size-3.5 text-destructive" />
                                  </Button>
                                </div>
                              ) : (
                                <span className="text-xs text-muted-foreground">
                                  —
                                </span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                    <TablePagination
                      page={docPage}
                      pageSize={docPageSize}
                      total={docTotal}
                      onPageChange={setDocPage}
                      onPageSizeChange={(next) => {
                        setDocPageSize(next);
                        setDocPage(1);
                      }}
                    />
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>

      {/* Currency Drawer */}
      <Sheet open={currencyModalOpen} onOpenChange={setCurrencyModalOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingCurrency ? `Edit Currency (${editingCurrency.code})` : "Add Currency"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Configure ISO 4217 currency code, symbol, minor unit scale, and base flag.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveCurrency} className="space-y-4 p-4">
            {currError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {currError}
              </div>
            ) : null}
            {!editingCurrency ? (
              <div className="space-y-1.5">
                <Label htmlFor="curr-code">Code (ISO 4217)</Label>
                <Input
                  id="curr-code"
                  value={currCode}
                  onChange={(e) => setCurrCode(e.target.value.toUpperCase())}
                  placeholder="EUR"
                  maxLength={3}
                  required
                />
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="curr-name">Name</Label>
                <Input
                  id="curr-name"
                  value={currName}
                  onChange={(e) => setCurrName(e.target.value)}
                  placeholder="Euro"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="curr-symbol">Symbol</Label>
                <Input
                  id="curr-symbol"
                  value={currSymbol}
                  onChange={(e) => setCurrSymbol(e.target.value)}
                  placeholder="€"
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="curr-minor">Minor Unit (0–4 decimals)</Label>
              <Input
                id="curr-minor"
                type="number"
                min={0}
                max={4}
                value={currMinorUnit}
                onChange={(e) => setCurrMinorUnit(Number(e.target.value))}
                required
              />
            </div>
            <div className="flex flex-wrap gap-4">
              {!editingCurrency || !editingCurrency.is_base ? (
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                  <Checkbox
                    checked={currIsBase}
                    onCheckedChange={(v) => setCurrIsBase(v === true)}
                  />
                  Set as Base Currency
                </label>
              ) : null}
              {!editingCurrency?.is_base ? (
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                  <Checkbox
                    checked={currIsActive}
                    onCheckedChange={(v) => setCurrIsActive(v === true)}
                  />
                  Active
                </label>
              ) : null}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setCurrencyModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={createCurrency.isPending || updateCurrency.isPending}
              >
                {editingCurrency ? "Save Changes" : "Add Currency"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Country Drawer */}
      <Sheet open={countryModalOpen} onOpenChange={setCountryModalOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingCountry ? `Edit Country (${editingCountry.code})` : "Add Country"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Configure ISO 3166-1 alpha-2 country defaults.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveCountry} className="space-y-4 p-4">
            {countryError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {countryError}
              </div>
            ) : null}
            {!editingCountry ? (
              <div className="space-y-1.5">
                <Label htmlFor="country-code">Code (ISO-2)</Label>
                <Input
                  id="country-code"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
                  placeholder="CA"
                  maxLength={2}
                  required
                />
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="country-name">Country Name</Label>
              <Input
                id="country-name"
                value={countryName}
                onChange={(e) => setCountryName(e.target.value)}
                placeholder="Canada"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="country-curr">Default Currency</Label>
                <select
                  id="country-curr"
                  value={countryCurr}
                  onChange={(e) => setCountryCurr(e.target.value)}
                  className={`${QUEUE_SELECT_CLASS} w-full`}
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="country-locale">Default Language</Label>
                <select
                  id="country-locale"
                  value={countryLocale}
                  onChange={(e) => setCountryLocale(e.target.value)}
                  className={`${QUEUE_SELECT_CLASS} w-full`}
                >
                  {locales.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.code} — {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="country-phone">Phone Code</Label>
              <Input
                id="country-phone"
                value={countryPhone}
                onChange={(e) => setCountryPhone(e.target.value)}
                placeholder="+1"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Checkbox
                checked={countryActive}
                onCheckedChange={(v) => setCountryActive(v === true)}
              />
              Active
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setCountryModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={createCountry.isPending || updateCountry.isPending}
              >
                {editingCountry ? "Save Changes" : "Add Country"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Country Regions Drawer */}
      <Sheet
        open={Boolean(regionsCountry)}
        onOpenChange={(open) => {
          if (!open) setRegionsCountry(null);
        }}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {regionsCountry
                ? `${regionsCountry.name} (${regionsCountry.code}) Regions`
                : "Regions"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Manage states, provinces, emirates, or districts for this country.
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 p-4">
            {regionError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {regionError}
              </div>
            ) : null}
            {canWrite ? (
              <form
                onSubmit={handleSaveRegion}
                className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-4 sm:items-end"
              >
                <div className="space-y-1">
                  <Label htmlFor="reg-code">Code</Label>
                  <Input
                    id="reg-code"
                    value={regionCode}
                    onChange={(e) => setRegionCode(e.target.value.toUpperCase())}
                    placeholder="CA"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="reg-name">Name</Label>
                  <Input
                    id="reg-name"
                    value={regionName}
                    onChange={(e) => setRegionName(e.target.value)}
                    placeholder="California"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="reg-kind">Kind</Label>
                  <select
                    id="reg-kind"
                    value={regionKind}
                    onChange={(e) => setRegionKind(e.target.value as RegionKind)}
                    className={`${QUEUE_SELECT_CLASS} w-full`}
                  >
                    <option value="state">state</option>
                    <option value="province">province</option>
                    <option value="region">region</option>
                    <option value="county">county</option>
                    <option value="district">district</option>
                    <option value="emirate">emirate</option>
                    <option value="other">other</option>
                  </select>
                </div>
                <Button
                  type="submit"
                  size="sm"
                  className="rounded-md text-xs"
                  loading={createRegion.isPending || updateRegion.isPending}
                >
                  {editingRegion ? "Update" : "Add Region"}
                </Button>
              </form>
            ) : null}
            <div className="overflow-hidden rounded-md border border-border">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="px-3 text-xs">Code</TableHead>
                    <TableHead className="px-3 text-xs">Name</TableHead>
                    <TableHead className="px-3 text-xs">Kind</TableHead>
                    <TableHead className="px-3 text-xs">Status</TableHead>
                    <TableHead className="px-3 text-right text-xs">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {regions.length === 0 ? (
                    <TableEmptyRow colSpan={5} />
                  ) : (
                    regions.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="px-3 py-2.5 font-mono text-xs font-medium">
                          {r.code}
                        </TableCell>
                        <TableCell className="px-3 py-2.5">{r.name}</TableCell>
                        <TableCell className="px-3 py-2.5 text-xs">
                          {r.kind}
                        </TableCell>
                        <TableCell className="px-3 py-2.5">
                          <StatusBadge
                            status={r.is_active ? "active" : "inactive"}
                          />
                        </TableCell>
                        <TableCell className="px-3 py-2.5 text-right">
                          {canWrite && regionsCountry ? (
                            <div className="inline-flex items-center justify-end gap-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="rounded-md text-xs"
                                title="Edit region"
                                aria-label="Edit region"
                                onClick={() => {
                                  setEditingRegion(r);
                                  setRegionCode(r.code);
                                  setRegionName(r.name);
                                  setRegionKind(r.kind);
                                  setRegionActive(r.is_active);
                                }}
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="rounded-md text-xs"
                                title="Delete region"
                                aria-label="Delete region"
                                onClick={() =>
                                  setDeleteTarget({
                                    kind: "region",
                                    countryCode: regionsCountry.code,
                                    id: r.id,
                                    label: `${r.code} (${r.name})`,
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
                page={regionPage}
                pageSize={regionPageSize}
                total={regionTotal}
                onPageChange={setRegionPage}
                onPageSizeChange={(next) => {
                  setRegionPageSize(next);
                  setRegionPage(1);
                }}
              />
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Unit Drawer */}
      <Sheet open={unitModalOpen} onOpenChange={setUnitModalOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingUnit ? `Edit Unit (${editingUnit.code})` : "Add Unit"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Define catalog measurement unit code and fractional support.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveUnit} className="space-y-4 p-4">
            {unitError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {unitError}
              </div>
            ) : null}
            {!editingUnit ? (
              <div className="space-y-1.5">
                <Label htmlFor="unit-code">Code (snake_case)</Label>
                <Input
                  id="unit-code"
                  value={unitCode}
                  onChange={(e) => setUnitCode(e.target.value.toLowerCase())}
                  placeholder="pallet"
                  required
                />
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="unit-name">Name</Label>
              <Input
                id="unit-name"
                value={unitName}
                onChange={(e) => setUnitName(e.target.value)}
                placeholder="Pallets"
                required
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Checkbox
                checked={unitFraction}
                onCheckedChange={(v) => setUnitFraction(v === true)}
              />
              Allows Fractional Quantities
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setUnitModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={createUnit.isPending || updateUnit.isPending}
              >
                {editingUnit ? "Save Changes" : "Add Unit"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Document Type Drawer */}
      <Sheet open={docModalOpen} onOpenChange={setDocModalOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingDoc
                ? `Edit Document Type (${editingDoc.code})`
                : "Add Document Type"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Configure KYC/KYB verification requirements and optional country scope.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveDoc} className="space-y-4 p-4">
            {docError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {docError}
              </div>
            ) : null}
            {!editingDoc ? (
              <div className="space-y-1.5">
                <Label htmlFor="doc-code">Code (snake_case)</Label>
                <Input
                  id="doc-code"
                  value={docCode}
                  onChange={(e) => setDocCode(e.target.value.toLowerCase())}
                  placeholder="vat_certificate"
                  required
                />
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="doc-name">Name</Label>
              <Input
                id="doc-name"
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
                placeholder="VAT Certificate"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="doc-applies">Applies To</Label>
                <select
                  id="doc-applies"
                  value={docAppliesTo}
                  onChange={(e) =>
                    setDocAppliesTo(e.target.value as DocumentAppliesTo)
                  }
                  className={`${QUEUE_SELECT_CLASS} w-full`}
                >
                  <option value="seller">seller</option>
                  <option value="company">company</option>
                  <option value="user">user</option>
                  <option value="all">all</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doc-country">Country (Optional)</Label>
                <select
                  id="doc-country"
                  value={docCountry}
                  onChange={(e) => setDocCountry(e.target.value)}
                  className={`${QUEUE_SELECT_CLASS} w-full`}
                >
                  <option value="">Global (All Countries)</option>
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <Checkbox
                  checked={docRequired}
                  onCheckedChange={(v) => setDocRequired(v === true)}
                />
                Required
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <Checkbox
                  checked={docExpiry}
                  onCheckedChange={(v) => setDocExpiry(v === true)}
                />
                Has Expiry Date
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <Checkbox
                  checked={docActive}
                  onCheckedChange={(v) => setDocActive(v === true)}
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
                onClick={() => setDocModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={createDocType.isPending || updateDocType.isPending}
              >
                {editingDoc ? "Save Changes" : "Add Document Type"}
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
