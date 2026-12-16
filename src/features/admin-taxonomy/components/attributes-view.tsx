"use client";

import * as React from "react";
import {
  FolderTree,
  Layers,
  ListChecks,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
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
import { PageHeader } from "@/components/common/page-header";
import { TablePagination } from "@/components/common/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import type {
  AdminAttribute,
  AdminAttributeOption,
  AttributeInputType,
} from "@/features/admin-taxonomy/api/admin-taxonomy.api";
import {
  useAdminAttributeOptions,
  useAdminAttributes,
  useCreateAttribute,
  useCreateAttributeOption,
  useDeleteAttribute,
  useDeleteAttributeOption,
  useUpdateAttribute,
  useUpdateAttributeOption,
} from "@/features/admin-taxonomy/hooks/use-admin-taxonomy";
import { ApiError } from "@/lib/api/errors";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  return err instanceof Error ? err.message : "Request failed.";
}

export function AttributesView() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(15);
  const [search, setSearch] = React.useState("");

  const attributesQuery = useAdminAttributes({
    page,
    page_size: pageSize,
    search: search.trim() || undefined,
  });
  const createAttr = useCreateAttribute();
  const updateAttr = useUpdateAttribute();
  const deleteAttr = useDeleteAttribute();

  const createOption = useCreateAttributeOption();
  const updateOption = useUpdateAttributeOption();
  const deleteOption = useDeleteAttributeOption();

  const attributes = React.useMemo(
    () => attributesQuery.data?.items ?? [],
    [attributesQuery.data],
  );
  const totalAttributes = attributesQuery.data?.total ?? 0;

  const statItems: CompactStatItem[] = React.useMemo(() => {
    const selectable = attributes.filter(
      (a) => a.input_type === "select" || a.input_type === "multiselect",
    ).length;
    const mapped = attributes.filter((a) => a.categories_count > 0).length;
    return [
      {
        label: "Total Attributes",
        value: String(totalAttributes),
        unit: "defined",
        icon: SlidersHorizontal,
      },
      {
        label: "Loaded",
        value: String(attributes.length),
        unit: "this page",
        icon: Layers,
      },
      {
        label: "Selectable",
        value: String(selectable),
        unit: "in view",
        icon: ListChecks,
      },
      {
        label: "Category Mapped",
        value: String(mapped),
        unit: "in view",
        icon: FolderTree,
      },
    ];
  }, [attributes, totalAttributes]);

  const [attrModalOpen, setAttrModalOpen] = React.useState(false);
  const [editingAttr, setEditingAttr] = React.useState<AdminAttribute | null>(
    null,
  );
  const [attrCode, setAttrCode] = React.useState("");
  const [attrName, setAttrName] = React.useState("");
  const [attrType, setAttrType] = React.useState<AttributeInputType>("select");
  const [attrError, setAttrError] = React.useState<string | null>(null);

  const [optionsAttrId, setOptionsAttrId] = React.useState<string | null>(null);
  const [optionPage, setOptionPage] = React.useState(1);
  const [optionPageSize, setOptionPageSize] = React.useState(10);
  const optionsAttr = React.useMemo(
    () => attributes.find((a) => a.id === optionsAttrId) ?? null,
    [attributes, optionsAttrId],
  );
  const optionsQuery = useAdminAttributeOptions(optionsAttrId, {
    page: optionPage,
    page_size: optionPageSize,
  });
  const optionItems = optionsQuery.data?.items ?? [];
  const totalOptions = optionsQuery.data?.total ?? 0;
  const [editingOption, setEditingOption] =
    React.useState<AdminAttributeOption | null>(null);
  const [optValue, setOptValue] = React.useState("");
  const [optSort, setOptSort] = React.useState(0);
  const [optError, setOptError] = React.useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = React.useState<
    | { kind: "attribute"; id: string; label: string }
    | { kind: "option"; attributeId: string; optionId: string; label: string }
    | null
  >(null);

  const handleSaveAttr = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttrError(null);
    try {
      if (editingAttr) {
        await updateAttr.mutateAsync({
          id: editingAttr.id,
          payload: { name: attrName.trim(), input_type: attrType },
        });
        toast.success(`Updated attribute "${attrName.trim()}".`);
      } else {
        await createAttr.mutateAsync({
          code: attrCode.trim().toLowerCase(),
          name: attrName.trim(),
          input_type: attrType,
        });
        toast.success(`Created attribute "${attrName.trim()}".`);
      }
      setAttrModalOpen(false);
    } catch (err) {
      setAttrError(formatError(err));
    }
  };

  const handleSaveOption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!optionsAttr) return;
    setOptError(null);
    try {
      if (editingOption) {
        await updateOption.mutateAsync({
          attributeId: optionsAttr.id,
          optionId: editingOption.id,
          payload: { value: optValue.trim(), sort_order: optSort },
        });
        toast.success(`Updated option "${optValue.trim()}".`);
      } else {
        await createOption.mutateAsync({
          attributeId: optionsAttr.id,
          payload: { value: optValue.trim(), sort_order: optSort },
        });
        toast.success(`Added option "${optValue.trim()}".`);
      }
      setEditingOption(null);
      setOptValue("");
      setOptSort(0);
    } catch (err) {
      setOptError(formatError(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === "attribute") {
        await deleteAttr.mutateAsync(deleteTarget.id);
        toast.success(`Deleted attribute "${deleteTarget.label}".`);
      } else {
        await deleteOption.mutateAsync({
          attributeId: deleteTarget.attributeId,
          optionId: deleteTarget.optionId,
        });
        toast.success(`Deleted option "${deleteTarget.label}".`);
      }
      setDeleteTarget(null);
    } catch (err) {
      toast.error(formatError(err));
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Attributes & Options"
        description="Define product specifications, variant axes, and selectable option values."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-md text-xs"
              onClick={() => void attributesQuery.refetch()}
              disabled={attributesQuery.isFetching}
            >
              <RefreshCw
                className={`size-3.5 ${attributesQuery.isFetching ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-md text-xs"
              onClick={() => {
                setEditingAttr(null);
                setAttrCode("");
                setAttrName("");
                setAttrType("select");
                setAttrError(null);
                setAttrModalOpen(true);
              }}
            >
              <Plus className="size-3.5" />
              Add Attribute
            </Button>
          </div>
        }
      />

      <CompactStatStrip items={statItems} />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Manage global attribute codes, input types, and option lists.
            </p>
            <div className="relative w-full min-w-[220px] sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search attributes..."
                className="h-9 rounded-md pl-8 text-xs"
              />
            </div>
          </div>

          {attributesQuery.isError ? (
            <QueueErrorBanner
              error={attributesQuery.error}
              onRetry={() => void attributesQuery.refetch()}
            />
          ) : null}

          <div className="overflow-hidden rounded-md border border-border">
            {attributesQuery.isLoading ? (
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
                      <TableHead className="px-3 text-xs">Code</TableHead>
                      <TableHead className="px-3 text-xs">Name</TableHead>
                      <TableHead className="px-3 text-xs">Input Type</TableHead>
                      <TableHead className="px-3 text-xs">Options</TableHead>
                      <TableHead className="px-3 text-xs">Categories</TableHead>
                      <TableHead className="px-3 text-right text-xs">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attributes.length === 0 ? (
                      <TableEmptyRow colSpan={6} />
                    ) : (
                      attributes.map((a) => (
                        <TableRow key={a.id}>
                          <TableCell className="px-3 py-2.5 font-mono text-xs font-medium">
                            {a.code}
                          </TableCell>
                          <TableCell className="px-3 py-2.5 font-medium">
                            {a.name}
                          </TableCell>
                          <TableCell className="px-3 py-2.5">
                            <Badge variant="secondary" className="text-[11px]">
                              {a.input_type}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-3 py-2.5 text-xs tabular-nums">
                            {a.options.length} options
                          </TableCell>
                          <TableCell className="px-3 py-2.5 text-xs tabular-nums">
                            {a.categories_count} mapped
                          </TableCell>
                          <TableCell className="px-3 py-2.5 text-right">
                            <div className="inline-flex items-center justify-end gap-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="rounded-md text-xs"
                                onClick={() => {
                                  setOptionsAttrId(a.id);
                                  setOptionPage(1);
                                  setEditingOption(null);
                                  setOptValue("");
                                  setOptSort(0);
                                  setOptError(null);
                                }}
                              >
                                Options
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="rounded-md text-xs"
                                title="Edit attribute"
                                aria-label="Edit attribute"
                                onClick={() => {
                                  setEditingAttr(a);
                                  setAttrCode(a.code);
                                  setAttrName(a.name);
                                  setAttrType(a.input_type);
                                  setAttrError(null);
                                  setAttrModalOpen(true);
                                }}
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="rounded-md text-xs"
                                title="Delete attribute"
                                aria-label="Delete attribute"
                                onClick={() =>
                                  setDeleteTarget({
                                    kind: "attribute",
                                    id: a.id,
                                    label: `${a.code} (${a.name})`,
                                  })
                                }
                              >
                                <Trash2 className="size-3.5 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
                <TablePagination
                  page={page}
                  pageSize={pageSize}
                  total={totalAttributes}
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

      <Sheet open={attrModalOpen} onOpenChange={setAttrModalOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editingAttr
                ? `Edit Attribute (${editingAttr.code})`
                : "Add Attribute"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Define attribute code, display name, and input type.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveAttr} className="space-y-4 p-4">
            {attrError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {attrError}
              </div>
            ) : null}
            {!editingAttr ? (
              <div className="space-y-1.5">
                <Label htmlFor="attr-code">Code (snake_case)</Label>
                <Input
                  id="attr-code"
                  value={attrCode}
                  onChange={(e) => setAttrCode(e.target.value.toLowerCase())}
                  placeholder="voltage"
                  required
                />
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="attr-name">Name</Label>
                <Input
                  id="attr-name"
                  value={attrName}
                  onChange={(e) => setAttrName(e.target.value)}
                  placeholder="Voltage"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="attr-type">Input Type</Label>
                <select
                  id="attr-type"
                  value={attrType}
                  onChange={(e) =>
                    setAttrType(e.target.value as AttributeInputType)
                  }
                  className={QUEUE_SELECT_CLASS}
                >
                  <option value="select">select</option>
                  <option value="multiselect">multiselect</option>
                  <option value="text">text</option>
                  <option value="number">number</option>
                  <option value="boolean">boolean</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setAttrModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={createAttr.isPending || updateAttr.isPending}
              >
                {editingAttr ? "Save Changes" : "Add Attribute"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <Sheet
        open={Boolean(optionsAttr)}
        onOpenChange={(open) => {
          if (!open) setOptionsAttrId(null);
        }}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              Options — {optionsAttr?.name}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Add, edit, or remove selectable values for {optionsAttr?.code}.
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 p-4">
            {optError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {optError}
              </div>
            ) : null}
            <form onSubmit={handleSaveOption} className="flex items-end gap-2">
              <div className="flex-1 space-y-1">
                <Label htmlFor="opt-val">Value</Label>
                <Input
                  id="opt-val"
                  value={optValue}
                  onChange={(e) => setOptValue(e.target.value)}
                  placeholder="220V"
                  required
                />
              </div>
              <div className="w-20 space-y-1">
                <Label htmlFor="opt-sort">Order</Label>
                <Input
                  id="opt-sort"
                  type="number"
                  min={0}
                  value={optSort}
                  onChange={(e) => setOptSort(Number(e.target.value))}
                />
              </div>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={createOption.isPending || updateOption.isPending}
              >
                {editingOption ? "Save" : "Add"}
              </Button>
              {editingOption ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="rounded-md text-xs"
                  onClick={() => {
                    setEditingOption(null);
                    setOptValue("");
                    setOptSort(0);
                  }}
                >
                  Cancel
                </Button>
              ) : null}
            </form>
            <div className="overflow-hidden rounded-md border border-border">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="px-3 text-xs">Value</TableHead>
                    <TableHead className="px-3 text-xs">Order</TableHead>
                    <TableHead className="px-3 text-right text-xs">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {optionItems.length === 0 ? (
                    <TableEmptyRow colSpan={3} />
                  ) : (
                    optionItems.map((o) => (
                      <TableRow key={o.id}>
                        <TableCell className="px-3 py-2.5 font-medium">
                          {o.value}
                        </TableCell>
                        <TableCell className="px-3 py-2.5 font-mono text-xs tabular-nums">
                          {o.sort_order}
                        </TableCell>
                        <TableCell className="px-3 py-2.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              className="rounded-md text-xs"
                              title="Edit option"
                              aria-label="Edit option"
                              onClick={() => {
                                setEditingOption(o);
                                setOptValue(o.value);
                                setOptSort(o.sort_order);
                              }}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              className="rounded-md text-xs"
                              title="Delete option"
                              aria-label="Delete option"
                              onClick={() =>
                                optionsAttr &&
                                setDeleteTarget({
                                  kind: "option",
                                  attributeId: optionsAttr.id,
                                  optionId: o.id,
                                  label: o.value,
                                })
                              }
                            >
                              <Trash2 className="size-3.5 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              <TablePagination
                page={optionPage}
                pageSize={optionPageSize}
                total={totalOptions}
                onPageChange={setOptionPage}
                onPageSizeChange={(next) => {
                  setOptionPageSize(next);
                  setOptionPage(1);
                }}
              />
            </div>
          </div>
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
            ? `Delete "${deleteTarget.label}"? If it is mapped to categories, deletion will be blocked.`
            : ""
        }
        confirmLabel="Delete"
        loading={deleteAttr.isPending || deleteOption.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
