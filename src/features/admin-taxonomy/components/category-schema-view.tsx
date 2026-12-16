"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  GitBranch,
  ListChecks,
  RefreshCw,
  Save,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { QueueErrorBanner } from "@/components/common/admin-queue-controls";
import {
  CompactStatStrip,
  type CompactStatItem,
} from "@/components/common/compact-stat-strip";
import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  const isFetching = attributesQuery.isFetching || schemaQuery.isFetching;

  const statItems: CompactStatItem[] = React.useMemo(() => {
    const enabled = schemaDraft.filter((d) => d.enabled);
    return [
      {
        label: "Total Attributes",
        value: String(schemaDraft.length),
        unit: "available",
        icon: ListChecks,
      },
      {
        label: "In Schema",
        value: String(enabled.length),
        unit: "enabled",
        icon: CheckCircle2,
      },
      {
        label: "Required",
        value: String(enabled.filter((d) => d.is_required).length),
        unit: "fields",
        icon: SlidersHorizontal,
      },
      {
        label: "Variant Axes",
        value: String(enabled.filter((d) => d.is_variant_axis).length),
        unit: "axes",
        icon: GitBranch,
      },
    ];
  }, [schemaDraft]);

  return (
    <div className="space-y-4">
      <PageHeader
        title={`Attribute Schema — ${category?.name ?? `Category #${categoryId}`}`}
        description="Choose which attributes apply to products in this category, and configure required, variant axis, and filterable flags."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-md text-xs"
              onClick={() => {
                void attributesQuery.refetch();
                void schemaQuery.refetch();
              }}
              disabled={isFetching}
            >
              <RefreshCw
                className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-md text-xs"
              asChild
            >
              <Link href="/admin/categories">
                <ArrowLeft className="size-3.5" />
                Back to Categories
              </Link>
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-md text-xs"
              loading={putCategoryAttrs.isPending}
              onClick={handleSave}
            >
              <Save className="size-3.5" />
              Save Schema
            </Button>
          </div>
        }
      />

      <CompactStatStrip items={statItems} />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-foreground">
                Attribute Mapping
              </span>
              <Badge variant="secondary" className="text-[11px]">
                {enabledCount} selected
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <Checkbox
                  checked={selectedOnly}
                  onCheckedChange={(v) => setSelectedOnly(v === true)}
                />
                Selected only
              </label>
              <div className="relative w-full min-w-[220px] sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search attributes..."
                  className="h-9 rounded-md pl-8 text-xs"
                />
              </div>
            </div>
          </div>

          {error ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
              {error}
            </div>
          ) : null}

          {attributesQuery.isError || schemaQuery.isError ? (
            <QueueErrorBanner
              error={attributesQuery.error ?? schemaQuery.error}
              onRetry={() => {
                void attributesQuery.refetch();
                void schemaQuery.refetch();
              }}
            />
          ) : null}

          <div className="overflow-hidden rounded-md border border-border">
            {isLoading ? (
              <div className="space-y-2 p-4">
                <Skeleton className="h-10 w-full rounded-md" />
                <Skeleton className="h-10 w-full rounded-md" />
                <Skeleton className="h-10 w-full rounded-md" />
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-16 px-3 text-xs">Use</TableHead>
                    <TableHead className="px-3 text-xs">Attribute</TableHead>
                    <TableHead className="px-3 text-xs">Input Type</TableHead>
                    <TableHead className="px-3 text-xs">Required</TableHead>
                    <TableHead className="px-3 text-xs">Variant Axis</TableHead>
                    <TableHead className="px-3 text-xs">Filterable</TableHead>
                    <TableHead className="w-28 px-3 text-xs">
                      Sort Order
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDraft.length === 0 ? (
                    <TableEmptyRow colSpan={7} />
                  ) : (
                    filteredDraft.map((row) => (
                      <TableRow key={row.attribute_id}>
                        <TableCell className="px-3 py-2.5">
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
                        <TableCell className="px-3 py-2.5">
                          <div className="text-sm font-medium">
                            {row.attribute_name}
                          </div>
                          <div className="font-mono text-xs text-muted-foreground">
                            {row.attribute_code}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-2.5">
                          <Badge variant="secondary" className="text-[11px]">
                            {row.input_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-3 py-2.5">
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
                        <TableCell className="px-3 py-2.5">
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
                        <TableCell className="px-3 py-2.5">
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
                        <TableCell className="px-3 py-2.5">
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
                            className="h-8 w-20 rounded-md text-xs tabular-nums"
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
