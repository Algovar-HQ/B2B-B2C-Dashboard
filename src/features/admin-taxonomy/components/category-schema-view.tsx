"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ListChecks, Save, Search } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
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
import { Input } from "@/components/ui/input";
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
import type { AttributeInputType } from "@/features/admin-taxonomy/api/admin-taxonomy.api";
import {
  useAdminAttributes,
  useAdminCategories,
  useCategoryAttributes,
  usePutCategoryAttributes,
} from "@/features/admin-taxonomy/hooks/use-admin-taxonomy";
import { ApiError } from "@/lib/api/errors";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  return err instanceof Error ? err.message : "Request failed.";
}

interface SchemaDraftItem {
  attribute_id: string;
  attribute_code: string;
  attribute_name: string;
  input_type: AttributeInputType;
  enabled: boolean;
  is_required: boolean;
  is_variant_axis: boolean;
  is_filterable: boolean;
  sort_order: number;
}

export function CategorySchemaView({ categoryId }: { categoryId: string }) {
  const router = useRouter();
  const categoriesQuery = useAdminCategories();
  const attributesQuery = useAdminAttributes({ page: 1, page_size: 500 });
  const schemaQuery = useCategoryAttributes(categoryId);
  const putCategoryAttrs = usePutCategoryAttributes();

  const category = React.useMemo(
    () => (categoriesQuery.data ?? []).find((c) => c.id === categoryId) ?? null,
    [categoriesQuery.data, categoryId],
  );
  const attributes = React.useMemo(
    () => attributesQuery.data?.items ?? [],
    [attributesQuery.data],
  );

  const [search, setSearch] = React.useState("");
  const [selectedOnly, setSelectedOnly] = React.useState(false);
  const [schemaOverrides, setSchemaOverrides] = React.useState<
    Record<string, Partial<SchemaDraftItem>>
  >({});
  const [error, setError] = React.useState<string | null>(null);

  const schemaDraft = React.useMemo<SchemaDraftItem[]>(() => {
    if (!schemaQuery.data) return [];
    const mapped = new Map(schemaQuery.data.map((m) => [m.attribute_id, m]));
    return attributes.map((a, idx) => {
      const existing = mapped.get(a.id);
      const override = schemaOverrides[a.id];
      return {
        attribute_id: a.id,
        attribute_code: a.code,
        attribute_name: a.name,
        input_type: a.input_type,
        enabled: override?.enabled ?? Boolean(existing),
        is_required: override?.is_required ?? existing?.is_required ?? false,
        is_variant_axis:
          override?.is_variant_axis ?? existing?.is_variant_axis ?? false,
        is_filterable:
          override?.is_filterable ?? existing?.is_filterable ?? false,
        sort_order: override?.sort_order ?? existing?.sort_order ?? idx,
      };
    });
  }, [schemaQuery.data, attributes, schemaOverrides]);

  const filteredDraft = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return schemaDraft.filter((row) => {
      if (selectedOnly && !row.enabled) return false;
      if (!q) return true;
      return (
        row.attribute_name.toLowerCase().includes(q) ||
        row.attribute_code.toLowerCase().includes(q) ||
        row.input_type.toLowerCase().includes(q)
      );
    });
  }, [schemaDraft, search, selectedOnly]);

  const enabledCount = React.useMemo(
    () => schemaDraft.filter((d) => d.enabled).length,
    [schemaDraft],
  );

  const handleSave = async () => {
    setError(null);
    try {
      const items = schemaDraft
        .filter((d) => d.enabled)
        .map((d) => ({
          attribute_id: d.attribute_id,
          is_required: d.is_required,
          is_variant_axis: d.is_variant_axis,
          is_filterable: d.is_filterable,
          sort_order: d.sort_order,
        }));
      await putCategoryAttrs.mutateAsync({ categoryId, items });
      toast.success(
        `Saved attribute schema for "${category?.name ?? `Category #${categoryId}`}".`,
      );
      router.push("/admin/categories");
    } catch (err) {
      setError(formatError(err));
    }
  };

  const isLoading = attributesQuery.isLoading || schemaQuery.isLoading;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Attribute Schema — ${category?.name ?? `Category #${categoryId}`}`}
        description="Choose which attributes apply to products in this category, and configure required, variant axis, and filterable flags."
        actions={
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" asChild>
              <Link href="/admin/categories">
                <ArrowLeft className="size-4" />
                Back to Categories
              </Link>
            </Button>
            <Button
              type="button"
              size="sm"
              loading={putCategoryAttrs.isPending}
              onClick={handleSave}
            >
              <Save className="size-4" />
              Save Schema
            </Button>
          </div>
        }
      />

      {error ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
          {error}
        </div>
      ) : null}

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <ListChecks className="size-4 text-primary" />
              Attribute Mapping
              <Badge variant="secondary" className="text-[10px]">
                {enabledCount} selected
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Search attributes by name, code, or input type, then save to return to Categories.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Checkbox
                checked={selectedOnly}
                onCheckedChange={(v) => setSelectedOnly(v === true)}
              />
              Selected only
            </label>
            <div className="relative w-64">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search attributes..."
                className="h-8 pl-8 text-xs"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6">
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">Use</TableHead>
                    <TableHead>Attribute</TableHead>
                    <TableHead>Input Type</TableHead>
                    <TableHead>Required</TableHead>
                    <TableHead>Variant Axis</TableHead>
                    <TableHead>Filterable</TableHead>
                    <TableHead className="w-28">Sort Order</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDraft.length === 0 ? (
                    <TableEmptyRow colSpan={7} />
                  ) : (
                    filteredDraft.map((row) => (
                      <TableRow key={row.attribute_id}>
                        <TableCell>
                          <Checkbox
                            checked={row.enabled}
                            onCheckedChange={(v) =>
                              setSchemaOverrides((prev) => ({
                                ...prev,
                                [row.attribute_id]: {
                                  ...prev[row.attribute_id],
                                  enabled: v === true,
                                },
                              }))
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{row.attribute_name}</div>
                          <div className="font-mono text-xs text-muted-foreground">
                            {row.attribute_code}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-[10px]">
                            {row.input_type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Checkbox
                            disabled={!row.enabled}
                            checked={row.is_required}
                            onCheckedChange={(v) =>
                              setSchemaOverrides((prev) => ({
                                ...prev,
                                [row.attribute_id]: {
                                  ...prev[row.attribute_id],
                                  is_required: v === true,
                                },
                              }))
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Checkbox
                            disabled={!row.enabled}
                            checked={row.is_variant_axis}
                            onCheckedChange={(v) =>
                              setSchemaOverrides((prev) => ({
                                ...prev,
                                [row.attribute_id]: {
                                  ...prev[row.attribute_id],
                                  is_variant_axis: v === true,
                                },
                              }))
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Checkbox
                            disabled={!row.enabled}
                            checked={row.is_filterable}
                            onCheckedChange={(v) =>
                              setSchemaOverrides((prev) => ({
                                ...prev,
                                [row.attribute_id]: {
                                  ...prev[row.attribute_id],
                                  is_filterable: v === true,
                                },
                              }))
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={0}
                            disabled={!row.enabled}
                            value={row.sort_order}
                            onChange={(e) =>
                              setSchemaOverrides((prev) => ({
                                ...prev,
                                [row.attribute_id]: {
                                  ...prev[row.attribute_id],
                                  sort_order: Number(e.target.value),
                                },
                              }))
                            }
                            className="h-8 w-20 text-xs tabular-nums"
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
