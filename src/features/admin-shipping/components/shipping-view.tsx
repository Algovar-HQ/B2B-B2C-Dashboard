"use client";

import * as React from "react";
import {
  DollarSign,
  Globe2,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { QueueErrorBanner } from "@/components/common/admin-queue-controls";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  useAdminCountries,
  useAdminCurrencies,
} from "@/features/admin-reference/hooks/use-admin-reference";
import type {
  AdminCarrier,
  AdminShippingMethod,
  AdminShippingRate,
  AdminShippingZone,
  ShippingMethodType,
} from "@/features/admin-shipping/api/admin-shipping.api";
import {
  useAdminCarriers,
  useAdminShippingMethods,
  useAdminShippingRates,
  useAdminShippingZones,
  useCreateCarrier,
  useCreateShippingMethod,
  useCreateShippingRate,
  useCreateShippingZone,
  useDeleteCarrier,
  useDeleteShippingMethod,
  useDeleteShippingRate,
  useDeleteShippingZone,
  usePutShippingMethodCountries,
  usePutShippingZoneAreas,
  useUpdateCarrier,
  useUpdateShippingMethod,
  useUpdateShippingRate,
  useUpdateShippingZone,
} from "@/features/admin-shipping/hooks/use-admin-shipping";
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

export function ShippingView() {
  const { data: currentUser } = useCurrentUser();
  const canWrite = hasAllPermissions(currentUser?.permissions, [
    "shipping:write",
  ]);

  const [carrierPage, setCarrierPage] = React.useState(1);
  const [carrierPageSize, setCarrierPageSize] = React.useState(15);
  const [carrierSearch, setCarrierSearch] = React.useState("");

  const [zonePage, setZonePage] = React.useState(1);
  const [zonePageSize, setZonePageSize] = React.useState(15);
  const [zoneSearch, setZoneSearch] = React.useState("");

  const [methodPage, setMethodPage] = React.useState(1);
  const [methodPageSize, setMethodPageSize] = React.useState(15);
  const [methodSearch, setMethodSearch] = React.useState("");

  const [ratePage, setRatePage] = React.useState(1);
  const [ratePageSize, setRatePageSize] = React.useState(15);
  const [rateSearch, setRateSearch] = React.useState("");

  const carriersQuery = useAdminCarriers({
    page: carrierPage,
    page_size: carrierPageSize,
    search: carrierSearch.trim() || undefined,
  });
  const allCarriersQuery = useAdminCarriers({ page: 1, page_size: 500 });
  const zonesQuery = useAdminShippingZones({
    page: zonePage,
    page_size: zonePageSize,
    search: zoneSearch.trim() || undefined,
  });
  const allZonesQuery = useAdminShippingZones({ page: 1, page_size: 500 });
  const methodsQuery = useAdminShippingMethods({
    page: methodPage,
    page_size: methodPageSize,
    search: methodSearch.trim() || undefined,
  });
  const allMethodsQuery = useAdminShippingMethods({ page: 1, page_size: 500 });
  const ratesQuery = useAdminShippingRates({
    page: ratePage,
    page_size: ratePageSize,
    search: rateSearch.trim() || undefined,
  });

  const countriesQuery = useAdminCountries({ page: 1, page_size: 500 });
  const currenciesQuery = useAdminCurrencies({ page: 1, page_size: 500 });

  const createCarrier = useCreateCarrier();
  const updateCarrier = useUpdateCarrier();
  const deleteCarrier = useDeleteCarrier();

  const createZone = useCreateShippingZone();
  const updateZone = useUpdateShippingZone();
  const deleteZone = useDeleteShippingZone();
  const putZoneAreas = usePutShippingZoneAreas();

  const createMethod = useCreateShippingMethod();
  const updateMethod = useUpdateShippingMethod();
  const deleteMethod = useDeleteShippingMethod();
  const putMethodCountries = usePutShippingMethodCountries();

  const createRate = useCreateShippingRate();
  const updateRate = useUpdateShippingRate();
  const deleteRate = useDeleteShippingRate();

  const carriers = carriersQuery.data?.items ?? [];
  const carrierTotal = carriersQuery.data?.total ?? 0;
  const allCarriers = allCarriersQuery.data?.items ?? carriers;

  const zones = zonesQuery.data?.items ?? [];
  const zoneTotal = zonesQuery.data?.total ?? 0;
  const allZones = allZonesQuery.data?.items ?? zones;

  const methods = methodsQuery.data?.items ?? [];
  const methodTotal = methodsQuery.data?.total ?? 0;
  const allMethods = allMethodsQuery.data?.items ?? methods;

  const rates = ratesQuery.data?.items ?? [];
  const rateTotal = ratesQuery.data?.total ?? 0;

  const countries = countriesQuery.data?.items ?? [];
  const currencies = currenciesQuery.data?.items ?? [];

  // Carrier Modal
  const [carrierOpen, setCarrierOpen] = React.useState(false);
  const [editingCarrier, setEditingCarrier] =
    React.useState<AdminCarrier | null>(null);
  const [carCode, setCarCode] = React.useState("");
  const [carName, setCarName] = React.useState("");
  const [carUrl, setCarUrl] = React.useState("");
  const [carActive, setCarActive] = React.useState(true);
  const [carErr, setCarErr] = React.useState<string | null>(null);

  // Zone Modal
  const [zoneOpen, setZoneOpen] = React.useState(false);
  const [editingZone, setEditingZone] =
    React.useState<AdminShippingZone | null>(null);
  const [zName, setZName] = React.useState("");
  const [zCountry, setZCountry] = React.useState("");
  const [zActive, setZActive] = React.useState(true);
  const [zErr, setZErr] = React.useState<string | null>(null);

  // Zone Areas Modal
  const [areasZone, setAreasZone] = React.useState<AdminShippingZone | null>(
    null,
  );
  const [areaDraft, setAreaDraft] = React.useState<
    Array<{ country_code: string; region: string }>
  >([]);
  const [newAreaCountry, setNewAreaCountry] = React.useState("US");
  const [newAreaRegion, setNewAreaRegion] = React.useState("");

  // Method Modal
  const [methodOpen, setMethodOpen] = React.useState(false);
  const [editingMethod, setEditingMethod] =
    React.useState<AdminShippingMethod | null>(null);
  const [mCarrierId, setMCarrierId] = React.useState("");
  const [mName, setMName] = React.useState("");
  const [mType, setMType] = React.useState<ShippingMethodType>("courier");
  const [mCod, setMCod] = React.useState(true);
  const [mActive, setMActive] = React.useState(true);
  const [mErr, setMErr] = React.useState<string | null>(null);

  // Method Countries Modal
  const [countriesMethod, setCountriesMethod] =
    React.useState<AdminShippingMethod | null>(null);
  const [selectedMethodCountries, setSelectedMethodCountries] = React.useState<
    Set<string>
  >(new Set());

  // Rate Modal
  const [rateOpen, setRateOpen] = React.useState(false);
  const [editingRate, setEditingRate] =
    React.useState<AdminShippingRate | null>(null);
  const [rMethodId, setRMethodId] = React.useState("");
  const [rZoneId, setRZoneId] = React.useState("");
  const [rCurrency, setRCurrency] = React.useState("USD");
  const [rBaseFee, setRBaseFee] = React.useState("10");
  const [rPerKg, setRPerKg] = React.useState("0");
  const [rFreeMin, setRFreeMin] = React.useState("");
  const [rMinDays, setRMinDays] = React.useState("1");
  const [rMaxDays, setRMaxDays] = React.useState("3");
  const [rErr, setRErr] = React.useState<string | null>(null);

  // Delete Confirmation
  const [deleteTarget, setDeleteTarget] = React.useState<{
    kind: "carrier" | "zone" | "method" | "rate";
    id: string;
    label: string;
  } | null>(null);

  const isDeleting =
    deleteCarrier.isPending ||
    deleteZone.isPending ||
    deleteMethod.isPending ||
    deleteRate.isPending;

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === "carrier") {
        await deleteCarrier.mutateAsync(deleteTarget.id);
      } else if (deleteTarget.kind === "zone") {
        await deleteZone.mutateAsync(deleteTarget.id);
      } else if (deleteTarget.kind === "method") {
        await deleteMethod.mutateAsync(deleteTarget.id);
      } else {
        await deleteRate.mutateAsync(deleteTarget.id);
      }
      toast.success(`Deleted ${deleteTarget.label}.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(formatError(err));
    }
  }

  const isFetching =
    carriersQuery.isFetching ||
    zonesQuery.isFetching ||
    methodsQuery.isFetching ||
    ratesQuery.isFetching;

  const statItems: CompactStatItem[] = React.useMemo(
    () => [
      {
        label: "Carriers",
        value: String(carrierTotal),
        unit: "providers",
        icon: Truck,
      },
      {
        label: "Shipping Zones",
        value: String(zoneTotal),
        unit: "regions",
        icon: MapPin,
      },
      {
        label: "Methods",
        value: String(methodTotal),
        unit: "configured",
        icon: Globe2,
      },
      {
        label: "Rate Rules",
        value: String(rateTotal),
        unit: "tariffs",
        icon: DollarSign,
      },
    ],
    [carrierTotal, zoneTotal, methodTotal, rateTotal],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Shipping & Carriers"
        description="Manage global carriers, shipping zones, platform shipping methods, country coverage, and zone rates."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-md text-xs"
            onClick={() => {
              void carriersQuery.refetch();
              void zonesQuery.refetch();
              void methodsQuery.refetch();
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
        defaultValue="carriers"
        orientation="vertical"
        className="grid gap-4 lg:grid-cols-12 lg:items-start"
      >
        <Card className="rounded-md border-border bg-card p-2 shadow-none lg:col-span-3">
          <TabsList className="flex h-auto w-full flex-col items-stretch gap-1 bg-transparent p-0">
            <TabsTrigger
              value="carriers"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Truck className="size-3.5" />
              Carriers
            </TabsTrigger>
            <TabsTrigger
              value="zones"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <MapPin className="size-3.5" />
              Shipping Zones
            </TabsTrigger>
            <TabsTrigger
              value="methods"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Globe2 className="size-3.5" />
              Shipping Methods
            </TabsTrigger>
            <TabsTrigger
              value="rates"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <DollarSign className="size-3.5" />
              Shipping Rates
            </TabsTrigger>
          </TabsList>
        </Card>

        <div className="min-w-0 lg:col-span-9">
          {/* CARRIERS TAB */}
          <TabsContent value="carriers" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Global Carriers
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Shipping carriers and tracking URL templates.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative w-52">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={carrierSearch}
                      onChange={(e) => {
                        setCarrierSearch(e.target.value);
                        setCarrierPage(1);
                      }}
                      placeholder="Search carriers..."
                      className="h-9 rounded-md pl-8 text-xs"
                    />
                  </div>
                  {canWrite ? (
                    <Button
                      type="button"
                      size="sm"
                      className="rounded-md text-xs"
                      onClick={() => {
                        setEditingCarrier(null);
                        setCarCode("");
                        setCarName("");
                        setCarUrl("");
                        setCarActive(true);
                        setCarErr(null);
                        setCarrierOpen(true);
                      }}
                    >
                      <Plus className="size-3.5" />
                      Add Carrier
                    </Button>
                  ) : null}
                </div>
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                {carriersQuery.isError ? (
                  <QueueErrorBanner
                    error={carriersQuery.error}
                    onRetry={() => void carriersQuery.refetch()}
                  />
                ) : null}
                <div className="overflow-hidden rounded-md border border-border">
                  {carriersQuery.isLoading ? (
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
                            <TableHead className="px-3 text-xs">Methods</TableHead>
                            <TableHead className="px-3 text-xs">Status</TableHead>
                            <TableHead className="px-3 text-right text-xs">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                      <TableBody>
                        {carriers.length === 0 ? (
                          <TableEmptyRow colSpan={5} />
                        ) : (
                          carriers.map((c) => (
                            <TableRow key={c.id}>
                              <TableCell className="font-mono text-xs font-medium">
                                {c.code}
                              </TableCell>
                              <TableCell className="font-medium">
                                {c.name}
                              </TableCell>
                              <TableCell className="text-xs tabular-nums">
                                {c.methods_count}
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
                                      title="Edit carrier"
                                      aria-label="Edit carrier"
                                      onClick={() => {
                                        setEditingCarrier(c);
                                        setCarCode(c.code);
                                        setCarName(c.name);
                                        setCarUrl(
                                          c.tracking_url_template ?? "",
                                        );
                                        setCarActive(c.is_active);
                                        setCarErr(null);
                                        setCarrierOpen(true);
                                      }}
                                    >
                                      <Pencil className="size-3.5" />
                                    </Button>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      title="Delete carrier"
                                      aria-label="Delete carrier"
                                      onClick={() =>
                                        setDeleteTarget({
                                          kind: "carrier",
                                          id: c.id,
                                          label: c.name,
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
                      page={carrierPage}
                      pageSize={carrierPageSize}
                      total={carrierTotal}
                      onPageChange={setCarrierPage}
                      onPageSizeChange={(next) => {
                        setCarrierPageSize(next);
                        setCarrierPage(1);
                      }}
                    />
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ZONES TAB */}
          <TabsContent value="zones" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Shipping Zones
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Regional and international destination zones.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative w-52">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={zoneSearch}
                      onChange={(e) => {
                        setZoneSearch(e.target.value);
                        setZonePage(1);
                      }}
                      placeholder="Search zones..."
                      className="h-9 rounded-md pl-8 text-xs"
                    />
                  </div>
                  {canWrite ? (
                    <Button
                      type="button"
                      size="sm"
                      className="rounded-md text-xs"
                      onClick={() => {
                        setEditingZone(null);
                        setZName("");
                        setZCountry("");
                        setZActive(true);
                        setZErr(null);
                        setZoneOpen(true);
                      }}
                    >
                      <Plus className="size-3.5" />
                      Add Zone
                    </Button>
                  ) : null}
                </div>
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                {zonesQuery.isError ? (
                  <QueueErrorBanner
                    error={zonesQuery.error}
                    onRetry={() => void zonesQuery.refetch()}
                  />
                ) : null}
                <div className="overflow-hidden rounded-md border border-border">
                  {zonesQuery.isLoading ? (
                    <div className="space-y-2 p-4">
                      <Skeleton className="h-10 w-full rounded-md" />
                      <Skeleton className="h-10 w-full rounded-md" />
                    </div>
                  ) : (
                    <>
                      <Table>
                        <TableHeader className="bg-muted/40">
                          <TableRow className="hover:bg-transparent">
                            <TableHead className="px-3 text-xs">Name</TableHead>
                            <TableHead className="px-3 text-xs">
                              Primary Country
                            </TableHead>
                            <TableHead className="px-3 text-xs">Areas</TableHead>
                            <TableHead className="px-3 text-xs">Rates</TableHead>
                            <TableHead className="px-3 text-xs">Status</TableHead>
                            <TableHead className="px-3 text-right text-xs">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                      <TableBody>
                        {zones.length === 0 ? (
                          <TableEmptyRow colSpan={6} />
                        ) : (
                          zones.map((z) => (
                            <TableRow key={z.id}>
                              <TableCell className="font-medium">
                                {z.name}
                              </TableCell>
                              <TableCell className="font-mono text-xs">
                                {z.country_code ?? "Multi"}
                              </TableCell>
                              <TableCell>
                                <Badge variant="secondary" className="text-[10px]">
                                  {z.areas.length} areas
                                </Badge>
                              </TableCell>
                              <TableCell className="text-xs tabular-nums">
                                {z.rates_count}
                              </TableCell>
                              <TableCell>
                                <StatusBadge
                                  status={z.is_active ? "active" : "inactive"}
                                />
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="inline-flex items-center justify-end gap-1">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setAreasZone(z);
                                      setAreaDraft(
                                        z.areas.map((a) => ({
                                          country_code: a.country_code,
                                          region: a.region ?? "",
                                        })),
                                      );
                                      setNewAreaCountry(
                                        countries[0]?.code ?? "US",
                                      );
                                      setNewAreaRegion("");
                                    }}
                                  >
                                    Areas
                                  </Button>
                                  {canWrite ? (
                                    <>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        title="Edit zone"
                                        aria-label="Edit zone"
                                        onClick={() => {
                                          setEditingZone(z);
                                          setZName(z.name);
                                          setZCountry(z.country_code ?? "");
                                          setZActive(z.is_active);
                                          setZErr(null);
                                          setZoneOpen(true);
                                        }}
                                      >
                                        <Pencil className="size-3.5" />
                                      </Button>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        title="Delete zone"
                                        aria-label="Delete zone"
                                        onClick={() =>
                                          setDeleteTarget({
                                            kind: "zone",
                                            id: z.id,
                                            label: z.name,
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
                      page={zonePage}
                      pageSize={zonePageSize}
                      total={zoneTotal}
                      onPageChange={setZonePage}
                      onPageSizeChange={(next) => {
                        setZonePageSize(next);
                        setZonePage(1);
                      }}
                    />
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* METHODS TAB */}
          <TabsContent value="methods" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Platform Shipping Methods
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Platform-managed shipping methods and country availability.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative w-52">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={methodSearch}
                      onChange={(e) => {
                        setMethodSearch(e.target.value);
                        setMethodPage(1);
                      }}
                      placeholder="Search methods..."
                      className="h-9 rounded-md pl-8 text-xs"
                    />
                  </div>
                  {canWrite ? (
                    <Button
                      type="button"
                      size="sm"
                      className="rounded-md text-xs"
                      onClick={() => {
                        setEditingMethod(null);
                        setMCarrierId("");
                        setMName("");
                        setMType("courier");
                        setMCod(true);
                        setMActive(true);
                        setMErr(null);
                        setMethodOpen(true);
                      }}
                    >
                      <Plus className="size-3.5" />
                      Add Method
                    </Button>
                  ) : null}
                </div>
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                {methodsQuery.isError ? (
                  <QueueErrorBanner
                    error={methodsQuery.error}
                    onRetry={() => void methodsQuery.refetch()}
                  />
                ) : null}
                <div className="overflow-hidden rounded-md border border-border">
                  {methodsQuery.isLoading ? (
                    <div className="space-y-2 p-4">
                      <Skeleton className="h-10 w-full rounded-md" />
                      <Skeleton className="h-10 w-full rounded-md" />
                    </div>
                  ) : (
                    <>
                      <Table>
                        <TableHeader className="bg-muted/40">
                          <TableRow className="hover:bg-transparent">
                            <TableHead className="px-3 text-xs">
                              Method
                            </TableHead>
                            <TableHead className="px-3 text-xs">
                              Carrier
                            </TableHead>
                            <TableHead className="px-3 text-xs">Type</TableHead>
                            <TableHead className="px-3 text-xs">COD</TableHead>
                            <TableHead className="px-3 text-xs">
                              Countries
                            </TableHead>
                            <TableHead className="px-3 text-xs">
                              Status
                            </TableHead>
                            <TableHead className="px-3 text-right text-xs">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                      <TableBody>
                        {methods.length === 0 ? (
                          <TableEmptyRow colSpan={7} />
                        ) : (
                          methods.map((m) => (
                            <TableRow key={m.id}>
                              <TableCell className="font-medium">
                                {m.name}
                              </TableCell>
                              <TableCell className="text-xs">
                                {m.carrier_name ?? "—"}
                              </TableCell>
                              <TableCell className="text-xs capitalize">
                                {m.type}
                              </TableCell>
                              <TableCell className="text-xs">
                                {m.supports_cod ? "Yes" : "No"}
                              </TableCell>
                              <TableCell>
                                <Badge variant="secondary" className="text-[10px]">
                                  {m.countries.length} countries
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <StatusBadge
                                  status={m.is_active ? "active" : "inactive"}
                                />
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="inline-flex items-center justify-end gap-1">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setCountriesMethod(m);
                                      setSelectedMethodCountries(
                                        new Set(
                                          m.countries.map(
                                            (c) => c.country_code,
                                          ),
                                        ),
                                      );
                                    }}
                                  >
                                    Countries
                                  </Button>
                                  {canWrite ? (
                                    <>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        title="Edit method"
                                        aria-label="Edit method"
                                        onClick={() => {
                                          setEditingMethod(m);
                                          setMCarrierId(m.carrier_id ?? "");
                                          setMName(m.name);
                                          setMType(m.type);
                                          setMCod(m.supports_cod);
                                          setMActive(m.is_active);
                                          setMErr(null);
                                          setMethodOpen(true);
                                        }}
                                      >
                                        <Pencil className="size-3.5" />
                                      </Button>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        title="Delete method"
                                        aria-label="Delete method"
                                        onClick={() =>
                                          setDeleteTarget({
                                            kind: "method",
                                            id: m.id,
                                            label: m.name,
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
                      page={methodPage}
                      pageSize={methodPageSize}
                      total={methodTotal}
                      onPageChange={setMethodPage}
                      onPageSizeChange={(next) => {
                        setMethodPageSize(next);
                        setMethodPage(1);
                      }}
                    />
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* RATES TAB */}
          <TabsContent value="rates" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Platform Shipping Rates
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Base fees, per-kg rates, free-shipping thresholds, and ETA
                    windows per method and zone.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative w-52">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={rateSearch}
                      onChange={(e) => {
                        setRateSearch(e.target.value);
                        setRatePage(1);
                      }}
                      placeholder="Search rates..."
                      className="h-9 rounded-md pl-8 text-xs"
                    />
                  </div>
                  {canWrite ? (
                    <Button
                      type="button"
                      size="sm"
                      className="rounded-md text-xs"
                      onClick={() => {
                        setEditingRate(null);
                        setRMethodId(allMethods[0]?.id ?? "");
                        setRZoneId(allZones[0]?.id ?? "");
                        setRCurrency("USD");
                        setRBaseFee("10");
                        setRPerKg("0");
                        setRFreeMin("");
                        setRMinDays("1");
                        setRMaxDays("3");
                        setRErr(null);
                        setRateOpen(true);
                      }}
                    >
                      <Plus className="size-3.5" />
                      Add Rate
                    </Button>
                  ) : null}
                </div>
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                {ratesQuery.isError ? (
                  <QueueErrorBanner
                    error={ratesQuery.error}
                    onRetry={() => void ratesQuery.refetch()}
                  />
                ) : null}
                <div className="overflow-hidden rounded-md border border-border">
                  {ratesQuery.isLoading ? (
                    <div className="space-y-2 p-4">
                      <Skeleton className="h-10 w-full rounded-md" />
                      <Skeleton className="h-10 w-full rounded-md" />
                    </div>
                  ) : (
                    <>
                      <Table>
                        <TableHeader className="bg-muted/40">
                          <TableRow className="hover:bg-transparent">
                            <TableHead className="px-3 text-xs">
                              Method
                            </TableHead>
                            <TableHead className="px-3 text-xs">Zone</TableHead>
                            <TableHead className="px-3 text-xs">
                              Base Fee
                            </TableHead>
                            <TableHead className="px-3 text-xs">
                              Per kg
                            </TableHead>
                            <TableHead className="px-3 text-xs">
                              Free Above
                            </TableHead>
                            <TableHead className="px-3 text-xs">
                              ETA (Days)
                            </TableHead>
                            <TableHead className="px-3 text-right text-xs">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                      <TableBody>
                        {rates.length === 0 ? (
                          <TableEmptyRow colSpan={7} />
                        ) : (
                          rates.map((r) => (
                            <TableRow key={r.id}>
                              <TableCell className="font-medium">
                                {r.shipping_method_name}
                              </TableCell>
                              <TableCell className="text-xs">
                                {r.zone_name}
                              </TableCell>
                              <TableCell className="font-mono text-xs tabular-nums">
                                {r.base_fee} {r.currency_code}
                              </TableCell>
                              <TableCell className="font-mono text-xs tabular-nums">
                                {r.fee_per_kg}
                              </TableCell>
                              <TableCell className="font-mono text-xs tabular-nums">
                                {r.free_shipping_min_amount ?? "—"}
                              </TableCell>
                              <TableCell className="text-xs tabular-nums">
                                {r.min_days}–{r.max_days}d
                              </TableCell>
                              <TableCell className="text-right">
                                {canWrite ? (
                                  <div className="inline-flex items-center justify-end gap-1">
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      title="Edit rate"
                                      aria-label="Edit rate"
                                      onClick={() => {
                                        setEditingRate(r);
                                        setRMethodId(r.shipping_method_id);
                                        setRZoneId(r.zone_id);
                                        setRCurrency(r.currency_code);
                                        setRBaseFee(r.base_fee);
                                        setRPerKg(r.fee_per_kg);
                                        setRFreeMin(
                                          r.free_shipping_min_amount ?? "",
                                        );
                                        setRMinDays(String(r.min_days));
                                        setRMaxDays(String(r.max_days));
                                        setRErr(null);
                                        setRateOpen(true);
                                      }}
                                    >
                                      <Pencil className="size-3.5" />
                                    </Button>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      title="Delete rate"
                                      aria-label="Delete rate"
                                      onClick={() =>
                                        setDeleteTarget({
                                          kind: "rate",
                                          id: r.id,
                                          label: `${r.shipping_method_name} (${r.zone_name})`,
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
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>

      {/* Carrier Drawer */}
      <Sheet open={carrierOpen} onOpenChange={setCarrierOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingCarrier
                ? `Edit Carrier (${editingCarrier.code})`
                : "Add Carrier"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Configure shipping carrier details and tracking template.
            </SheetDescription>
          </SheetHeader>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setCarErr(null);
              try {
                if (editingCarrier) {
                  await updateCarrier.mutateAsync({
                    id: editingCarrier.id,
                    payload: {
                      name: carName.trim(),
                      tracking_url_template: carUrl.trim() || null,
                      is_active: carActive,
                    },
                  });
                  toast.success(`Updated carrier "${carName.trim()}".`);
                } else {
                  await createCarrier.mutateAsync({
                    code: carCode.trim(),
                    name: carName.trim(),
                    tracking_url_template: carUrl.trim() || null,
                    is_active: carActive,
                  });
                  toast.success(`Created carrier "${carName.trim()}".`);
                }
                setCarrierOpen(false);
              } catch (err) {
                setCarErr(formatError(err));
              }
            }}
            className="space-y-4 p-4"
          >
            {!editingCarrier ? (
              <div className="space-y-1.5">
                <Label htmlFor="car-code">Carrier Code</Label>
                <Input
                  id="car-code"
                  value={carCode}
                  onChange={(e) => setCarCode(e.target.value)}
                  placeholder="dhl_express"
                  required
                />
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="car-name">Name</Label>
              <Input
                id="car-name"
                value={carName}
                onChange={(e) => setCarName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="car-url">Tracking URL Template</Label>
              <Input
                id="car-url"
                value={carUrl}
                onChange={(e) => setCarUrl(e.target.value)}
                placeholder="https://track.example.com/{tracking_number}"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium">
              <Checkbox
                checked={carActive}
                onCheckedChange={(v) => setCarActive(Boolean(v))}
              />
              Active
            </label>
            {carErr ? <p className="text-xs text-destructive">{carErr}</p> : null}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setCarrierOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                disabled={createCarrier.isPending || updateCarrier.isPending}
              >
                {createCarrier.isPending || updateCarrier.isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Saving
                  </>
                ) : (
                  "Save Carrier"
                )}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Zone Drawer */}
      <Sheet open={zoneOpen} onOpenChange={setZoneOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingZone ? `Edit Zone (${editingZone.name})` : "Add Zone"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Create or update a shipping destination zone.
            </SheetDescription>
          </SheetHeader>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setZErr(null);
              try {
                if (editingZone) {
                  await updateZone.mutateAsync({
                    id: editingZone.id,
                    payload: {
                      name: zName.trim(),
                      country_code: zCountry || null,
                      is_active: zActive,
                    },
                  });
                  toast.success(`Updated zone "${zName.trim()}".`);
                } else {
                  await createZone.mutateAsync({
                    name: zName.trim(),
                    country_code: zCountry || null,
                    is_active: zActive,
                  });
                  toast.success(`Created zone "${zName.trim()}".`);
                }
                setZoneOpen(false);
              } catch (err) {
                setZErr(formatError(err));
              }
            }}
            className="space-y-4 p-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="z-name">Zone Name</Label>
              <Input
                id="z-name"
                value={zName}
                onChange={(e) => setZName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="z-country">Primary Country (optional)</Label>
              <select
                id="z-country"
                value={zCountry}
                onChange={(e) => setZCountry(e.target.value)}
                className="h-9 w-full rounded-md border border-border bg-background px-2.5 text-sm"
              >
                <option value="">Multi-country / Global</option>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium">
              <Checkbox
                checked={zActive}
                onCheckedChange={(v) => setZActive(Boolean(v))}
              />
              Active
            </label>
            {zErr ? <p className="text-xs text-destructive">{zErr}</p> : null}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setZoneOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                disabled={createZone.isPending || updateZone.isPending}
              >
                {createZone.isPending || updateZone.isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Saving
                  </>
                ) : (
                  "Save Zone"
                )}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Zone Areas Drawer */}
      <Sheet
        open={Boolean(areasZone)}
        onOpenChange={(open) => !open && setAreasZone(null)}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              Zone Areas — {areasZone?.name}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Assign countries and optional regions to this shipping zone.
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 p-4">
            <div className="flex gap-2">
              <select
                value={newAreaCountry}
                onChange={(e) => setNewAreaCountry(e.target.value)}
                className="h-9 flex-1 rounded-md border border-border bg-background px-2.5 text-xs"
              >
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
              <Input
                value={newAreaRegion}
                onChange={(e) => setNewAreaRegion(e.target.value)}
                placeholder="Region (optional)"
                className="h-9 w-36 text-xs"
              />
              <Button
                type="button"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => {
                  setAreaDraft((prev) => [
                    ...prev,
                    {
                      country_code: newAreaCountry,
                      region: newAreaRegion.trim(),
                    },
                  ]);
                  setNewAreaRegion("");
                }}
              >
                Add
              </Button>
            </div>
            <div className="max-h-80 space-y-1.5 overflow-y-auto rounded-md border border-border p-2">
              {areaDraft.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  No areas added.
                </p>
              ) : (
                areaDraft.map((a, idx) => (
                  <div
                    key={`${a.country_code}-${a.region}-${idx}`}
                    className="flex items-center justify-between rounded bg-muted/40 px-2.5 py-1.5 text-xs"
                  >
                    <span>
                      <strong className="font-mono">{a.country_code}</strong>{" "}
                      {a.region ? `(${a.region})` : "(All regions)"}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAreaDraft((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setAreasZone(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                className="rounded-md text-xs"
                disabled={putZoneAreas.isPending}
                onClick={async () => {
                  if (!areasZone) return;
                  try {
                    await putZoneAreas.mutateAsync({
                      id: areasZone.id,
                      items: areaDraft.map((a) => ({
                        country_code: a.country_code,
                        region: a.region || null,
                      })),
                    });
                    toast.success("Updated shipping zone areas.");
                    setAreasZone(null);
                  } catch (err) {
                    toast.error(formatError(err));
                  }
                }}
              >
                {putZoneAreas.isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Saving
                  </>
                ) : (
                  "Save Areas"
                )}
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Method Drawer */}
      <Sheet open={methodOpen} onOpenChange={setMethodOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingMethod
                ? `Edit Method (${editingMethod.name})`
                : "Add Platform Shipping Method"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Configure a platform-managed shipping method.
            </SheetDescription>
          </SheetHeader>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setMErr(null);
              try {
                if (editingMethod) {
                  await updateMethod.mutateAsync({
                    id: editingMethod.id,
                    payload: {
                      carrier_id: mCarrierId || null,
                      name: mName.trim(),
                      type: mType,
                      supports_cod: mCod,
                      is_active: mActive,
                    },
                  });
                  toast.success(`Updated method "${mName.trim()}".`);
                } else {
                  await createMethod.mutateAsync({
                    carrier_id: mCarrierId || null,
                    name: mName.trim(),
                    type: mType,
                    supports_cod: mCod,
                    is_active: mActive,
                  });
                  toast.success(`Created method "${mName.trim()}".`);
                }
                setMethodOpen(false);
              } catch (err) {
                setMErr(formatError(err));
              }
            }}
            className="space-y-4 p-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="m-name">Method Name</Label>
              <Input
                id="m-name"
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="m-carrier">Carrier (optional)</Label>
                <select
                  id="m-carrier"
                  value={mCarrierId}
                  onChange={(e) => setMCarrierId(e.target.value)}
                  className="h-9 w-full rounded-md border border-border bg-background px-2.5 text-sm"
                >
                  <option value="">None</option>
                  {allCarriers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-type">Type</Label>
                <select
                  id="m-type"
                  value={mType}
                  onChange={(e) =>
                    setMType(e.target.value as ShippingMethodType)
                  }
                  className="h-9 w-full rounded-md border border-border bg-background px-2.5 text-sm"
                >
                  <option value="courier">Courier</option>
                  <option value="freight">Freight</option>
                  <option value="pickup">Pickup</option>
                  <option value="digital">Digital</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-xs font-medium">
                <Checkbox
                  checked={mCod}
                  onCheckedChange={(v) => setMCod(Boolean(v))}
                />
                Supports COD
              </label>
              <label className="flex items-center gap-2 text-xs font-medium">
                <Checkbox
                  checked={mActive}
                  onCheckedChange={(v) => setMActive(Boolean(v))}
                />
                Active
              </label>
            </div>
            {mErr ? <p className="text-xs text-destructive">{mErr}</p> : null}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setMethodOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                disabled={createMethod.isPending || updateMethod.isPending}
              >
                {createMethod.isPending || updateMethod.isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Saving
                  </>
                ) : (
                  "Save Method"
                )}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Method Countries Drawer */}
      <Sheet
        open={Boolean(countriesMethod)}
        onOpenChange={(open) => !open && setCountriesMethod(null)}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              Country Coverage — {countriesMethod?.name}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Select countries where this shipping method is available.
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 p-4">
            <div className="max-h-96 grid grid-cols-2 gap-2 overflow-y-auto rounded-md border border-border p-3">
              {countries.map((c) => {
                const checked = selectedMethodCountries.has(c.code);
                return (
                  <label
                    key={c.code}
                    className="flex cursor-pointer items-center gap-2 text-xs"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(v) => {
                        setSelectedMethodCountries((prev) => {
                          const next = new Set(prev);
                          if (v) next.add(c.code);
                          else next.delete(c.code);
                          return next;
                        });
                      }}
                    />
                    <span className="truncate">
                      <strong className="font-mono">{c.code}</strong> {c.name}
                    </span>
                  </label>
                );
              })}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setCountriesMethod(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                className="rounded-md text-xs"
                disabled={putMethodCountries.isPending}
                onClick={async () => {
                  if (!countriesMethod) return;
                  try {
                    await putMethodCountries.mutateAsync({
                      id: countriesMethod.id,
                      items: [...selectedMethodCountries].map((code) => ({
                        country_code: code,
                        is_active: true,
                      })),
                    });
                    toast.success("Updated method country coverage.");
                    setCountriesMethod(null);
                  } catch (err) {
                    toast.error(formatError(err));
                  }
                }}
              >
                {putMethodCountries.isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Saving
                  </>
                ) : (
                  "Save Coverage"
                )}
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Rate Drawer */}
      <Sheet open={rateOpen} onOpenChange={setRateOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingRate ? "Edit Shipping Rate" : "Add Shipping Rate"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Configure shipping fee rules per method and zone.
            </SheetDescription>
          </SheetHeader>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setRErr(null);
              try {
                if (editingRate) {
                  await updateRate.mutateAsync({
                    id: editingRate.id,
                    payload: {
                      currency_code: rCurrency,
                      base_fee: Number(rBaseFee),
                      fee_per_kg: Number(rPerKg),
                      free_shipping_min_amount: rFreeMin
                        ? Number(rFreeMin)
                        : null,
                      min_days: Number(rMinDays),
                      max_days: Number(rMaxDays),
                    },
                  });
                  toast.success("Updated shipping rate.");
                } else {
                  await createRate.mutateAsync({
                    shipping_method_id: rMethodId,
                    zone_id: rZoneId,
                    currency_code: rCurrency,
                    base_fee: Number(rBaseFee),
                    fee_per_kg: Number(rPerKg),
                    free_shipping_min_amount: rFreeMin
                      ? Number(rFreeMin)
                      : null,
                    min_days: Number(rMinDays),
                    max_days: Number(rMaxDays),
                  });
                  toast.success("Created shipping rate.");
                }
                setRateOpen(false);
              } catch (err) {
                setRErr(formatError(err));
              }
            }}
            className="space-y-4 p-4"
          >
            {!editingRate ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="r-method">Shipping Method</Label>
                  <select
                    id="r-method"
                    value={rMethodId}
                    onChange={(e) => setRMethodId(e.target.value)}
                    required
                    className="h-9 w-full rounded-md border border-border bg-background px-2.5 text-sm"
                  >
                    <option value="">Select method</option>
                    {allMethods.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="r-zone">Shipping Zone</Label>
                  <select
                    id="r-zone"
                    value={rZoneId}
                    onChange={(e) => setRZoneId(e.target.value)}
                    required
                    className="h-9 w-full rounded-md border border-border bg-background px-2.5 text-sm"
                  >
                    <option value="">Select zone</option>
                    {allZones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : null}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="r-curr">Currency</Label>
                <select
                  id="r-curr"
                  value={rCurrency}
                  onChange={(e) => setRCurrency(e.target.value)}
                  className="h-9 w-full rounded-md border border-border bg-background px-2.5 text-sm"
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="r-base">Base Fee</Label>
                <Input
                  id="r-base"
                  type="number"
                  step="0.01"
                  value={rBaseFee}
                  onChange={(e) => setRBaseFee(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="r-kg">Fee / kg</Label>
                <Input
                  id="r-kg"
                  type="number"
                  step="0.01"
                  value={rPerKg}
                  onChange={(e) => setRPerKg(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="r-free">Free Above</Label>
                <Input
                  id="r-free"
                  type="number"
                  step="0.01"
                  value={rFreeMin}
                  onChange={(e) => setRFreeMin(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="r-min">Min Days</Label>
                <Input
                  id="r-min"
                  type="number"
                  value={rMinDays}
                  onChange={(e) => setRMinDays(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="r-max">Max Days</Label>
                <Input
                  id="r-max"
                  type="number"
                  value={rMaxDays}
                  onChange={(e) => setRMaxDays(e.target.value)}
                  required
                />
              </div>
            </div>
            {rErr ? <p className="text-xs text-destructive">{rErr}</p> : null}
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
                disabled={createRate.isPending || updateRate.isPending}
              >
                {createRate.isPending || updateRate.isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Saving
                  </>
                ) : (
                  "Save Rate"
                )}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Confirm Delete"
        description={
          deleteTarget
            ? `Delete "${deleteTarget.label}"? Items with active dependencies cannot be deleted.`
            : ""
        }
        confirmLabel="Delete"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
