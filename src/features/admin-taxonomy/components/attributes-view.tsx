"use client";

import * as React from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PageHeader } from "@/components/common/page-header";
import { TablePagination } from "@/components/common/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <div className="space-y-6">
      <PageHeader
        title="Attributes & Options"
        description="Define product specifications, variant axes, and selectable option values."
        actions={
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingAttr(null);
              setAttrCode("");
              setAttrName("");
              setAttrType("select");
              setAttrError(null);
              setAttrModalOpen(true);
            }}
          >
            <Plus className="size-4" />
            Add Attribute
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Product Attributes</CardTitle>
            <CardDescription className="text-xs">
              Manage global attribute codes, input types, and option lists.
            </CardDescription>
          </div>
          <div className="relative max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search attributes..."
              className="h-8 pl-8 text-xs"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {attributesQuery.isLoading ? (
            <div className="p-6">
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Input Type</TableHead>
                    <TableHead>Options</TableHead>
                    <TableHead>Categories</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attributes.length === 0 ? (
                    <TableEmptyRow colSpan={6} />
                  ) : (
                    attributes.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell className="font-mono text-xs font-medium">
                          {a.code}
                        </TableCell>
                        <TableCell className="font-medium">{a.name}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-[10px]">
                            {a.input_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs tabular-nums">
                          {a.options.length} options
                        </TableCell>
                        <TableCell className="text-xs tabular-nums">
                          {a.categories_count} mapped
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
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
        </CardContent>
      </Card>

      <Dialog open={attrModalOpen} onOpenChange={setAttrModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingAttr
                ? `Edit Attribute (${editingAttr.code})`
                : "Add Attribute"}
            </DialogTitle>
            <DialogDescription>
              Define attribute code, display name, and input type.
            </DialogDescription>
          </DialogHeader>
          {attrError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {attrError}
            </div>
          ) : null}
          <form onSubmit={handleSaveAttr} className="space-y-4">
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
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                >
                  <option value="select">select</option>
                  <option value="multiselect">multiselect</option>
                  <option value="text">text</option>
                  <option value="number">number</option>
                  <option value="boolean">boolean</option>
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAttrModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={createAttr.isPending || updateAttr.isPending}
              >
                {editingAttr ? "Save Changes" : "Add Attribute"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(optionsAttr)}
        onOpenChange={(open) => {
          if (!open) setOptionsAttrId(null);
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Options — {optionsAttr?.name}</DialogTitle>
            <DialogDescription>
              Add, edit, or remove selectable values for {optionsAttr?.code}.
            </DialogDescription>
          </DialogHeader>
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
              loading={createOption.isPending || updateOption.isPending}
            >
              {editingOption ? "Save" : "Add"}
            </Button>
            {editingOption ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Value</TableHead>
                <TableHead>Order</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {optionItems.length === 0 ? (
                <TableEmptyRow colSpan={3} />
              ) : (
                optionItems.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">{o.value}</TableCell>
                    <TableCell className="font-mono text-xs tabular-nums">
                      {o.sort_order}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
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
