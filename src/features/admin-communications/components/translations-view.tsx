"use client";

import * as React from "react";
import {
  FileText,
  Globe,
  Languages,
  Layers,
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
import type { AdminTranslation } from "@/features/admin-communications/api/admin-communications.api";
import {
  useAdminTranslations,
  useDeleteTranslation,
  useUpsertTranslation,
} from "@/features/admin-communications/hooks/use-admin-communications";
import { useAdminLocales } from "@/features/admin-locales/hooks/use-admin-locales";
import { ApiError } from "@/lib/api/errors";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  return err instanceof Error ? err.message : "Request failed.";
}

export function TranslationsView() {
  const [entityFilter, setEntityFilter] = React.useState("");
  const [localeFilter, setLocaleFilter] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(15);

  const localesQuery = useAdminLocales(true);
  const query = useAdminTranslations({
    entity_type: entityFilter || undefined,
    locale: localeFilter || undefined,
    search: search.trim() || undefined,
    page,
    page_size: pageSize,
  });
  const upsertTranslation = useUpsertTranslation();
  const deleteTranslation = useDeleteTranslation();

  const locales = localesQuery.data ?? [];
  const items = React.useMemo(() => query.data?.items ?? [], [query.data]);
  const total = query.data?.total ?? 0;

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AdminTranslation | null>(null);
  const [entityType, setEntityType] = React.useState("category");
  const [entityId, setEntityId] = React.useState("1");
  const [locale, setLocale] = React.useState("en");
  const [field, setField] = React.useState("name");
  const [value, setValue] = React.useState("");
  const [modalError, setModalError] = React.useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] =
    React.useState<AdminTranslation | null>(null);

  const openCreate = () => {
    setEditing(null);
    setEntityType("category");
    setEntityId("");
    setLocale(locales.find((l) => !l.is_default)?.code ?? locales[0]?.code ?? "en");
    setField("name");
    setValue("");
    setModalError(null);
    setModalOpen(true);
  };

  const openEdit = (t: AdminTranslation) => {
    setEditing(t);
    setEntityType(t.entity_type);
    setEntityId(t.entity_id);
    setLocale(t.locale);
    setField(t.field);
    setValue(t.value);
    setModalError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    try {
      await upsertTranslation.mutateAsync({
        entity_type: entityType.trim().toLowerCase(),
        entity_id: entityId.trim(),
        locale,
        field: field.trim().toLowerCase(),
        value: value.trim(),
      });
      toast.success("Saved translation.");
      setModalOpen(false);
    } catch (err) {
      setModalError(formatError(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteTranslation.mutateAsync(deleteTarget.id);
      toast.success("Deleted translation.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(formatError(err));
    }
  };

  const statItems: CompactStatItem[] = React.useMemo(
    () => [
      {
        label: "Total Translations",
        value: String(total),
        unit: "records",
        icon: Globe,
      },
      {
        label: "Loaded",
        value: String(items.length),
        unit: "this page",
        icon: Layers,
      },
      {
        label: "Active Locales",
        value: String(locales.length),
        unit: "languages",
        icon: Languages,
      },
      {
        label: "Entity Types",
        value: String(new Set(items.map((item) => item.entity_type)).size),
        unit: "in view",
        icon: FileText,
      },
    ],
    [total, items, locales.length],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Entity Translations"
        description="Manage localized content overrides for categories, brands, products, and attributes using active Multi-Language locales."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-md text-xs"
              onClick={() => void query.refetch()}
              disabled={query.isFetching}
            >
              <RefreshCw
                className={`size-3.5 ${query.isFetching ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-md text-xs"
              onClick={openCreate}
            >
              <Plus className="size-3.5" />
              Add Translation
            </Button>
          </div>
        }
      />

      <CompactStatStrip items={statItems} />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Filter by entity type, supported language, or search translated text.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full min-w-[200px] sm:w-52">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search text or field..."
                  className="h-9 rounded-md pl-8 text-xs"
                />
              </div>
              <select
                aria-label="Filter by entity type"
                value={entityFilter}
                onChange={(e) => {
                  setEntityFilter(e.target.value);
                  setPage(1);
                }}
                className={`${QUEUE_SELECT_CLASS} w-auto`}
              >
                <option value="">All Entities</option>
                <option value="category">category</option>
                <option value="brand">brand</option>
                <option value="attribute">attribute</option>
                <option value="product">product</option>
                <option value="banner">banner</option>
              </select>
              <select
                aria-label="Filter by language"
                value={localeFilter}
                onChange={(e) => {
                  setLocaleFilter(e.target.value);
                  setPage(1);
                }}
                className={`${QUEUE_SELECT_CLASS} w-auto`}
              >
                <option value="">All Languages</option>
                {locales.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.code} — {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {query.isError ? (
            <QueueErrorBanner
              error={query.error}
              onRetry={() => void query.refetch()}
            />
          ) : null}

          <div className="overflow-hidden rounded-md border border-border">
            {query.isLoading ? (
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
                      <TableHead className="px-3 text-xs">Entity</TableHead>
                      <TableHead className="px-3 text-xs">Language</TableHead>
                      <TableHead className="px-3 text-xs">Field</TableHead>
                      <TableHead className="px-3 text-xs">
                        Translated Value
                      </TableHead>
                      <TableHead className="px-3 text-right text-xs">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.length === 0 ? (
                      <TableEmptyRow colSpan={5} />
                    ) : (
                      items.map((t) => (
                        <TableRow key={t.id}>
                          <TableCell className="px-3 py-2.5">
                            <Badge variant="secondary" className="mr-1.5 text-[11px]">
                              {t.entity_type}
                            </Badge>
                            <span className="font-mono text-xs">
                              #{t.entity_id}
                            </span>
                          </TableCell>
                          <TableCell className="px-3 py-2.5 text-xs">
                            <span className="font-mono font-medium">
                              {t.locale}
                            </span>{" "}
                            — {t.locale_name}
                          </TableCell>
                          <TableCell className="px-3 py-2.5 font-mono text-xs">
                            {t.field}
                          </TableCell>
                          <TableCell className="max-w-md truncate px-3 py-2.5 font-medium">
                            {t.value}
                          </TableCell>
                          <TableCell className="px-3 py-2.5 text-right">
                            <div className="inline-flex items-center justify-end gap-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="rounded-md text-xs"
                                title="Edit translation"
                                aria-label="Edit translation"
                                onClick={() => openEdit(t)}
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="rounded-md text-xs"
                                title="Delete translation"
                                aria-label="Delete translation"
                                onClick={() => setDeleteTarget(t)}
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
                  total={total}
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
              {editing ? "Edit Translation" : "Add Translation"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Upsert a localized value for an entity field using a supported platform language.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSave} className="space-y-4 p-4">
            {modalError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {modalError}
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="tr-entity">Entity Type</Label>
                <Input
                  id="tr-entity"
                  value={entityType}
                  disabled={Boolean(editing)}
                  onChange={(e) => setEntityType(e.target.value.toLowerCase())}
                  placeholder="category"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tr-id">Entity ID</Label>
                <Input
                  id="tr-id"
                  value={entityId}
                  disabled={Boolean(editing)}
                  onChange={(e) => setEntityId(e.target.value)}
                  placeholder="1"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="tr-locale">Language</Label>
                <select
                  id="tr-locale"
                  value={locale}
                  disabled={Boolean(editing)}
                  onChange={(e) => setLocale(e.target.value)}
                  className={`${QUEUE_SELECT_CLASS} w-full disabled:opacity-60`}
                >
                  {locales.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.code} — {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tr-field">Field</Label>
                <Input
                  id="tr-field"
                  value={field}
                  disabled={Boolean(editing)}
                  onChange={(e) => setField(e.target.value.toLowerCase())}
                  placeholder="name"
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tr-value">Translated Value</Label>
              <textarea
                id="tr-value"
                rows={4}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Enter localized text..."
                className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
                required
              />
            </div>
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
                loading={upsertTranslation.isPending}
              >
                {editing ? "Save Changes" : "Save Translation"}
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
            ? `Delete ${deleteTarget.entity_type} #${deleteTarget.entity_id} (${deleteTarget.locale} / ${deleteTarget.field}) translation?`
            : ""
        }
        confirmLabel="Delete"
        loading={deleteTranslation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
