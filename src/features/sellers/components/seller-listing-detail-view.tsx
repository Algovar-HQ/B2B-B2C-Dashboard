"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Layers,
  Loader2,
  Package,
  Pencil,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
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
  type ListingVariantDto,
  useCreateListingVariant,
  useDeleteListingVariant,
  useSellerListing,
  useSellerListingCatalogOptions,
  useUpdateListingVariant,
  useUpdateSellerListing,
} from "../api/seller-listings.api";
import { SellerPriceTiersDialog } from "./seller-price-tiers-dialog";

function resolveImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const base =
    process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/api\/v1\/?$/, "") ??
    "http://localhost:3000";
  return `${base}${url.startsWith("/") ? "" : "/"}${url}`;
}

export function SellerListingDetailView({ listingId }: { listingId: string }) {
  const { data: seller, isLoading: loadingSeller } = useMySellerQuery();
  const sellerId = seller?.id;

  const { data: listing, isLoading: loadingListing } = useSellerListing(
    sellerId,
    listingId,
  );
  const { data: catalogOptions } = useSellerListingCatalogOptions(sellerId);

  const updateListing = useUpdateSellerListing(sellerId, listingId);
  const createVariant = useCreateListingVariant(sellerId, listingId);
  const updateVariant = useUpdateListingVariant(sellerId, listingId);
  const deleteVariant = useDeleteListingVariant(sellerId, listingId);

  // Listing settings draft state synced via key/reset pattern
  const [sellsB2c, setSellsB2c] = React.useState(true);
  const [sellsB2b, setSellsB2b] = React.useState(false);
  const [visibility, setVisibility] = React.useState<
    "public" | "b2b_only" | "private"
  >("public");
  const [originCountry, setOriginCountry] = React.useState("");
  const [warrantyMonths, setWarrantyMonths] = React.useState("");
  const [dispatchDays, setDispatchDays] = React.useState("1");
  const [sellerNote, setSellerNote] = React.useState("");
  const hydratedIdRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (listing && hydratedIdRef.current !== listing.id) {
      hydratedIdRef.current = listing.id;
      setSellsB2c(listing.sells_b2c);
      setSellsB2b(listing.sells_b2b);
      setVisibility(listing.visibility);
      setOriginCountry(listing.origin_country ?? "");
      setWarrantyMonths(
        listing.warranty_months !== null ? String(listing.warranty_months) : "",
      );
      setDispatchDays(String(listing.dispatch_days));
      setSellerNote(listing.seller_note ?? "");
    }
  }, [listing]);

  // Variant modal state
  const [variantDialogOpen, setVariantDialogOpen] = React.useState(false);
  const [editingVariant, setEditingVariant] =
    React.useState<ListingVariantDto | null>(null);
  const [deleteTarget, setDeleteTarget] =
    React.useState<ListingVariantDto | null>(null);
  const [tierTarget, setTierTarget] = React.useState<ListingVariantDto | null>(
    null,
  );

  const [productVariantId, setProductVariantId] = React.useState("");
  const [sku, setSku] = React.useState("");
  const [unitCode, setUnitCode] = React.useState("pcs");
  const [currencyCode, setCurrencyCode] = React.useState("USD");
  const [retailPrice, setRetailPrice] = React.useState("");
  const [wholesalePrice, setWholesalePrice] = React.useState("");
  const [compareAtPrice, setCompareAtPrice] = React.useState("");
  const [minOrderQty, setMinOrderQty] = React.useState("1");
  const [maxOrderQty, setMaxOrderQty] = React.useState("");
  const [orderIncrement, setOrderIncrement] = React.useState("1");
  const [taxInclusive, setTaxInclusive] = React.useState(false);
  const [trackInventory, setTrackInventory] = React.useState(true);
  const [isActive, setIsActive] = React.useState(true);

  const countryOptions = React.useMemo(
    () =>
      (catalogOptions?.countries ?? []).map((c) => ({
        value: c.code,
        label: `${c.name} (${c.code})`,
      })),
    [catalogOptions?.countries],
  );

  const currencyOptions = React.useMemo(
    () =>
      (catalogOptions?.currencies ?? []).map((c) => ({
        value: c.code,
        label: `${c.code} — ${c.name} (${c.minor_unit} dec)`,
      })),
    [catalogOptions?.currencies],
  );

  const unitOptions = React.useMemo(
    () =>
      (catalogOptions?.units ?? []).map((u) => ({
        value: u.code,
        label: `${u.code} — ${u.name}${u.allows_fraction ? " (fractional)" : ""}`,
      })),
    [catalogOptions?.units],
  );

  const selectedCurrency = React.useMemo(
    () =>
      (catalogOptions?.currencies ?? []).find((c) => c.code === currencyCode),
    [catalogOptions?.currencies, currencyCode],
  );

  const selectedUnit = React.useMemo(
    () => (catalogOptions?.units ?? []).find((u) => u.code === unitCode),
    [catalogOptions?.units, unitCode],
  );

  const usedProductVariantIds = React.useMemo(
    () => new Set((listing?.variants ?? []).map((v) => v.product_variant_id)),
    [listing?.variants],
  );

  const availableProductVariantOptions = React.useMemo(
    () =>
      (listing?.available_product_variants ?? [])
        .filter((pv) => !usedProductVariantIds.has(pv.id))
        .map((pv) => ({
          value: pv.id,
          label: `${pv.name}${pv.barcode ? ` · ${pv.barcode}` : ""}`,
        })),
    [listing?.available_product_variants, usedProductVariantIds],
  );

  const openAddVariant = () => {
    setEditingVariant(null);
    const firstAvailable = availableProductVariantOptions[0]?.value ?? "";
    setProductVariantId(firstAvailable);
    setSku("");
    setUnitCode("pcs");
    setCurrencyCode(seller?.default_currency_code ?? "USD");
    setRetailPrice("");
    setWholesalePrice("");
    setCompareAtPrice("");
    setMinOrderQty("1");
    setMaxOrderQty("");
    setOrderIncrement("1");
    setTaxInclusive(false);
    setTrackInventory(true);
    setIsActive(true);
    setVariantDialogOpen(true);
  };

  const openEditVariant = (variant: ListingVariantDto) => {
    setEditingVariant(variant);
    setProductVariantId(variant.product_variant_id);
    setSku(variant.sku);
    setUnitCode(variant.unit_code);
    setCurrencyCode(variant.currency_code);
    setRetailPrice(variant.retail_price ?? "");
    setWholesalePrice(variant.wholesale_price ?? "");
    setCompareAtPrice(variant.compare_at_price ?? "");
    setMinOrderQty(variant.min_order_qty);
    setMaxOrderQty(variant.max_order_qty ?? "");
    setOrderIncrement(variant.order_increment);
    setTaxInclusive(variant.tax_inclusive);
    setTrackInventory(variant.track_inventory);
    setIsActive(variant.is_active);
    setVariantDialogOpen(true);
  };

  const handleSaveListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellsB2c && !sellsB2b) {
      toast.error("At least one sales channel (B2C or B2B) must be enabled.");
      return;
    }
    try {
      await updateListing.mutateAsync({
        sells_b2c: sellsB2c,
        sells_b2b: sellsB2b,
        visibility,
        origin_country: originCountry || null,
        warranty_months: warrantyMonths ? Number(warrantyMonths) : null,
        dispatch_days: Math.max(0, Number(dispatchDays) || 0),
        seller_note: sellerNote.trim() || null,
      });
      toast.success(
        listing?.status === "rejected"
          ? "Listing updated and resubmitted for review."
          : "Listing settings saved.",
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update listing.",
      );
    }
  };

  const handleSaveVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sku.trim()) {
      toast.error("SKU is required.");
      return;
    }
    if (!retailPrice.trim() && !wholesalePrice.trim()) {
      toast.error("Enter at least a retail price or a wholesale price.");
      return;
    }
    try {
      if (editingVariant) {
        await updateVariant.mutateAsync({
          variantId: editingVariant.id,
          input: {
            sku: sku.trim(),
            unit_code: unitCode,
            currency_code: currencyCode,
            retail_price: retailPrice.trim() || null,
            wholesale_price: wholesalePrice.trim() || null,
            compare_at_price: compareAtPrice.trim() || null,
            min_order_qty: minOrderQty.trim() || "1",
            max_order_qty: maxOrderQty.trim() || null,
            order_increment: orderIncrement.trim() || "1",
            tax_inclusive: taxInclusive,
            track_inventory: trackInventory,
            is_active: isActive,
          },
        });
        toast.success("Listing variant updated.");
      } else {
        if (!productVariantId) {
          toast.error("Select a master product variant.");
          return;
        }
        await createVariant.mutateAsync({
          product_variant_id: productVariantId,
          sku: sku.trim(),
          unit_code: unitCode,
          currency_code: currencyCode,
          retail_price: retailPrice.trim() || null,
          wholesale_price: wholesalePrice.trim() || null,
          compare_at_price: compareAtPrice.trim() || null,
          min_order_qty: minOrderQty.trim() || "1",
          max_order_qty: maxOrderQty.trim() || null,
          order_increment: orderIncrement.trim() || "1",
          tax_inclusive: taxInclusive,
          track_inventory: trackInventory,
          is_active: isActive,
        });
        toast.success("Listing variant added.");
      }
      setVariantDialogOpen(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save listing variant.",
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteVariant.mutateAsync(deleteTarget.id);
      toast.success("Listing variant removed.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete variant.",
      );
    }
  };

  if (loadingSeller || loadingListing) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!listing) {
    return (
      <Card className="rounded-md border-border bg-card shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Listing Not Found</CardTitle>
          <CardDescription className="text-xs">
            This listing does not exist or belongs to another store.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-md text-xs"
          >
            <Link href="/seller/listings">
              <ArrowLeft className="mr-1.5 size-3.5" />
              Back to Listings
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const thumb = resolveImageUrl(listing.product.thumbnail_url);

  return (
    <div className="space-y-4">
      <PageHeader
        title={listing.product.name}
        description={`${listing.product.category_name ?? "Uncategorized"}${listing.product.brand_name ? ` · ${listing.product.brand_name}` : ""} · Listing #${listing.id}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={listing.status} />
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-md text-xs"
            >
              <Link href="/seller/listings">
                <ArrowLeft className="size-3.5" />
                Back
              </Link>
            </Button>
          </div>
        }
      />

      {listing.status === "rejected" && listing.review_note && (
        <div className="flex items-start gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-medium">Listing Rejected</p>
            <p className="mt-1 opacity-90">{listing.review_note}</p>
            <p className="mt-1 text-xs opacity-75">
              Saving changes to this listing will automatically resubmit it for
              review.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="rounded-md border-border bg-card py-0 shadow-none lg:col-span-4">
          <CardHeader className="border-b border-border px-4 py-3">
            <CardTitle className="text-sm font-semibold">
              Listing Settings
            </CardTitle>
            <CardDescription className="text-xs">
              Configure sales channels, visibility, and fulfillment details.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            <div className="mb-4 flex items-center gap-3 rounded-md border bg-muted/40 p-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-background">
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumb}
                    alt={listing.product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Package className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {listing.product.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {listing.product.slug}
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveListing} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center gap-2 rounded-md border p-2.5 text-sm">
                  <Checkbox
                    checked={sellsB2c}
                    onCheckedChange={(checked) => setSellsB2c(Boolean(checked))}
                  />
                  <span>B2C</span>
                </label>
                <label className="flex items-center gap-2 rounded-md border p-2.5 text-sm">
                  <Checkbox
                    checked={sellsB2b}
                    onCheckedChange={(checked) => setSellsB2b(Boolean(checked))}
                  />
                  <span>B2B</span>
                </label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="detail-visibility">Visibility</Label>
                <select
                  id="detail-visibility"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={visibility}
                  onChange={(e) =>
                    setVisibility(
                      e.target.value as "public" | "b2b_only" | "private",
                    )
                  }
                >
                  <option value="public">Public</option>
                  <option value="b2b_only">B2B Only</option>
                  <option value="private">Private</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label>Origin Country</Label>
                <SearchableSelect
                  options={countryOptions}
                  value={originCountry}
                  onValueChange={setOriginCountry}
                  placeholder="Optional country..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="dispatch-days">Dispatch Days</Label>
                  <Input
                    id="dispatch-days"
                    type="number"
                    min={0}
                    max={365}
                    value={dispatchDays}
                    onChange={(e) => setDispatchDays(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="warranty-months">Warranty (mo)</Label>
                  <Input
                    id="warranty-months"
                    type="number"
                    min={0}
                    max={1200}
                    placeholder="None"
                    value={warrantyMonths}
                    onChange={(e) => setWarrantyMonths(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="seller-note">Seller Note</Label>
                <textarea
                  id="seller-note"
                  rows={3}
                  className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={sellerNote}
                  onChange={(e) => setSellerNote(e.target.value)}
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={updateListing.isPending}
              >
                {updateListing.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Settings
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="rounded-md border-border bg-card py-0 shadow-none lg:col-span-8">
          <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-border px-4 py-3">
            <div>
              <CardTitle className="text-sm font-semibold">
                Listing Variants & MOQ Rules
              </CardTitle>
              <CardDescription className="text-xs">
                Assign store SKUs, minor-unit-safe pricing, units, and order
                quantity constraints to each master product variant.
              </CardDescription>
            </div>
            <Button
              size="sm"
              className="rounded-md text-xs"
              onClick={openAddVariant}
              disabled={availableProductVariantOptions.length === 0}
            >
              <Plus className="size-3.5" />
              Add Variant
            </Button>
          </CardHeader>
          <CardContent className="p-4">
            <div className="overflow-hidden rounded-md border border-border">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="px-3 text-xs">Variant / SKU</TableHead>
                    <TableHead className="px-3 text-xs">Pricing</TableHead>
                    <TableHead className="px-3 text-xs">MOQ / Step</TableHead>
                    <TableHead className="px-3 text-xs">Flags</TableHead>
                    <TableHead className="px-3 text-right text-xs">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
              <TableBody>
                {listing.variants.length === 0 ? (
                  <TableEmptyRow
                    colSpan={5}
                    message="No variants configured yet. Add at least one variant with a SKU and price to prepare this listing for buyers."
                  />
                ) : (
                  listing.variants.map((variant) => (
                    <TableRow key={variant.id}>
                      <TableCell>
                        <p className="font-medium">
                          {variant.product_variant_name}
                        </p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {variant.sku}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-0.5 text-sm">
                          {variant.retail_price !== null && (
                            <p>
                              <span className="text-xs text-muted-foreground">
                                B2C:{" "}
                              </span>
                              <span className="font-medium">
                                {variant.currency_code} {variant.retail_price}
                              </span>
                            </p>
                          )}
                          {variant.wholesale_price !== null && (
                            <p>
                              <span className="text-xs text-muted-foreground">
                                B2B:{" "}
                              </span>
                              <span className="font-medium">
                                {variant.currency_code}{" "}
                                {variant.wholesale_price}
                              </span>
                            </p>
                          )}
                          {variant.compare_at_price !== null && (
                            <p className="text-xs text-muted-foreground line-through">
                              {variant.currency_code} {variant.compare_at_price}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        <p>
                          Min{" "}
                          <span className="font-medium">
                            {variant.min_order_qty}
                          </span>{" "}
                          {variant.unit_code}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Step {variant.order_increment}
                          {variant.max_order_qty
                            ? ` · Max ${variant.max_order_qty}`
                            : ""}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          <Badge
                            variant={variant.is_active ? "default" : "secondary"}
                          >
                            {variant.is_active ? "Active" : "Inactive"}
                          </Badge>
                          {variant.tax_inclusive && (
                            <Badge variant="outline">Tax Incl.</Badge>
                          )}
                          {variant.track_inventory && (
                            <Badge variant="outline">Tracked</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setTierTarget(variant)}
                            title="Quantity price tiers"
                          >
                            <Layers className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditVariant(variant)}
                            title="Edit variant"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleteTarget(variant)}
                            title="Remove variant"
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
            </div>
          </CardContent>
        </Card>
      </div>

      <Sheet open={variantDialogOpen} onOpenChange={setVariantDialogOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingVariant ? "Edit Listing Variant" : "Add Listing Variant"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Prices are validated against the selected currency&apos;s
              minor-unit scale. Quantities respect unit fraction rules.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveVariant} className="space-y-4 p-4">
            {!editingVariant && (
              <div className="space-y-2">
                <Label>Master Product Variant *</Label>
                <SearchableSelect
                  options={availableProductVariantOptions}
                  value={productVariantId}
                  onValueChange={setProductVariantId}
                  placeholder="Select a master variant..."
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="var-sku">Store SKU *</Label>
                <Input
                  id="var-sku"
                  placeholder="e.g. PLC-X200-24V-BLK"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Unit *</Label>
                <SearchableSelect
                  options={unitOptions}
                  value={unitCode}
                  onValueChange={setUnitCode}
                  placeholder="Select unit..."
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Currency *</Label>
              <SearchableSelect
                options={currencyOptions}
                value={currencyCode}
                onValueChange={setCurrencyCode}
                placeholder="Select currency..."
              />
              {selectedCurrency && (
                <p className="text-xs text-muted-foreground">
                  {selectedCurrency.code} allows up to{" "}
                  <span className="font-medium">
                    {selectedCurrency.minor_unit}
                  </span>{" "}
                  decimal place{selectedCurrency.minor_unit === 1 ? "" : "s"}.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="var-retail">Retail Price (B2C)</Label>
                <Input
                  id="var-retail"
                  placeholder="e.g. 199.99"
                  value={retailPrice}
                  onChange={(e) => setRetailPrice(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="var-wholesale">Wholesale Price (B2B)</Label>
                <Input
                  id="var-wholesale"
                  placeholder="e.g. 149.50"
                  value={wholesalePrice}
                  onChange={(e) => setWholesalePrice(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="var-compare">Compare-At Price</Label>
                <Input
                  id="var-compare"
                  placeholder="Optional"
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="var-min-qty">Min Order Qty *</Label>
                <Input
                  id="var-min-qty"
                  value={minOrderQty}
                  onChange={(e) => setMinOrderQty(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="var-max-qty">Max Order Qty</Label>
                <Input
                  id="var-max-qty"
                  placeholder="No limit"
                  value={maxOrderQty}
                  onChange={(e) => setMaxOrderQty(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="var-step">Order Increment *</Label>
                <Input
                  id="var-step"
                  value={orderIncrement}
                  onChange={(e) => setOrderIncrement(e.target.value)}
                />
              </div>
            </div>
            {selectedUnit && !selectedUnit.allows_fraction && (
              <p className="text-xs text-muted-foreground">
                Unit &ldquo;{selectedUnit.code}&rdquo; requires whole-number
                quantities.
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="flex items-center gap-2 rounded-md border p-2.5 text-sm">
                <Checkbox
                  checked={taxInclusive}
                  onCheckedChange={(checked) =>
                    setTaxInclusive(Boolean(checked))
                  }
                />
                <span>Tax Inclusive</span>
              </label>
              <label className="flex items-center gap-2 rounded-md border p-2.5 text-sm">
                <Checkbox
                  checked={trackInventory}
                  onCheckedChange={(checked) =>
                    setTrackInventory(Boolean(checked))
                  }
                />
                <span>Track Inventory</span>
              </label>
              <label className="flex items-center gap-2 rounded-md border p-2.5 text-sm">
                <Checkbox
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(Boolean(checked))}
                />
                <span>Active</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setVariantDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                disabled={createVariant.isPending || updateVariant.isPending}
              >
                {(createVariant.isPending || updateVariant.isPending) && (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
                {editingVariant ? "Save Variant" : "Add Variant"}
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
        title="Remove Listing Variant?"
        description={`Are you sure you want to remove SKU "${deleteTarget?.sku}" from this listing?`}
        confirmLabel="Remove"
        loading={deleteVariant.isPending}
        onConfirm={handleConfirmDelete}
      />

      <SellerPriceTiersDialog
        sellerId={sellerId}
        variant={tierTarget}
        open={Boolean(tierTarget)}
        onOpenChange={(open) => {
          if (!open) setTierTarget(null);
        }}
      />
    </div>
  );
}
