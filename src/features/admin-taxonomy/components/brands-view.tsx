"use client";

import * as React from "react";
import {
  CheckCircle2,
  Image as ImageIcon,
  Layers,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { QueueErrorBanner } from "@/components/common/admin-queue-controls";
import {
  CompactStatStrip,
  type CompactStatItem,
} from "@/components/common/compact-stat-strip";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import {
  ImageUploadField,
  resolveMediaUrl,
} from "@/components/common/image-upload-field";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TablePagination } from "@/components/common/table-pagination";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import type { AdminBrand } from "@/features/admin-taxonomy/api/admin-taxonomy.api";
import {
  useAdminBrands,
  useCreateBrand,
  useDeleteBrand,
  useDeleteBrandLogo,
  useUpdateBrand,
  useUploadBrandLogo,
} from "@/features/admin-taxonomy/hooks/use-admin-taxonomy";
import { ApiError } from "@/lib/api/errors";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  return err instanceof Error ? err.message : "Request failed.";
}

function toSlug(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function BrandsView() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(15);
  const [search, setSearch] = React.useState("");

  const brandsQuery = useAdminBrands({
    page,
    page_size: pageSize,
    search: search.trim() || undefined,
  });
  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const deleteBrand = useDeleteBrand();
  const uploadBrandLogo = useUploadBrandLogo();
  const deleteBrandLogo = useDeleteBrandLogo();

  const brands = React.useMemo(
    () => brandsQuery.data?.items ?? [],
    [brandsQuery.data],
  );
  const totalBrands = brandsQuery.data?.total ?? 0;

  const statItems: CompactStatItem[] = React.useMemo(() => {
    const activeOnPage = brands.filter((b) => b.is_active).length;
    const withLogoOnPage = brands.filter((b) => Boolean(b.logo_url)).length;
    return [
      {
        label: "Total Brands",
        value: String(totalBrands),
        unit: "brands",
        icon: Tag,
      },
      {
        label: "Loaded",
        value: String(brands.length),
        unit: "this page",
        icon: Layers,
      },
      {
        label: "Active",
        value: String(activeOnPage),
        unit: "in view",
        icon: CheckCircle2,
      },
      {
        label: "With Logo",
        value: String(withLogoOnPage),
        unit: "in view",
        icon: ImageIcon,
      },
    ];
  }, [brands, totalBrands]);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingBrand, setEditingBrand] = React.useState<AdminBrand | null>(
    null,
  );
  const [brandName, setBrandName] = React.useState("");
  const [brandSlug, setBrandSlug] = React.useState("");
  const [brandLogoFile, setBrandLogoFile] = React.useState<File | null>(null);
  const [brandActive, setBrandActive] = React.useState(true);
  const [brandError, setBrandError] = React.useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = React.useState<{
    id: string;
    label: string;
  } | null>(null);

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    setBrandError(null);
    try {
      if (editingBrand) {
        const updated = await updateBrand.mutateAsync({
          id: editingBrand.id,
          payload: {
            name: brandName.trim(),
            slug: brandSlug.trim(),
            is_active: brandActive,
          },
        });
        if (brandLogoFile) {
          await uploadBrandLogo.mutateAsync({
            id: updated.id,
            file: brandLogoFile,
          });
        }
        toast.success(`Updated brand "${brandName.trim()}".`);
      } else {
        const created = await createBrand.mutateAsync({
          name: brandName.trim(),
          slug: brandSlug.trim(),
          is_active: brandActive,
        });
        if (brandLogoFile) {
          await uploadBrandLogo.mutateAsync({
            id: created.id,
            file: brandLogoFile,
          });
        }
        toast.success(`Created brand "${brandName.trim()}".`);
      }
      setModalOpen(false);
    } catch (err) {
      setBrandError(formatError(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteBrand.mutateAsync(deleteTarget.id);
      toast.success(`Deleted brand "${deleteTarget.label}".`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(formatError(err));
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Brands"
        description="Manage approved marketplace brands and manufacturers."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-md text-xs"
              onClick={() => void brandsQuery.refetch()}
              disabled={brandsQuery.isFetching}
            >
              <RefreshCw
                className={`size-3.5 ${brandsQuery.isFetching ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-md text-xs"
              onClick={() => {
                setEditingBrand(null);
                setBrandName("");
                setBrandSlug("");
                setBrandLogoFile(null);
                setBrandActive(true);
                setBrandError(null);
                setModalOpen(true);
              }}
            >
              <Plus className="size-3.5" />
              Add Brand
            </Button>
          </div>
        }
      />

      <CompactStatStrip items={statItems} />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Unique brand names, slugs, and active status for catalog listings.
            </p>
            <div className="relative w-full min-w-[220px] sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search brands..."
                className="h-9 rounded-md pl-8 text-xs"
              />
            </div>
          </div>

          {brandsQuery.isError ? (
            <QueueErrorBanner
              error={brandsQuery.error}
              onRetry={() => void brandsQuery.refetch()}
            />
          ) : null}

          <div className="overflow-hidden rounded-md border border-border">
            {brandsQuery.isLoading ? (
              <div className="space-y-2 p-4">
                <Skeleton className="h-10 w-full rounded-md" />
                <Skeleton className="h-10 w-full rounded-md" />
                <Skeleton className="h-10 w-full rounded-md" />
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader className="bg-muted/40">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="px-3 text-xs">Brand</TableHead>
                      <TableHead className="px-3 text-xs">Slug</TableHead>
                      <TableHead className="px-3 text-xs">Status</TableHead>
                      <TableHead className="px-3 text-right text-xs">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {brands.length === 0 ? (
                      <TableEmptyRow colSpan={4} />
                    ) : (
                      brands.map((b) => {
                        const logoUrl = resolveMediaUrl(b.logo_url);
                        return (
                          <TableRow key={b.id}>
                            <TableCell className="px-3 py-2.5">
                              <div className="flex items-center gap-2.5">
                                <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-border bg-muted/40">
                                  {logoUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={logoUrl}
                                      alt={b.name}
                                      className="size-full object-cover"
                                    />
                                  ) : (
                                    <ImageIcon className="size-3.5 text-muted-foreground" />
                                  )}
                                </div>
                                <span className="font-medium">{b.name}</span>
                              </div>
                            </TableCell>
                            <TableCell className="px-3 py-2.5 font-mono text-xs text-muted-foreground">
                              {b.slug}
                            </TableCell>
                            <TableCell className="px-3 py-2.5">
                              <StatusBadge
                                status={b.is_active ? "active" : "inactive"}
                              />
                            </TableCell>
                            <TableCell className="px-3 py-2.5 text-right">
                              <div className="inline-flex items-center justify-end gap-1">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="rounded-md text-xs"
                                  title="Edit brand"
                                  aria-label="Edit brand"
                                  onClick={() => {
                                    setEditingBrand(b);
                                    setBrandName(b.name);
                                    setBrandSlug(b.slug);
                                    setBrandLogoFile(null);
                                    setBrandActive(b.is_active);
                                    setBrandError(null);
                                    setModalOpen(true);
                                  }}
                                >
                                  <Pencil className="size-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="rounded-md text-xs"
                                  title="Delete brand"
                                  aria-label="Delete brand"
                                  onClick={() =>
                                    setDeleteTarget({ id: b.id, label: b.name })
                                  }
                                >
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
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
                  total={totalBrands}
                  onPageChange={setPage}
                  onPageSizeChange={(next) => {
                    setPageSize(next);
                    setPage(1);
                  }}
                />
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <Sheet open={modalOpen} onOpenChange={setModalOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingBrand ? `Edit Brand (${editingBrand.name})` : "Add Brand"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Configure brand name, slug, and brand logo image.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveBrand} className="space-y-4 p-4">
            {brandError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {brandError}
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="brand-name">Name</Label>
                <Input
                  id="brand-name"
                  value={brandName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setBrandName(val);
                    if (!editingBrand) setBrandSlug(toSlug(val));
                  }}
                  placeholder="Apex Industrial"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="brand-slug">Slug</Label>
                <Input
                  id="brand-slug"
                  value={brandSlug}
                  onChange={(e) => setBrandSlug(e.target.value.toLowerCase())}
                  placeholder="apex-industrial"
                  required
                />
              </div>
            </div>
            <ImageUploadField
              id="brand-logo-upload"
              label="Brand Logo (Optional)"
              currentUrl={editingBrand?.logo_url ?? null}
              pendingFile={brandLogoFile}
              onFileSelect={setBrandLogoFile}
              removing={deleteBrandLogo.isPending}
              onRemoveExisting={
                editingBrand?.logo_url
                  ? async () => {
                      const updated = await deleteBrandLogo.mutateAsync(
                        editingBrand.id,
                      );
                      setEditingBrand(updated);
                      toast.success("Removed brand logo.");
                    }
                  : undefined
              }
            />
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Checkbox
                checked={brandActive}
                onCheckedChange={(v) => setBrandActive(v === true)}
              />
              Active
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={
                  createBrand.isPending ||
                  updateBrand.isPending ||
                  uploadBrandLogo.isPending
                }
              >
                {editingBrand ? "Save Changes" : "Add Brand"}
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
            ? `Delete brand "${deleteTarget.label}"?`
            : ""
        }
        confirmLabel="Delete"
        loading={deleteBrand.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
