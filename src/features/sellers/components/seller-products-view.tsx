"use client";

import * as React from "react";
import Link from "next/link";
import {
  Eye,
  ImageOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Store,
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
import { Input } from "@/components/ui/input";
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
import { useMySellerQuery } from "@/features/sellers/api/sellers.api";
import {
  getProductMediaFullUrl,
  type SellerProductDto,
  useDeleteSellerProductMutation,
  useSellerProductsQuery,
} from "@/features/sellers/api/seller-products.api";

const PAGE_SIZE = 10;

export function SellerProductsView() {
  const { data: seller, isLoading: sellerLoading } = useMySellerQuery();
  const sellerId = seller?.id;

  const [page, setPage] = React.useState(1);
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [deleting, setDeleting] = React.useState<SellerProductDto | null>(null);

  const productsQuery = useSellerProductsQuery(sellerId, {
    page,
    limit: PAGE_SIZE,
    search: search || undefined,
    status: statusFilter,
  });
  const deleteMutation = useDeleteSellerProductMutation(sellerId);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  async function handleConfirmDelete() {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      toast.success(`Deleted "${deleting.name}".`);
      setDeleting(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete product.",
      );
    }
  }

  if (sellerLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" />
        Loading store...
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
            Create your seller store before submitting master products.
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

  const items = productsQuery.data?.items ?? [];
  const meta = productsQuery.data?.meta;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Products"
        description="Manage your submitted products, galleries, variant images, customs metadata, and compliance certificates."
        actions={
          <Button asChild size="sm" className="rounded-md text-xs">
            <Link href="/seller/products/new">
              <Plus className="size-3.5" />
              Create Product
            </Link>
          </Button>
        }
      />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name, slug, barcode..."
                className="h-9 rounded-md pl-8 text-xs"
              />
            </div>
            <div className="w-full sm:w-44">
              <SearchableSelect
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v || "all");
                  setPage(1);
                }}
                options={[
                  { value: "all", label: "All Statuses" },
                  { value: "pending", label: "Pending" },
                  { value: "approved", label: "Approved" },
                  { value: "rejected", label: "Rejected" },
                ]}
                placeholder="Status"
              />
            </div>
          </div>
          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-16 px-3 text-xs">Image</TableHead>
                  <TableHead className="px-3 text-xs">Product</TableHead>
                  <TableHead className="px-3 text-xs">Category</TableHead>
                  <TableHead className="px-3 text-xs">Variants</TableHead>
                  <TableHead className="px-3 text-xs">Docs / Media</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
            <TableBody>
              {productsQuery.isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                    <Loader2 className="mr-2 inline size-4 animate-spin" />
                    Loading products...
                  </TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableEmptyRow
                  colSpan={7}
                  message="No products found. Click 'Create Product' to add your first product."
                />
              ) : (
                items.map((product) => {
                  const thumb = product.media
                    .filter((m) => m.variant_id === null)
                    .sort((a, b) => a.sort_order - b.sort_order)[0] ?? product.media[0];

                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="size-11 overflow-hidden rounded-md border bg-muted/30">
                          {thumb ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={getProductMediaFullUrl(thumb.url)}
                              alt={product.name}
                              className="size-full object-cover"
                            />
                          ) : (
                            <div className="flex size-full items-center justify-center text-muted-foreground/50">
                              <ImageOff className="size-4" />
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/seller/products/${product.id}/edit`}
                          className="font-medium hover:underline"
                        >
                          {product.name}
                        </Link>
                        <div className="text-xs text-muted-foreground">{product.slug}</div>
                      </TableCell>
                      <TableCell>
                        <div>{product.category_name}</div>
                        {product.brand_name ? (
                          <div className="text-xs text-muted-foreground">
                            {product.brand_name}
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{product.variants.length}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {product.documents_count} doc{product.documents_count === 1 ? "" : "s"} /{" "}
                        {product.media.length} media
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={product.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/seller/products/${product.id}/edit`}>
                              {product.status === "approved" ? (
                                <>
                                  <Eye className="mr-1 size-4" />
                                  View
                                </>
                              ) : (
                                <>
                                  <Pencil className="mr-1 size-4" />
                                  {product.status === "rejected" ? "Fix" : "Edit"}
                                </>
                              )}
                            </Link>
                          </Button>
                          {product.status !== "approved" ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 text-destructive"
                              onClick={() => setDeleting(product)}
                              title="Delete submission"
                            >
                              <Trash2 className="size-4" />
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

          {meta && meta.total_pages > 1 ? (
            <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
              <span>
                Page {meta.page} of {meta.total_pages} ({meta.total} total)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-md text-xs"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-md text-xs"
                  disabled={page >= meta.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete product submission?"
        description={`"${deleting?.name ?? ""}" and its uploaded images will be permanently removed.`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
