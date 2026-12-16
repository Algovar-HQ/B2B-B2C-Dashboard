"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Loader2,
  Package,
  Plus,
  Search,
  Store,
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
  type SellerListingDto,
  useCreateSellerListing,
  useSellerListingCatalogOptions,
  useSellerListings,
} from "../api/seller-listings.api";

function resolveImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const base =
    process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/api\/v1\/?$/, "") ??
    "http://localhost:3000";
  return `${base}${url.startsWith("/") ? "" : "/"}${url}`;
}

export function SellerListingsView() {
  const router = useRouter();
  const { data: seller, isLoading: loadingSeller } = useMySellerQuery();
  const sellerId = seller?.id;

  const [page, setPage] = React.useState(1);
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<
    "pending" | "approved" | "rejected" | ""
  >("");

  const [createOpen, setCreateOpen] = React.useState(false);
  const [productId, setProductId] = React.useState("");
  const [sellsB2c, setSellsB2c] = React.useState(true);
  const [sellsB2b, setSellsB2b] = React.useState(false);
  const [visibility, setVisibility] = React.useState<
    "public" | "b2b_only" | "private"
  >("public");
  const [originCountry, setOriginCountry] = React.useState("");
  const [warrantyMonths, setWarrantyMonths] = React.useState("");
  const [dispatchDays, setDispatchDays] = React.useState("1");
  const [sellerNote, setSellerNote] = React.useState("");

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const { data: listingsPage, isLoading: loadingListings } = useSellerListings(
    sellerId,
    { page, limit: 20, search, status: statusFilter },
  );
  const { data: catalogOptions } = useSellerListingCatalogOptions(
    createOpen ? sellerId : undefined,
  );
  const createListing = useCreateSellerListing(sellerId);

  const productOptions = React.useMemo(
    () =>
      (catalogOptions?.products ?? [])
        .filter((p) => !p.already_listed)
        .map((p) => ({
          value: p.id,
          label: `${p.name}${p.brand_name ? ` (${p.brand_name})` : ""} — ${p.variants.length} var`,
        })),
    [catalogOptions?.products],
  );

  const countryOptions = React.useMemo(
    () =>
      (catalogOptions?.countries ?? []).map((c) => ({
        value: c.code,
        label: `${c.name} (${c.code})`,
      })),
    [catalogOptions?.countries],
  );

  const resetCreateForm = () => {
    setProductId("");
    setSellsB2c(true);
    setSellsB2b(false);
    setVisibility("public");
    setOriginCountry(seller?.country_code ?? "");
    setWarrantyMonths("");
    setDispatchDays("1");
    setSellerNote("");
  };

  const handleOpenCreate = () => {
    resetCreateForm();
    setCreateOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) {
      toast.error("Please select an approved master product.");
      return;
    }
    if (!sellsB2c && !sellsB2b) {
      toast.error("Enable at least one sales channel (B2C or B2B).");
      return;
    }
    try {
      const created = await createListing.mutateAsync({
        product_id: productId,
        sells_b2c: sellsB2c,
        sells_b2b: sellsB2b,
        visibility,
        origin_country: originCountry || null,
        warranty_months: warrantyMonths ? Number(warrantyMonths) : null,
        dispatch_days: Math.max(0, Number(dispatchDays) || 1),
        seller_note: sellerNote.trim() || null,
      });
      toast.success("Listing created! Now add your variant SKUs and pricing.");
      setCreateOpen(false);
      router.push(`/seller/listings/${created.id}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create listing.",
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
            Complete your store onboarding before creating storefront listings.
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

  const rows: SellerListingDto[] = listingsPage?.data ?? [];
  const meta = listingsPage?.meta;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Storefront Listings"
        description="List approved master products with B2C/B2B channels, SKU pricing, minor-unit-safe currencies, and MOQ rules."
        actions={
          <Button
            size="sm"
            className="rounded-md text-xs"
            onClick={handleOpenCreate}
          >
            <Plus className="size-3.5" />
            New Listing
          </Button>
        }
      />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by product name, slug, or SKU..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="h-9 rounded-md pl-8 text-xs"
              />
            </div>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:w-44"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(
                  e.target.value as "" | "pending" | "approved" | "rejected",
                );
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 text-xs">Product</TableHead>
                  <TableHead className="px-3 text-xs">Channels</TableHead>
                  <TableHead className="px-3 text-xs">Visibility</TableHead>
                  <TableHead className="px-3 text-xs">Variants</TableHead>
                  <TableHead className="px-3 text-xs">Dispatch</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
            <TableBody>
              {loadingListings ? (
                <TableEmptyRow colSpan={7} message="Loading listings..." />
              ) : rows.length === 0 ? (
                <TableEmptyRow
                  colSpan={7}
                  message="No listings found. Create a listing from an approved master product to start selling."
                />
              ) : (
                rows.map((listing) => {
                  const thumb = resolveImageUrl(listing.product.thumbnail_url);
                  return (
                    <TableRow key={listing.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
                            {thumb ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={thumb}
                                alt={listing.product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium">
                              {listing.product.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {listing.product.category_name ?? "Uncategorized"}
                              {listing.product.brand_name
                                ? ` · ${listing.product.brand_name}`
                                : ""}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {listing.sells_b2c && (
                            <Badge variant="secondary">B2C</Badge>
                          )}
                          {listing.sells_b2b && (
                            <Badge variant="outline">B2B</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="capitalize">
                        {listing.visibility.replace("_", " ")}
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">
                          {listing.variants_count}
                        </span>
                        <span className="text-muted-foreground">
                          {" "}
                          / {listing.product.variants_count}
                        </span>
                      </TableCell>
                      <TableCell>
                        {listing.dispatch_days} day
                        {listing.dispatch_days === 1 ? "" : "s"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={listing.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/seller/listings/${listing.id}`}>
                            Manage
                            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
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
            <SheetTitle className="text-base">
              Create Storefront Listing
            </SheetTitle>
            <SheetDescription className="text-xs">
              Choose an approved master product to list in your store. You can
              add variant SKUs, prices, and MOQ rules on the next screen.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleCreate} className="space-y-4 p-4">
            <div className="space-y-2">
              <Label>Approved Master Product *</Label>
              <SearchableSelect
                options={productOptions}
                value={productId}
                onValueChange={setProductId}
                placeholder="Select an approved product..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex items-center gap-2 rounded-md border p-3 text-sm">
                <Checkbox
                  checked={sellsB2c}
                  onCheckedChange={(checked) => setSellsB2c(Boolean(checked))}
                />
                <span>Sell B2C (Retail)</span>
              </label>
              <label className="flex items-center gap-2 rounded-md border p-3 text-sm">
                <Checkbox
                  checked={sellsB2b}
                  onCheckedChange={(checked) => setSellsB2b(Boolean(checked))}
                />
                <span>Sell B2B (Wholesale)</span>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="create-visibility">Visibility</Label>
                <select
                  id="create-visibility"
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
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="create-dispatch-days">Dispatch Days</Label>
                <Input
                  id="create-dispatch-days"
                  type="number"
                  min={0}
                  max={365}
                  value={dispatchDays}
                  onChange={(e) => setDispatchDays(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-warranty">Warranty (months)</Label>
                <Input
                  id="create-warranty"
                  type="number"
                  min={0}
                  max={1200}
                  placeholder="Optional"
                  value={warrantyMonths}
                  onChange={(e) => setWarrantyMonths(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="create-seller-note">Seller Note</Label>
              <textarea
                id="create-seller-note"
                rows={2}
                className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="Optional fulfillment or sourcing note for reviewers..."
                value={sellerNote}
                onChange={(e) => setSellerNote(e.target.value)}
              />
            </div>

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
                disabled={createListing.isPending}
              >
                {createListing.isPending && (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
                Create Listing
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
