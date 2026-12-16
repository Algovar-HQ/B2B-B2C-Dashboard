"use client";

import * as React from "react";
import Link from "next/link";
import {
  Globe,
  Loader2,
  Pencil,
  Plus,
  ReceiptText,
  Store,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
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
  type SellerShippingMethodDto,
  useCreateSellerShippingMethod,
  useReplaceShippingCountries,
  useReplaceShippingRates,
  useSellerShippingMethods,
  useSellerShippingOptions,
  useUpdateSellerShippingMethod,
} from "../api/seller-shipping.api";

interface RateDraft {
  zone_id: string;
  currency_code: string;
  base_fee: string;
  fee_per_kg: string;
  free_shipping_min_amount: string;
  min_days: string;
  max_days: string;
}

export function SellerShippingView() {
  const { data: seller, isLoading: loadingSeller } = useMySellerQuery();
  const sellerId = seller?.id;

  const [page, setPage] = React.useState(1);
  const [methodOpen, setMethodOpen] = React.useState(false);
  const [editingMethod, setEditingMethod] =
    React.useState<SellerShippingMethodDto | null>(null);
  const [name, setName] = React.useState("");
  const [carrierId, setCarrierId] = React.useState("");
  const [type, setType] = React.useState<
    "courier" | "freight" | "pickup" | "digital"
  >("courier");
  const [supportsCod, setSupportsCod] = React.useState(true);
  const [isActive, setIsActive] = React.useState(true);

  const [countriesTarget, setCountriesTarget] =
    React.useState<SellerShippingMethodDto | null>(null);
  const [selectedCountries, setSelectedCountries] = React.useState<string[]>(
    [],
  );

  const [ratesTarget, setRatesTarget] =
    React.useState<SellerShippingMethodDto | null>(null);
  const [rates, setRates] = React.useState<RateDraft[]>([]);

  const { data: options } = useSellerShippingOptions(sellerId);
  const { data: pageData, isLoading } = useSellerShippingMethods(sellerId, {
    page,
  });

  const createMethod = useCreateSellerShippingMethod(sellerId);
  const updateMethod = useUpdateSellerShippingMethod(sellerId);
  const replaceCountries = useReplaceShippingCountries(sellerId);
  const replaceRates = useReplaceShippingRates(sellerId);

  const carrierOptions = React.useMemo(
    () => [
      { value: "", label: "No carrier (Custom)" },
      ...(options?.carriers ?? []).map((c) => ({
        value: c.id,
        label: `${c.name} (${c.code})`,
      })),
    ],
    [options?.carriers],
  );
  const zoneOptions = React.useMemo(
    () =>
      (options?.zones ?? []).map((z) => ({
        value: z.id,
        label: z.country_code ? `${z.name} (${z.country_code})` : z.name,
      })),
    [options?.zones],
  );
  const currencyOptions = React.useMemo(
    () =>
      (options?.currencies ?? []).map((c) => ({
        value: c.code,
        label: `${c.code} (${c.minor_unit} dec)`,
      })),
    [options?.currencies],
  );

  const openCreate = () => {
    setEditingMethod(null);
    setName("");
    setCarrierId("");
    setType("courier");
    setSupportsCod(true);
    setIsActive(true);
    setMethodOpen(true);
  };

  const openEdit = (m: SellerShippingMethodDto) => {
    setEditingMethod(m);
    setName(m.name);
    setCarrierId(m.carrier_id ?? "");
    setType(m.type);
    setSupportsCod(m.supports_cod);
    setIsActive(m.is_active);
    setMethodOpen(true);
  };

  const handleSaveMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingMethod) {
        await updateMethod.mutateAsync({
          methodId: editingMethod.id,
          input: {
            carrier_id: carrierId || null,
            name: name.trim(),
            type,
            supports_cod: supportsCod,
            is_active: isActive,
          },
        });
        toast.success("Shipping method updated.");
      } else {
        await createMethod.mutateAsync({
          carrier_id: carrierId || null,
          name: name.trim(),
          type,
          supports_cod: supportsCod,
          is_active: isActive,
        });
        toast.success("Shipping method created.");
      }
      setMethodOpen(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save shipping method.",
      );
    }
  };

  const openCountries = (m: SellerShippingMethodDto) => {
    setCountriesTarget(m);
    setSelectedCountries(m.countries.map((c) => c.country_code));
  };

  const handleSaveCountries = async () => {
    if (!countriesTarget) return;
    try {
      await replaceCountries.mutateAsync({
        methodId: countriesTarget.id,
        countries: selectedCountries.map((country_code) => ({
          country_code,
          is_active: true,
        })),
      });
      toast.success("Country coverage updated.");
      setCountriesTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update countries.",
      );
    }
  };

  const openRates = (m: SellerShippingMethodDto) => {
    setRatesTarget(m);
    setRates(
      m.rates.map((r) => ({
        zone_id: r.zone_id,
        currency_code: r.currency_code,
        base_fee: r.base_fee,
        fee_per_kg: r.fee_per_kg,
        free_shipping_min_amount: r.free_shipping_min_amount ?? "",
        min_days: String(r.min_days),
        max_days: String(r.max_days),
      })),
    );
  };

  const handleSaveRates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratesTarget) return;
    try {
      await replaceRates.mutateAsync({
        methodId: ratesTarget.id,
        rates: rates.map((r) => ({
          zone_id: r.zone_id,
          currency_code: r.currency_code,
          base_fee: r.base_fee.trim() || "0",
          fee_per_kg: r.fee_per_kg.trim() || "0",
          free_shipping_min_amount: r.free_shipping_min_amount.trim() || null,
          min_days: Number(r.min_days) || 1,
          max_days: Number(r.max_days) || 3,
        })),
      });
      toast.success("Zone shipping rates saved.");
      setRatesTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save rates.");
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
            Complete store onboarding before configuring shipping methods.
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
        title="Shipping Methods & Zone Rates"
        description="Configure your store's carriers, country coverage, COD support, and minor-unit-safe zone shipping rates."
        actions={
          <Button size="sm" className="rounded-md text-xs" onClick={openCreate}>
            <Plus className="size-3.5" />
            New Shipping Method
          </Button>
        }
      />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="p-4">
          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 text-xs">Method</TableHead>
                  <TableHead className="px-3 text-xs">Carrier</TableHead>
                  <TableHead className="px-3 text-xs">Type</TableHead>
                  <TableHead className="px-3 text-xs">Countries</TableHead>
                  <TableHead className="px-3 text-xs">Rates</TableHead>
                  <TableHead className="px-3 text-xs">Flags</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableEmptyRow colSpan={7} message="Loading shipping..." />
              ) : rows.length === 0 ? (
                <TableEmptyRow
                  colSpan={7}
                  message="No seller shipping methods configured yet."
                />
              ) : (
                rows.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Truck className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{m.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>{m.carrier_name ?? "Custom"}</TableCell>
                    <TableCell className="capitalize">{m.type}</TableCell>
                    <TableCell>{m.countries_count}</TableCell>
                    <TableCell>{m.rates_count}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant={m.is_active ? "default" : "secondary"}>
                          {m.is_active ? "Active" : "Inactive"}
                        </Badge>
                        {m.supports_cod && <Badge variant="outline">COD</Badge>}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openCountries(m)}
                        >
                          <Globe className="mr-1.5 h-3.5 w-3.5" />
                          Countries
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openRates(m)}
                        >
                          <ReceiptText className="mr-1.5 h-3.5 w-3.5" />
                          Rates
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEdit(m)}
                          title="Edit method"
                        >
                          <Pencil className="h-4 w-4" />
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
                Page {meta.page} of {meta.total_pages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-md text-xs"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Prev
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

      {/* Create / Edit Method Drawer */}
      <Sheet open={methodOpen} onOpenChange={setMethodOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingMethod ? "Edit Shipping Method" : "New Shipping Method"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Configure carrier, delivery type, COD support, and active state.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveMethod} className="space-y-4 p-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Standard Store Courier"
              />
            </div>
            <div className="space-y-2">
              <Label>Carrier</Label>
              <SearchableSelect
                options={carrierOptions}
                value={carrierId}
                onValueChange={setCarrierId}
                placeholder="Select carrier..."
              />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                value={type}
                onChange={(e) =>
                  setType(
                    e.target.value as
                      | "courier"
                      | "freight"
                      | "pickup"
                      | "digital",
                  )
                }
              >
                <option value="courier">Courier</option>
                <option value="freight">Freight</option>
                <option value="pickup">Pickup</option>
                <option value="digital">Digital</option>
              </select>
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={supportsCod}
                  onCheckedChange={(c) => setSupportsCod(Boolean(c))}
                />
                Supports COD
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={isActive}
                  onCheckedChange={(c) => setIsActive(Boolean(c))}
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
                Save Method
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Countries Drawer */}
      <Sheet
        open={Boolean(countriesTarget)}
        onOpenChange={(open) => {
          if (!open) setCountriesTarget(null);
        }}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              Country Coverage — {countriesTarget?.name}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Select all destination countries served by this shipping method.
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 p-4">
          <div className="grid max-h-[60vh] grid-cols-2 gap-2 overflow-y-auto rounded-md border p-3">
            {(options?.countries ?? []).map((c) => {
              const checked = selectedCountries.includes(c.code);
              return (
                <label
                  key={c.code}
                  className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-muted"
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(val) =>
                      setSelectedCountries((prev) =>
                        val
                          ? Array.from(new Set([...prev, c.code]))
                          : prev.filter((code) => code !== c.code),
                      )
                    }
                  />
                  <span>
                    {c.name} ({c.code})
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
              onClick={() => setCountriesTarget(null)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              className="rounded-md text-xs"
              onClick={handleSaveCountries}
              disabled={replaceCountries.isPending}
            >
              Save Countries
            </Button>
          </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Rates Drawer */}
      <Sheet
        open={Boolean(ratesTarget)}
        onOpenChange={(open) => {
          if (!open) setRatesTarget(null);
        }}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-3xl">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              Zone Rates — {ratesTarget?.name}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Configure base fee, per-kg fee, free-shipping threshold, and
              delivery window per zone and currency.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveRates} className="space-y-3 p-4">
            {rates.map((r, idx) => (
              <div
                key={idx}
                className="grid grid-cols-[1.4fr_1fr_80px_80px_90px_60px_60px_auto] items-center gap-2"
              >
                <SearchableSelect
                  options={zoneOptions}
                  value={r.zone_id}
                  onValueChange={(v) =>
                    setRates((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, zone_id: v } : row,
                      ),
                    )
                  }
                  placeholder="Zone"
                />
                <SearchableSelect
                  options={currencyOptions}
                  value={r.currency_code}
                  onValueChange={(v) =>
                    setRates((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, currency_code: v } : row,
                      ),
                    )
                  }
                  placeholder="Curr"
                />
                <Input
                  placeholder="Base"
                  value={r.base_fee}
                  onChange={(e) =>
                    setRates((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, base_fee: e.target.value } : row,
                      ),
                    )
                  }
                />
                <Input
                  placeholder="/kg"
                  value={r.fee_per_kg}
                  onChange={(e) =>
                    setRates((prev) =>
                      prev.map((row, i) =>
                        i === idx
                          ? { ...row, fee_per_kg: e.target.value }
                          : row,
                      ),
                    )
                  }
                />
                <Input
                  placeholder="Free ≥"
                  value={r.free_shipping_min_amount}
                  onChange={(e) =>
                    setRates((prev) =>
                      prev.map((row, i) =>
                        i === idx
                          ? { ...row, free_shipping_min_amount: e.target.value }
                          : row,
                      ),
                    )
                  }
                />
                <Input
                  placeholder="Min d"
                  value={r.min_days}
                  onChange={(e) =>
                    setRates((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, min_days: e.target.value } : row,
                      ),
                    )
                  }
                />
                <Input
                  placeholder="Max d"
                  value={r.max_days}
                  onChange={(e) =>
                    setRates((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, max_days: e.target.value } : row,
                      ),
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() =>
                    setRates((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setRates((prev) => [
                  ...prev,
                  {
                    zone_id: zoneOptions[0]?.value ?? "",
                    currency_code: seller?.default_currency_code ?? "USD",
                    base_fee: "0",
                    fee_per_kg: "0",
                    free_shipping_min_amount: "",
                    min_days: "1",
                    max_days: "3",
                  },
                ])
              }
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Add Rate Row
            </Button>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setRatesTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                disabled={replaceRates.isPending}
              >
                Save Rates
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
