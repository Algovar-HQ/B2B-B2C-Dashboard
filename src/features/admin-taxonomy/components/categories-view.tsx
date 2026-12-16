"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CornerDownRight,
  FolderTree,
  GripVertical,
  Image as ImageIcon,
  Layers,
  ListChecks,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  QUEUE_SELECT_CLASS,
  QueueErrorBanner,
} from "@/components/common/admin-queue-controls";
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
import { Badge } from "@/components/ui/badge";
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
import type { AdminCategory } from "@/features/admin-taxonomy/api/admin-taxonomy.api";
import {
  useAdminCategories,
  useCreateCategory,
  useDeleteCategory,
  useDeleteCategoryImage,
  useReorderCategories,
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

interface TreeNode {
  category: AdminCategory;
  depth: number;
  pathLabel: string;
  children: TreeNode[];
}

function buildCategoryTree(categories: AdminCategory[]): {
  roots: TreeNode[];
  flatWithPaths: TreeNode[];
  descendantsMap: Map<string, Set<string>>;
} {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const childrenByParent = new Map<string | null, AdminCategory[]>();

  for (const c of categories) {
    const parentKey = c.parent_id && byId.has(c.parent_id) ? c.parent_id : null;
    const list = childrenByParent.get(parentKey) ?? [];
    list.push(c);
    childrenByParent.set(parentKey, list);
  }

  for (const list of childrenByParent.values()) {
    list.sort(
      (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name),
    );
  }

  const flatWithPaths: TreeNode[] = [];
  const descendantsMap = new Map<string, Set<string>>();

  const buildNode = (
    cat: AdminCategory,
    depth: number,
    parentPath: string,
    visited: Set<string>,
  ): TreeNode => {
    const pathLabel = parentPath ? `${parentPath} › ${cat.name}` : cat.name;
    const node: TreeNode = { category: cat, depth, pathLabel, children: [] };
    flatWithPaths.push(node);

    const descSet = new Set<string>();
    const rawChildren = childrenByParent.get(cat.id) ?? [];
    for (const child of rawChildren) {
      if (visited.has(child.id)) continue;
      const nextVisited = new Set(visited);
      nextVisited.add(child.id);
      const childNode = buildNode(child, depth + 1, pathLabel, nextVisited);
      node.children.push(childNode);
      descSet.add(child.id);
      for (const d of descendantsMap.get(child.id) ?? []) {
        descSet.add(d);
      }
    }
    descendantsMap.set(cat.id, descSet);
    return node;
  };

  const roots = (childrenByParent.get(null) ?? []).map((root) =>
    buildNode(root, 0, "", new Set([root.id])),
  );

  return { roots, flatWithPaths, descendantsMap };
}

export function CategoriesView() {
  const categoriesQuery = useAdminCategories();

  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const uploadCategoryImage = useUploadCategoryImage();
  const deleteCategoryImage = useDeleteCategoryImage();
  const reorderCategories = useReorderCategories();

  const [draggedCat, setDraggedCat] = React.useState<AdminCategory | null>(
    null,
  );
  const [dragOverId, setDragOverId] = React.useState<string | null>(null);

  const categories = React.useMemo(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data],
  );

  const { roots, flatWithPaths, descendantsMap } = React.useMemo(
    () => buildCategoryTree(categories),
    [categories],
  );

  const [search, setSearch] = React.useState("");
  const [collapsedIds, setCollapsedIds] = React.useState<Set<string>>(
    () => new Set(),
  );

  const isSearching = search.trim().length > 0;

  // Filter roots when searching (keeping any root whose subtree has a match)
  const matchingIds = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;
    const matches = new Set<string>();
    for (const n of flatWithPaths) {
      if (
        n.category.name.toLowerCase().includes(q) ||
        n.category.slug.toLowerCase().includes(q)
      ) {
        matches.add(n.category.id);
      }
    }
    return matches;
  }, [flatWithPaths, search]);

  const filteredRoots = React.useMemo(() => {
    if (!matchingIds) return roots;
    const hasMatchInSubtree = (node: TreeNode): boolean =>
      matchingIds.has(node.category.id) ||
      node.children.some(hasMatchInSubtree);
    return roots.filter(hasMatchInSubtree);
  }, [roots, matchingIds]);

  // Flatten visible rows for the filtered tree
  const visibleRows = React.useMemo(() => {
    const rows: TreeNode[] = [];
    const hasMatchInSubtree = (node: TreeNode): boolean =>
      !matchingIds ||
      matchingIds.has(node.category.id) ||
      node.children.some(hasMatchInSubtree);

    const visit = (node: TreeNode) => {
      if (!hasMatchInSubtree(node)) return;
      rows.push(node);
      if (isSearching || !collapsedIds.has(node.category.id)) {
        for (const child of node.children) {
          visit(child);
        }
      }
    };

    for (const root of filteredRoots) {
      visit(root);
    }
    return rows;
  }, [filteredRoots, collapsedIds, isSearching, matchingIds]);

  const toggleExpand = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setCollapsedIds(new Set());
  const collapseAll = () => {
    const parentIds = flatWithPaths
      .filter((n) => n.children.length > 0)
      .map((n) => n.category.id);
    setCollapsedIds(new Set(parentIds));
  };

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

  const openCreateModal = (presetParentId = "") => {
    setEditingCat(null);
    setCatName("");
    setCatSlug("");
    setCatParentId(presetParentId);
    setCatSort(0);
    setCatActive(true);
    setCatImageFile(null);
    setCatError(null);
    setModalOpen(true);
  };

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
        if (catParentId) {
          setCollapsedIds((prev) => {
            const next = new Set(prev);
            next.delete(catParentId);
            return next;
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

  const handleDropOnRow = async (target: AdminCategory) => {
    setDragOverId(null);
    if (!draggedCat || draggedCat.id === target.id) {
      setDraggedCat(null);
      return;
    }
    const parentId = target.parent_id ?? null;
    if ((draggedCat.parent_id ?? null) !== parentId) {
      setDraggedCat(null);
      return;
    }

    const siblings =
      parentId === null
        ? roots.map((n) => n.category)
        : (flatWithPaths
            .find((n) => n.category.id === parentId)
            ?.children.map((n) => n.category) ?? []);

    const ids = siblings.map((s) => s.id);
    const fromIdx = ids.indexOf(draggedCat.id);
    const toIdx = ids.indexOf(target.id);
    if (fromIdx === -1 || toIdx === -1) {
      setDraggedCat(null);
      return;
    }

    const reordered = [...ids];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    setDraggedCat(null);

    try {
      await reorderCategories.mutateAsync({
        parent_id: parentId,
        ordered_ids: reordered,
      });
      toast.success("Category order updated.");
    } catch (err) {
      toast.error(formatError(err));
    }
  };

  const excludedParentIds = React.useMemo(() => {
    if (!editingCat) return new Set<string>();
    const set = new Set<string>([editingCat.id]);
    for (const d of descendantsMap.get(editingCat.id) ?? []) {
      set.add(d);
    }
    return set;
  }, [editingCat, descendantsMap]);

  const statItems: CompactStatItem[] = React.useMemo(
    () => [
      {
        label: "Total Categories",
        value: String(categories.length),
        unit: "nodes",
        icon: FolderTree,
      },
      {
        label: "Root Categories",
        value: String(roots.length),
        unit: "top-level",
        icon: Layers,
      },
      {
        label: "Active",
        value: String(categories.filter((c) => c.is_active).length),
        unit: "visible",
        icon: CheckCircle2,
      },
      {
        label: "With Schema",
        value: String(categories.filter((c) => c.attributes_count > 0).length),
        unit: "mapped",
        icon: ListChecks,
      },
    ],
    [categories, roots.length],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Categories & Attribute Schemas"
        description="Organize multi-level product categories in a collapsible tree and map attribute schemas."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-md text-xs"
              onClick={() => void categoriesQuery.refetch()}
              disabled={categoriesQuery.isFetching}
            >
              <RefreshCw
                className={`size-3.5 ${categoriesQuery.isFetching ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-md text-xs"
              onClick={() => openCreateModal("")}
            >
              <Plus className="size-3.5" />
              Add Root Category
            </Button>
          </div>
        }
      />

      <CompactStatStrip items={statItems} />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-md text-xs"
                onClick={expandAll}
              >
                Expand All
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-md text-xs"
                onClick={collapseAll}
              >
                Collapse All
              </Button>
            </div>
            <div className="relative w-full min-w-[220px] sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search categories..."
                className="h-9 rounded-md pl-8 text-xs"
              />
            </div>
          </div>

          {categoriesQuery.isError ? (
            <QueueErrorBanner
              error={categoriesQuery.error}
              onRetry={() => void categoriesQuery.refetch()}
            />
          ) : null}

          <div className="overflow-hidden rounded-md border border-border">
            {categoriesQuery.isLoading ? (
              <div className="space-y-2 p-4">
                <Skeleton className="h-10 w-full rounded-md" />
                <Skeleton className="h-10 w-full rounded-md" />
                <Skeleton className="h-10 w-full rounded-md" />
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="px-3 text-xs">
                      Category Hierarchy
                    </TableHead>
                    <TableHead className="px-3 text-xs">Slug</TableHead>
                    <TableHead className="px-3 text-xs">Order</TableHead>
                    <TableHead className="px-3 text-xs">Attributes</TableHead>
                    <TableHead className="px-3 text-xs">Status</TableHead>
                    <TableHead className="px-3 text-right text-xs">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleRows.length === 0 ? (
                    <TableEmptyRow colSpan={6} />
                  ) : (
                    visibleRows.map(({ category: c, depth, children }) => {
                      const imgUrl = resolveMediaUrl(c.image_url);
                      const hasChildren = children.length > 0;
                      const isExpanded =
                        isSearching || !collapsedIds.has(c.id);

                      const isValidDropTarget =
                        Boolean(draggedCat) &&
                        draggedCat?.id !== c.id &&
                        (draggedCat?.parent_id ?? null) ===
                          (c.parent_id ?? null);
                      const isDropOver =
                        isValidDropTarget && dragOverId === c.id;

                      return (
                        <React.Fragment key={c.id}>
                          {isDropOver ? (
                            <TableRow
                              onDragOver={(e) => {
                                e.preventDefault();
                                e.dataTransfer.dropEffect = "move";
                              }}
                              onDrop={(e) => {
                                e.preventDefault();
                                void handleDropOnRow(c);
                              }}
                              className="bg-primary/5 hover:bg-primary/5"
                            >
                              <TableCell colSpan={6} className="py-1.5">
                                <div
                                  className="flex items-center gap-2"
                                  style={{ paddingLeft: `${depth * 24}px` }}
                                >
                                  <div className="flex h-7 w-full items-center rounded-sm border border-dashed border-primary bg-primary/10 px-3 text-xs font-medium text-primary">
                                    Drop &ldquo;{draggedCat?.name}&rdquo; here
                                  </div>
                                </div>
                              </TableCell>
                            </TableRow>
                          ) : null}
                          <TableRow
                            draggable={!isSearching}
                            onDragStart={(e) => {
                              if (isSearching) return;
                              setDraggedCat(c);
                              e.dataTransfer.effectAllowed = "move";
                              e.dataTransfer.setData("text/plain", c.id);
                            }}
                            onDragOver={(e) => {
                              if (!isValidDropTarget) return;
                              e.preventDefault();
                              e.dataTransfer.dropEffect = "move";
                              if (dragOverId !== c.id) setDragOverId(c.id);
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              void handleDropOnRow(c);
                            }}
                            onDragEnd={() => {
                              setDraggedCat(null);
                              setDragOverId(null);
                            }}
                            className={
                              draggedCat?.id === c.id ? "opacity-40" : undefined
                            }
                          >
                          <TableCell>
                            <div
                              className="flex items-center gap-2"
                              style={{ paddingLeft: `${depth * 24}px` }}
                            >
                              {!isSearching ? (
                                <span
                                  title="Drag to reorder siblings"
                                  className="flex size-5 shrink-0 cursor-grab items-center justify-center text-muted-foreground/70 hover:text-foreground active:cursor-grabbing"
                                >
                                  <GripVertical className="size-3.5" />
                                </span>
                              ) : null}
                              {hasChildren ? (
                                <button
                                  type="button"
                                  aria-label={
                                    isExpanded ? "Collapse" : "Expand"
                                  }
                                  onClick={() => toggleExpand(c.id)}
                                  className="flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="size-3.5" />
                                  ) : (
                                    <ChevronRight className="size-3.5" />
                                  )}
                                </button>
                              ) : depth > 0 ? (
                                <CornerDownRight className="size-3.5 shrink-0 text-muted-foreground/70" />
                              ) : (
                                <span className="inline-block w-5 shrink-0" />
                              )}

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

                              <div className="flex items-center gap-2">
                                <span
                                  className={
                                    depth === 0
                                      ? "font-semibold"
                                      : "font-medium"
                                  }
                                >
                                  {c.name}
                                </span>
                                {hasChildren ? (
                                  <Badge
                                    variant="outline"
                                    className="text-[10px] tabular-nums"
                                  >
                                    {children.length} sub
                                  </Badge>
                                ) : null}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {c.slug}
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
                                variant="ghost"
                                title="Add subcategory"
                                onClick={() => openCreateModal(c.id)}
                              >
                                <Plus className="size-3.5" />
                                Sub
                              </Button>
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
                        </React.Fragment>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>

      <Sheet open={modalOpen} onOpenChange={setModalOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingCat
                ? `Edit Category (${editingCat.name})`
                : catParentId
                  ? "Add Subcategory"
                  : "Add Root Category"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Configure category hierarchy, URL slug, image, and display order.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveCategory} className="space-y-4 p-4">
            {catError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {catError}
              </div>
            ) : null}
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
                  className={QUEUE_SELECT_CLASS}
                >
                  <option value="">None (Root Category)</option>
                  {flatWithPaths
                    .filter((n) => !excludedParentIds.has(n.category.id))
                    .map((n) => (
                      <option key={n.category.id} value={n.category.id}>
                        {n.pathLabel}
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
                  createCategory.isPending ||
                  updateCategory.isPending ||
                  uploadCategoryImage.isPending
                }
              >
                {editingCat ? "Save Changes" : "Add Category"}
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
