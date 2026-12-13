"use client";

import * as React from "react";
import Link from "next/link";
import { Image as ImageIcon, ListChecks, Pencil, Plus, Search, Trash2 } from "lucide-react";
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
import type { AdminCategory } from "@/features/admin-taxonomy/api/admin-taxonomy.api";
import {
  useAdminCategories,
  useCreateCategory,
  useDeleteCategory,
  useDeleteCategoryImage,
  useUpdateCategory,
  useUploadCategoryImage,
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

export function CategoriesView() {
  const categoriesQuery = useAdminCategories();

  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const uploadCategoryImage = useUploadCategoryImage();
  const deleteCategoryImage = useDeleteCategoryImage();

  const categories = React.useMemo(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data],
  );

  const [search, setSearch] = React.useState("");
  const filteredCategories = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        (c.parent_name ?? "").toLowerCase().includes(q),
    );
  }, [categories, search]);

  const pagination = usePagination(filteredCategories, 15);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingCat, setEditingCat] = React.useState<AdminCategory | null>(
    null,
  );
  const [catName, setCatName] = React.useState("");
  const [catSlug, setCatSlug] = React.useState("");
  const [catParentId, setCatParentId] = React.useState("");
  const [catSort, setCatSort] = React.useState(0);
  const [catActive, setCatActive] = React.useState(true);
  const [catImageFile, setCatImageFile] = React.useState<File | null>(null);
  const [catError, setCatError] = React.useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = React.useState<{
    id: string;
    label: string;
  } | null>(null);

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatError(null);
    try {
      if (editingCat) {
        const updated = await updateCategory.mutateAsync({
          id: editingCat.id,
          payload: {
            name: catName.trim(),
            slug: catSlug.trim(),
            parent_id: catParentId || null,
            sort_order: catSort,
            is_active: catActive,
          },
        });
        if (catImageFile) {
          await uploadCategoryImage.mutateAsync({
            id: updated.id,
            file: catImageFile,
          });
        }
        toast.success(`Updated category "${catName.trim()}".`);
      } else {
        const created = await createCategory.mutateAsync({
          name: catName.trim(),
          slug: catSlug.trim(),
          parent_id: catParentId || null,
          sort_order: catSort,
          is_active: catActive,
        });
        if (catImageFile) {
          await uploadCategoryImage.mutateAsync({
            id: created.id,
            file: catImageFile,
          });
        }
        toast.success(`Created category "${catName.trim()}".`);
      }
      setModalOpen(false);
    } catch (err) {
      setCatError(formatError(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategory.mutateAsync(deleteTarget.id);
      toast.success(`Deleted category "${deleteTarget.label}".`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(formatError(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories & Attribute Schemas"
        description="Manage hierarchical product categories, display order, and mapped attribute schemas."
        actions={
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingCat(null);
              setCatName("");
              setCatSlug("");
              setCatParentId("");
              setCatSort(0);
              setCatActive(true);
              setCatImageFile(null);
              setCatError(null);
              setModalOpen(true);
            }}
          >
            <Plus className="size-4" />
            Add Category
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Category Tree</CardTitle>
            <CardDescription className="text-xs">
              Configure parent/child categories and assign required or variant attributes.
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
              placeholder="Search categories..."
              className="h-8 pl-8 text-xs"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {categoriesQuery.isLoading ? (
            <div className="p-6">
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Parent</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Attributes</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagination.paginatedItems.length === 0 ? (
                    <TableEmptyRow colSpan={7} />
                  ) : (
                    pagination.paginatedItems.map((c) => {
                      const imgUrl = resolveMediaUrl(c.image_url);
                      return (
                      <TableRow key={c.id}>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-border bg-muted/40">
                              {imgUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={imgUrl}
                                  alt={c.name}
                                  className="size-full object-cover"
                                />
                              ) : (
                                <ImageIcon className="size-3.5 text-muted-foreground" />
                              )}
                            </div>
                            <span className="font-medium">{c.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {c.slug}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {c.parent_name ?? "Root"}
                        </TableCell>
                        <TableCell className="font-mono text-xs tabular-nums">
                          {c.sort_order}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-[10px]">
                            {c.attributes_count} mapped
                          </Badge>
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
                              asChild
                            >
                              <Link href={`/admin/categories/${c.id}/schema`}>
                                <ListChecks className="size-3.5" />
                                Schema
                              </Link>
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              title="Edit category"
                              aria-label="Edit category"
                              onClick={() => {
                                setEditingCat(c);
                                setCatName(c.name);
                                setCatSlug(c.slug);
                                setCatParentId(c.parent_id ?? "");
                                setCatSort(c.sort_order);
                                setCatActive(c.is_active);
                                setCatImageFile(null);
                                setCatError(null);
                                setModalOpen(true);
                              }}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              title="Delete category"
                              aria-label="Delete category"
                              onClick={() =>
                                setDeleteTarget({ id: c.id, label: c.name })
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
              {editingCat ? `Edit Category (${editingCat.name})` : "Add Category"}
            </DialogTitle>
            <DialogDescription>
              Configure category hierarchy, URL slug, and display order.
            </DialogDescription>
          </DialogHeader>
          {catError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {catError}
            </div>
          ) : null}
          <form onSubmit={handleSaveCategory} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cat-name">Name</Label>
                <Input
                  id="cat-name"
                  value={catName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCatName(val);
                    if (!editingCat) setCatSlug(toSlug(val));
                  }}
                  placeholder="Industrial Electronics"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-slug">Slug</Label>
                <Input
                  id="cat-slug"
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value.toLowerCase())}
                  placeholder="industrial-electronics"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cat-parent">Parent Category</Label>
                <select
                  id="cat-parent"
                  value={catParentId}
                  onChange={(e) => setCatParentId(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                >
                  <option value="">None (Root Category)</option>
                  {categories
                    .filter((c) => c.id !== editingCat?.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-sort">Sort Order</Label>
                <Input
                  id="cat-sort"
                  type="number"
                  min={0}
                  value={catSort}
                  onChange={(e) => setCatSort(Number(e.target.value))}
                />
              </div>
            </div>
            <ImageUploadField
              id="cat-image-upload"
              label="Category Image (Optional)"
              currentUrl={editingCat?.image_url ?? null}
              pendingFile={catImageFile}
              onFileSelect={setCatImageFile}
              removing={deleteCategoryImage.isPending}
              onRemoveExisting={
                editingCat?.image_url
                  ? async () => {
                      const updated = await deleteCategoryImage.mutateAsync(
                        editingCat.id,
                      );
                      setEditingCat(updated);
                      toast.success("Removed category image.");
                    }
                  : undefined
              }
            />
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Checkbox
                checked={catActive}
                onCheckedChange={(v) => setCatActive(v === true)}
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
                  createCategory.isPending ||
                  updateCategory.isPending ||
                  uploadCategoryImage.isPending
                }
              >
                {editingCat ? "Save Changes" : "Add Category"}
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
            ? `Delete category "${deleteTarget.label}"? If it has child categories, deletion will be blocked.`
            : ""
        }
        confirmLabel="Delete"
        loading={deleteCategory.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
