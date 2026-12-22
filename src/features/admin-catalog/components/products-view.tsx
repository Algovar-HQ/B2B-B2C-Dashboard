"use client";

import * as React from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  Package,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  QUEUE_TEXTAREA_CLASS,
  QueueErrorBanner,
} from "@/components/common/admin-queue-controls";
import {
  CompactStatStrip,
  type CompactStatItem,
} from "@/components/common/compact-stat-strip";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TablePagination } from "@/components/common/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  AdminProductDetail,
  AdminProductSummary,
  ProductStatus,
} from "@/features/admin-catalog/api/admin-catalog.api";
import {
  useAdminProductDetail,
  useAdminProducts,
  useCreateAdminProductVariant,
  useDeleteAdminProductVariant,
  useReviewProduct,
} from "@/features/admin-catalog/hooks/use-admin-catalog";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { ApiError } from "@/lib/api/errors";
import { hasAllPermissions } from "@/lib/auth/permissions";
import { env } from "@/lib/env";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  return err instanceof Error ? err.message : "Request failed.";
}

function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const origin = env.NEXT_PUBLIC_API_URL.replace(/\/api\/v\d+\/?$/, "");
  return `${origin}${url.startsWith("/") ? "" : "/"}${url}`;
}

interface ReviewTarget {
  product: AdminProductSummary;
  decision: "approved" | "rejected";
}

function ProductDetailSheet({
  productId,
  canModerateWrite,
  canCatalogWrite,
  onClose,
  onRequestReview,
}: {
  productId: string | null;
  canModerateWrite: boolean;
  canCatalogWrite: boolean;
  onClose: () => void;
  onRequestReview: (
    product: AdminProductDetail,
    decision: "approved" | "rejected",
  ) => void;
}) {
  const detailQuery = useAdminProductDetail(productId ?? undefined);
  const createVariant = useCreateAdminProductVariant();
  const deleteVariant = useDeleteAdminProductVariant();

  const [variantName, setVariantName] = React.useState("");
  const [variantBarcode, setVariantBarcode] = React.useState("");
  const [variantWeight, setVariantWeight] = React.useState("");
  const [variantError, setVariantError] = React.useState<string | null>(null);

  const product = detailQuery.data;

  const handleAddVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !variantName.trim()) {
      setVariantError("Variant name is required.");
      return;
    }
    setVariantError(null);
    const parsedWeight = variantWeight.trim()
      ? Number(variantWeight.trim())
      : null;
    if (
      parsedWeight !== null &&
      (!Number.isInteger(parsedWeight) || parsedWeight < 0)
    ) {
      setVariantError("Weight must be a non-negative integer in grams.");
      return;
    }
    try {
      await createVariant.mutateAsync({
        productId: product.id,
        payload: {
          name: variantName.trim(),
          barcode: variantBarcode.trim() || null,
          weight_grams: parsedWeight,
          sort_order: product.variants.length,
          is_active: true,
        },
      });
      toast.success(`Added variant "${variantName.trim()}".`);
      setVariantName("");
      setVariantBarcode("");
      setVariantWeight("");
    } catch (err) {
      setVariantError(formatError(err));
    }
  };

  const handleDeleteVariant = async (variantId: string, name: string) => {
    if (!product) return;
    try {
      await deleteVariant.mutateAsync({ productId: product.id, variantId });
      toast.success(`Removed variant "${name}".`);
    } catch (err) {
      toast.error(formatError(err));
    }
  };

  return (
    <Sheet open={Boolean(productId)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="text-base">
            {product ? product.name : "Product Details"}
          </SheetTitle>
          <SheetDescription className="text-xs">
            {product
              ? `${product.category_name}${product.brand_name ? ` · ${product.brand_name}` : ""} · ${product.submitted_by_seller_name ?? "Platform Catalog"}`
              : "Loading product submission details..."}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 p-4">
          {detailQuery.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full rounded-md" />
              <Skeleton className="h-32 w-full rounded-md" />
            </div>
          ) : detailQuery.isError ? (
            <QueueErrorBanner
              error={detailQuery.error}
              onRetry={() => void detailQuery.refetch()}
            />
          ) : product ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-muted/30 p-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={product.status} />
                    <span className="font-mono text-xs text-muted-foreground">
                      {product.slug}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Tax Category: {product.tax_category_name} · Listings:{" "}
                    {product.listings_count}
                  </p>
                </div>

                {canModerateWrite ? (
                  <div className="flex items-center gap-2">
                    {product.status !== "approved" ? (
                      <Button
                        type="button"
                        size="sm"
                        className="rounded-md text-xs"
                        onClick={() => onRequestReview(product, "approved")}
                      >
                        <CheckCircle2 className="size-3.5" />
                        Approve
                      </Button>
                    ) : null}
                    {product.status !== "rejected" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        className="rounded-md text-xs"
                        onClick={() => onRequestReview(product, "rejected")}
                      >
                        <XCircle className="size-3.5" />
                        Reject
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {product.review_note ? (
                <div className="rounded-md border border-border bg-muted/40 p-3 text-xs">
                  <p className="font-medium text-foreground">Review Note</p>
                  <p className="mt-1 text-muted-foreground">
                    {product.review_note}
                  </p>
                </div>
              ) : null}

              {product.description ? (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-foreground">
                    Description
                  </p>
                  <div className="max-h-40 overflow-y-auto rounded-md border border-border p-3 text-xs text-muted-foreground whitespace-pre-wrap">
                    {product.description}
                  </div>
                </div>
              ) : null}

              {product.media.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-foreground">
                    Media ({product.media.length})
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {product.media.map((m) => {
                      const src = resolveMediaUrl(m.url);
                      return (
                        <div
                          key={m.id}
                          className="flex aspect-square items-center justify-center overflow-hidden rounded-md border border-border bg-muted"
                        >
                          {src ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={src}
                              alt={m.alt_text ?? product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package className="size-4 text-muted-foreground" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {product.attribute_values.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-foreground">
                    Attributes ({product.attribute_values.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {product.attribute_values.map((av) => (
                      <Badge
                        key={av.id}
                        variant="outline"
                        className="rounded-sm text-[11px] font-normal"
                      >
                        <span className="font-medium">{av.attribute_name}:</span>{" "}
                        {av.option_value ?? av.value_text ?? "—"}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="space-y-2">
                <p className="text-xs font-medium text-foreground">
                  Master Variants ({product.variants.length})
                </p>
                <div className="overflow-hidden rounded-md border border-border">
                  <Table>
                    <TableHeader className="bg-muted/40">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="px-3 text-xs">Name</TableHead>
                        <TableHead className="px-3 text-xs">Barcode</TableHead>
                        <TableHead className="px-3 text-xs">Weight</TableHead>
                        <TableHead className="px-3 text-xs">Status</TableHead>
                        {canCatalogWrite ? (
                          <TableHead className="px-3 text-right text-xs">
                            Action
                          </TableHead>
                        ) : null}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {product.variants.length === 0 ? (
                        <TableEmptyRow
                          colSpan={canCatalogWrite ? 5 : 4}
                          message="No master variants configured. Add a variant so sellers can attach SKUs and B2B/B2C prices."
                        />
                      ) : (
                        product.variants.map((v) => (
                          <TableRow key={v.id}>
                            <TableCell className="px-3 py-2 text-xs font-medium">
                              {v.name}
                            </TableCell>
                            <TableCell className="px-3 py-2 font-mono text-[11px] text-muted-foreground">
                              {v.barcode ?? "—"}
                            </TableCell>
                            <TableCell className="px-3 py-2 text-xs text-muted-foreground">
                              {v.weight_grams !== null
                                ? `${v.weight_grams}g`
                                : "—"}
                            </TableCell>
                            <TableCell className="px-3 py-2">
                              <Badge
                                variant={v.is_active ? "default" : "secondary"}
                                className="rounded-sm text-[10px]"
                              >
                                {v.is_active ? "Active" : "Inactive"}
                              </Badge>
                            </TableCell>
                            {canCatalogWrite ? (
                              <TableCell className="px-3 py-2 text-right">
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  title="Delete variant"
                                  disabled={deleteVariant.isPending}
                                  onClick={() =>
                                    void handleDeleteVariant(v.id, v.name)
                                  }
                                >
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
                              </TableCell>
                            ) : null}
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                {canCatalogWrite ? (
                  <form
                    onSubmit={handleAddVariant}
                    className="space-y-2 rounded-md border border-border bg-muted/20 p-3"
                  >
                    <p className="text-xs font-medium">Add Master Variant</p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <Input
                        placeholder="Name (e.g. Standard) *"
                        value={variantName}
                        onChange={(e) => setVariantName(e.target.value)}
                        className="h-8 rounded-md text-xs"
                      />
                      <Input
                        placeholder="Barcode (optional)"
                        value={variantBarcode}
                        onChange={(e) => setVariantBarcode(e.target.value)}
                        className="h-8 rounded-md text-xs"
                      />
                      <Input
                        placeholder="Weight g (optional)"
                        value={variantWeight}
                        onChange={(e) => setVariantWeight(e.target.value)}
                        className="h-8 rounded-md text-xs"
                      />
                    </div>
                    {variantError ? (
                      <p className="text-xs text-destructive">{variantError}</p>
                    ) : null}
                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        size="sm"
                        variant="outline"
                        className="rounded-md text-xs"
                        loading={createVariant.isPending}
                      >
                        <Plus className="size-3.5" />
                        Add Variant
                      </Button>
                    </div>
                  </form>
                ) : null}
              </div>
            </>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function ProductsView() {
  const { data: currentUser } = useCurrentUser();
  const canModerateWrite = hasAllPermissions(currentUser?.permissions, [
    "moderation:write",
  ]);
  const canCatalogWrite = hasAllPermissions(currentUser?.permissions, [
    "catalog:write",
  ]);

  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(15);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<ProductStatus | "">(
    "",
  );

  const query = useAdminProducts({
    page,
    page_size: pageSize,
    search: search.trim() || undefined,
    status: statusFilter || undefined,
  });
  const totalCountQuery = useAdminProducts({ page: 1, page_size: 1 });
  const pendingCountQuery = useAdminProducts({
    status: "pending",
    page: 1,
    page_size: 1,
  });
  const approvedCountQuery = useAdminProducts({
    status: "approved",
    page: 1,
    page_size: 1,
  });
  const rejectedCountQuery = useAdminProducts({
    status: "rejected",
    page: 1,
    page_size: 1,
  });
  const reviewProduct = useReviewProduct();

  const statItems: CompactStatItem[] = [
    {
      label: "Total Products",
      value: String(totalCountQuery.data?.total ?? "—"),
      unit: "Master catalog",
      icon: Package,
    },
    {
      label: "Pending Review",
      value: String(pendingCountQuery.data?.total ?? "—"),
      unit: "Awaiting decision",
      icon: Clock,
    },
    {
      label: "Approved",
      value: String(approvedCountQuery.data?.total ?? "—"),
      unit: "Available to list",
      icon: CheckCircle2,
    },
    {
      label: "Rejected",
      value: String(rejectedCountQuery.data?.total ?? "—"),
      unit: "Needs revision",
      icon: XCircle,
    },
  ];

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;

  const [detailProductId, setDetailProductId] = React.useState<string | null>(
    null,
  );
  const [reviewTarget, setReviewTarget] = React.useState<ReviewTarget | null>(
    null,
  );
  const [reviewNote, setReviewNote] = React.useState("");
  const [reviewError, setReviewError] = React.useState<string | null>(null);

  const openReview = (
    product: AdminProductSummary,
    decision: "approved" | "rejected",
  ) => {
    setReviewTarget({ product, decision });
    setReviewNote("");
    setReviewError(null);
  };

  const refetchAll = () => {
    void query.refetch();
    void totalCountQuery.refetch();
    void pendingCountQuery.refetch();
    void approvedCountQuery.refetch();
    void rejectedCountQuery.refetch();
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setReviewError(null);
    try {
      await reviewProduct.mutateAsync({
        id: reviewTarget.product.id,
        payload: {
          decision: reviewTarget.decision,
          review_note: reviewNote.trim() || null,
        },
      });
      toast.success(
        `Product "${reviewTarget.product.name}" marked ${reviewTarget.decision}.`,
      );
      setReviewTarget(null);
      refetchAll();
    } catch (err) {
      setReviewError(formatError(err));
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Products Moderation"
        description="Review, approve, or reject seller-submitted master products and manage master variants."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={query.isFetching}
            onClick={refetchAll}
            className="rounded-md text-xs"
          >
            <RefreshCw
              className={
                query.isFetching ? "size-3.5 animate-spin" : "size-3.5"
              }
            />
            Refresh
          </Button>
        }
      />

      <CompactStatStrip items={statItems} />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Tabs
              value={statusFilter || "all"}
              onValueChange={(next) => {
                setStatusFilter(
                  next === "all" ? "" : (next as ProductStatus),
                );
                setPage(1);
              }}
            >
              <TabsList className="rounded-md">
                <TabsTrigger value="all" className="rounded-sm text-xs">
                  All
                </TabsTrigger>
                <TabsTrigger value="pending" className="rounded-sm text-xs">
                  Pending
                </TabsTrigger>
                <TabsTrigger value="approved" className="rounded-sm text-xs">
                  Approved
                </TabsTrigger>
                <TabsTrigger value="rejected" className="rounded-sm text-xs">
                  Rejected
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative min-w-56 flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search products..."
                className="h-9 rounded-md pl-8 text-xs"
              />
            </div>
          </div>

          {query.isError ? (
            <QueueErrorBanner
              error={query.error}
              onRetry={() => void query.refetch()}
            />
          ) : null}

          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 text-xs">Product</TableHead>
                  <TableHead className="px-3 text-xs">Category / Brand</TableHead>
                  <TableHead className="px-3 text-xs">Submitted By</TableHead>
                  <TableHead className="px-3 text-xs">Variants</TableHead>
                  <TableHead className="px-3 text-xs">Listings</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.isLoading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <TableRow key={idx}>
                      <TableCell colSpan={7} className="px-3 py-3">
                        <Skeleton className="h-6 w-full rounded-sm" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : items.length === 0 ? (
                  <TableEmptyRow colSpan={7} />
                ) : (
                  items.map((p) => {
                    const thumbUrl = resolveMediaUrl(p.primary_image_url);
                    return (
                      <TableRow key={p.id}>
                        <TableCell className="px-3 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
                              {thumbUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={thumbUrl}
                                  alt={p.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Package className="size-4 text-muted-foreground" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="truncate text-xs font-medium text-foreground">
                                {p.name}
                              </div>
                              <div className="truncate font-mono text-[11px] text-muted-foreground">
                                {p.slug}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2.5 text-xs">
                          <div className="font-medium">{p.category_name}</div>
                          <div className="text-[11px] text-muted-foreground">
                            {p.brand_name ?? "No brand"}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2.5 text-xs font-medium">
                          {p.submitted_by_seller_name ?? "Platform Catalog"}
                        </TableCell>
                        <TableCell className="px-3 py-2.5 text-xs tabular-nums">
                          <Badge
                            variant="outline"
                            className="rounded-sm text-[11px]"
                          >
                            {p.variants_count}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-3 py-2.5 text-xs tabular-nums">
                          {p.listings_count}
                        </TableCell>
                        <TableCell className="px-3 py-2.5">
                          <StatusBadge status={p.status} />
                        </TableCell>
                        <TableCell className="px-3 py-2.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              title="View product details & variants"
                              onClick={() => setDetailProductId(p.id)}
                            >
                              <Eye className="size-3.5 text-muted-foreground" />
                            </Button>
                            {canModerateWrite && p.status !== "approved" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                title="Approve product"
                                onClick={() => openReview(p, "approved")}
                              >
                                <CheckCircle2 className="size-3.5 text-success" />
                              </Button>
                            ) : null}
                            {canModerateWrite && p.status !== "rejected" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                title="Reject product"
                                onClick={() => openReview(p, "rejected")}
                              >
                                <XCircle className="size-3.5 text-destructive" />
                              </Button>
                            ) : null}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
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
          </div>
        </CardContent>
      </Card>

      <ProductDetailSheet
        key={detailProductId ?? "none"}
        productId={detailProductId}
        canModerateWrite={canModerateWrite}
        canCatalogWrite={canCatalogWrite}
        onClose={() => setDetailProductId(null)}
        onRequestReview={(product, decision) => {
          openReview(product, decision);
        }}
      />

      <Sheet
        open={Boolean(reviewTarget)}
        onOpenChange={(open) => !open && setReviewTarget(null)}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base capitalize">
              {reviewTarget?.decision} Product — {reviewTarget?.product.name}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Submitted by:{" "}
              {reviewTarget?.product.submitted_by_seller_name ??
                "Platform Catalog"}
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleReviewSubmit} className="space-y-4 p-4">
            <div className="space-y-1.5">
              <Label htmlFor="product-review-note">Review Note</Label>
              <textarea
                id="product-review-note"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                required={reviewTarget?.decision === "rejected"}
                rows={4}
                placeholder={
                  reviewTarget?.decision === "approved"
                    ? "Optional approval note..."
                    : "Required reason for rejection..."
                }
                className={QUEUE_TEXTAREA_CLASS}
              />
            </div>
            {reviewError ? (
              <p className="text-xs text-destructive">{reviewError}</p>
            ) : null}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setReviewTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                variant={
                  reviewTarget?.decision === "approved"
                    ? "default"
                    : "destructive"
                }
                loading={reviewProduct.isPending}
              >
                {`Confirm ${reviewTarget?.decision ?? ""}`}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
