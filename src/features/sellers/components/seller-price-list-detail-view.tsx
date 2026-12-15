"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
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
  useAssignPriceListCompany,
  useReplacePriceListItems,
  useSellerPriceList,
  useSellerPricingOptions,
  useUnassignPriceListCompany,
  useUpdatePriceList,
} from "../api/seller-pricing.api";

interface ItemDraft {
  listing_variant_id: string;
  min_qty: string;
  unit_price: string;
}

export function SellerPriceListDetailView({ listId }: { listId: string }) {
  const { data: seller, isLoading: loadingSeller } = useMySellerQuery();
  const sellerId = seller?.id;

  const { data: priceList, isLoading: loadingList } = useSellerPriceList(
    sellerId,
    listId,
  );
  const { data: options } = useSellerPricingOptions(sellerId);

  const updateList = useUpdatePriceList(sellerId, listId);
  const assignCompany = useAssignPriceListCompany(sellerId, listId);
  const unassignCompany = useUnassignPriceListCompany(sellerId, listId);
  const replaceItems = useReplacePriceListItems(sellerId, listId);

  const [name, setName] = React.useState("");
  const [countryCode, setCountryCode] = React.useState("");
  const [priority, setPriority] = React.useState("0");
  const [startsAt, setStartsAt] = React.useState("");
  const [endsAt, setEndsAt] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [selectedCompanyId, setSelectedCompanyId] = React.useState("");
  const [items, setItems] = React.useState<ItemDraft[]>([]);
  const hydratedRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (priceList && hydratedRef.current !== priceList.id) {
      hydratedRef.current = priceList.id;
      setName(priceList.name);
      setCountryCode(priceList.country_code ?? "");
      setPriority(String(priceList.priority));
      setStartsAt(priceList.starts_at ? priceList.starts_at.slice(0, 10) : "");
      setEndsAt(priceList.ends_at ? priceList.ends_at.slice(0, 10) : "");
      setIsActive(priceList.is_active);
      setItems(
        priceList.items.map((item) => ({
          listing_variant_id: item.listing_variant_id,
          min_qty: item.min_qty,
          unit_price: item.unit_price,
        })),
      );
    }
  }, [priceList]);

  const countryOptions = React.useMemo(
    () =>
      (options?.countries ?? []).map((c) => ({
        value: c.code,
        label: `${c.name} (${c.code})`,
      })),
    [options?.countries],
  );

  const assignedCompanyIds = React.useMemo(
    () => new Set((priceList?.companies ?? []).map((c) => c.company_id)),
    [priceList?.companies],
  );

  const availableCompanyOptions = React.useMemo(
    () =>
      (options?.companies ?? [])
        .filter((c) => !assignedCompanyIds.has(c.id))
        .map((c) => ({
          value: c.id,
          label: `${c.name} (${c.country_code}) — ${c.verification_status}`,
        })),
    [options?.companies, assignedCompanyIds],
  );

  const variantOptions = React.useMemo(
    () =>
      (options?.listing_variants ?? []).map((lv) => ({
        value: lv.id,
        label: `${lv.sku} — ${lv.product_name} (${lv.variant_name})`,
      })),
    [options?.listing_variants],
  );

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateList.mutateAsync({
        name: name.trim(),
        country_code: countryCode || null,
        priority: Number(priority) || 0,
        starts_at: startsAt ? new Date(startsAt).toISOString() : null,
        ends_at: endsAt ? new Date(endsAt).toISOString() : null,
        is_active: isActive,
      });
      toast.success("Price list settings saved.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save price list.",
      );
    }
  };

  const handleAssignCompany = async () => {
    if (!selectedCompanyId) return;
    try {
      await assignCompany.mutateAsync(selectedCompanyId);
      setSelectedCompanyId("");
      toast.success("Company assigned to price list.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to assign company.",
      );
    }
  };

  const handleUnassignCompany = async (companyId: string) => {
    try {
      await unassignCompany.mutateAsync(companyId);
      toast.success("Company removed from price list.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to remove company.",
      );
    }
  };

  const handleAddItem = () => {
    const firstVariant = variantOptions[0]?.value ?? "";
    setItems((prev) => [
      ...prev,
      { listing_variant_id: firstVariant, min_qty: "1", unit_price: "" },
    ]);
  };

  const handleSaveItems = async () => {
    try {
      await replaceItems.mutateAsync(
        items.map((item) => ({
          listing_variant_id: item.listing_variant_id,
          min_qty: item.min_qty.trim() || "1",
          unit_price: item.unit_price.trim(),
        })),
      );
      toast.success("Price list items saved.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save items.",
      );
    }
  };

  if (loadingSeller || loadingList) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!priceList) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Price List Not Found</CardTitle>
          <CardDescription>
            This price list does not exist or belongs to another store.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <Link href="/seller/price-lists">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Price Lists
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={priceList.name}
        description={`Currency: ${priceList.currency_code} (${priceList.currency_minor_unit} decimals) · Priority ${priceList.priority}`}
        actions={
          <div className="flex items-center gap-2">
            <Badge variant={priceList.is_active ? "default" : "secondary"}>
              {priceList.is_active ? "Active" : "Inactive"}
            </Badge>
            <Button asChild variant="outline">
              <Link href="/seller/price-lists">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-base">Price List Settings</CardTitle>
            <CardDescription>
              Currency ({priceList.currency_code}) is fixed for contract safety.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveMeta} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="detail-pl-name">Name *</Label>
                <Input
                  id="detail-pl-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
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
              <div className="space-y-2">
                <Label htmlFor="detail-pl-priority">Priority</Label>
                <Input
                  id="detail-pl-priority"
                  type="number"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="detail-pl-start">Starts At</Label>
                  <Input
                    id="detail-pl-start"
                    type="date"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="detail-pl-end">Ends At</Label>
                  <Input
                    id="detail-pl-end"
                    type="date"
                    value={endsAt}
                    onChange={(e) => setEndsAt(e.target.value)}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(Boolean(checked))}
                />
                <span>Active</span>
              </label>
              <Button
                type="submit"
                className="w-full"
                disabled={updateList.isPending}
              >
                {updateList.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Settings
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Building2 className="h-4 w-4" />
                Assigned B2B Companies
              </CardTitle>
              <CardDescription>
                Only assigned buyer companies receive prices from this contract
                list.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="flex-1">
                  <SearchableSelect
                    options={availableCompanyOptions}
                    value={selectedCompanyId}
                    onValueChange={setSelectedCompanyId}
                    placeholder="Select a B2B company to assign..."
                  />
                </div>
                <Button
                  onClick={handleAssignCompany}
                  disabled={!selectedCompanyId || assignCompany.isPending}
                >
                  {assignCompany.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Assign
                </Button>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {priceList.companies.length === 0 ? (
                    <TableEmptyRow
                      colSpan={4}
                      message="No companies assigned yet."
                    />
                  ) : (
                    priceList.companies.map((company) => (
                      <TableRow key={company.company_id}>
                        <TableCell className="font-medium">
                          {company.company_name}
                        </TableCell>
                        <TableCell>{company.country_code}</TableCell>
                        <TableCell>
                          <StatusBadge status={company.verification_status} />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() =>
                              handleUnassignCompany(company.company_id)
                            }
                            title="Unassign company"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div>
                <CardTitle className="text-base">
                  Contract Price List Items
                </CardTitle>
                <CardDescription>
                  Prices must use {priceList.currency_code} (up to{" "}
                  {priceList.currency_minor_unit} decimals). Changes are saved
                  atomically.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddItem}
                  disabled={variantOptions.length === 0}
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  Add Row
                </Button>
                <Button
                  size="sm"
                  onClick={handleSaveItems}
                  disabled={replaceItems.isPending}
                >
                  {replaceItems.isPending ? (
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-1.5 h-4 w-4" />
                  )}
                  Save Items
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {items.length === 0 ? (
                <p className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
                  No contract items yet. Click &ldquo;Add Row&rdquo; to override
                  pricing for any of your active SKUs.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-[1fr_110px_130px_auto] gap-2 px-1 text-xs font-medium text-muted-foreground">
                    <span>Listing Variant (SKU)</span>
                    <span>Min Qty</span>
                    <span>Unit Price ({priceList.currency_code})</span>
                    <span className="w-8" />
                  </div>
                  {items.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-[1fr_110px_130px_auto] items-center gap-2"
                    >
                      <SearchableSelect
                        options={variantOptions}
                        value={item.listing_variant_id}
                        onValueChange={(value) =>
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, listing_variant_id: value }
                                : row,
                            ),
                          )
                        }
                        placeholder="Select SKU..."
                      />
                      <Input
                        value={item.min_qty}
                        placeholder="1"
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, min_qty: e.target.value }
                                : row,
                            ),
                          )
                        }
                      />
                      <Input
                        value={item.unit_price}
                        placeholder="0.00"
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, unit_price: e.target.value }
                                : row,
                            ),
                          )
                        }
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() =>
                          setItems((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
