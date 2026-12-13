"use client";

import * as React from "react";
import { Image as ImageIcon, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import {
  ImageUploadField,
  resolveMediaUrl,
} from "@/components/common/image-upload-field";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import {
  TablePagination,
  usePagination,
} from "@/components/common/table-pagination";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  const brandsQuery = useAdminBrands();
  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const deleteBrand = useDeleteBrand();
  const uploadBrandLogo = useUploadBrandLogo();
  const deleteBrandLogo = useDeleteBrandLogo();

  const brands = React.useMemo(
    () => brandsQuery.data ?? [],
    [brandsQuery.data],
  );
  const [search, setSearch] = React.useState("");
  const filteredBrands = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q),
    );
  }, [brands, search]);

  const pagination = usePagination(filteredBrands, 15);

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
    <div className="space-y-6">
      <PageHeader
        title="Brands"
        description="Manage approved marketplace brands and manufacturers."
        actions={
          <Button
            type="button"
            size="sm"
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
            <Plus className="size-4" />
            Add Brand
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Brand Directory</CardTitle>
            <CardDescription className="text-xs">
              Unique brand names, slugs, and active status for catalog listings.
            </CardDescription>
          </div>
          <div className="relative max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                pagination.setPage(1);
              }}
              placeholder="Search brands..."
              className="h-8 pl-8 text-xs"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {brandsQuery.isLoading ? (
            <div className="p-6">
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Brand</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagination.paginatedItems.length === 0 ? (
                    <TableEmptyRow colSpan={4} />
                  ) : (
                    pagination.paginatedItems.map((b) => {
                      const logoUrl = resolveMediaUrl(b.logo_url);
                      return (
                      <TableRow key={b.id}>
                        <TableCell>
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
                        <TableCell className="font-mono text-xs">
                          {b.slug}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={b.is_active ? "active" : "inactive"}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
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
                page={pagination.page}
                pageSize={pagination.pageSize}
                total={pagination.total}
                onPageChange={pagination.setPage}
                onPageSizeChange={pagination.setPageSize}
              />
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingBrand ? `Edit Brand (${editingBrand.name})` : "Add Brand"}
            </DialogTitle>
            <DialogDescription>
              Configure brand name, slug, and brand logo image.
            </DialogDescription>
          </DialogHeader>
          {brandError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {brandError}
            </div>
          ) : null}
          <form onSubmit={handleSaveBrand} className="space-y-4">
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
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={
                  createBrand.isPending ||
                  updateBrand.isPending ||
                  uploadBrandLogo.isPending
                }
              >
                {editingBrand ? "Save Changes" : "Add Brand"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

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
