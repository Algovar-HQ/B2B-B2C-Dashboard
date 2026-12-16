"use client";

import * as React from "react";
import {
  CheckCircle2,
  Globe,
  Languages,
  Pencil,
  Plus,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { QueueErrorBanner } from "@/components/common/admin-queue-controls";
import {
  CompactStatStrip,
  type CompactStatItem,
} from "@/components/common/compact-stat-strip";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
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
import { SearchableSelect } from "@/components/ui/searchable-select";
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
import type { AdminLocale } from "@/features/admin-locales/api/admin-locales.api";
import {
  useAdminLocales,
  useCreateAdminLocale,
  useDeleteAdminLocale,
  useUpdateAdminLocale,
} from "@/features/admin-locales/hooks/use-admin-locales";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { ApiError } from "@/lib/api/errors";
import { hasAllPermissions } from "@/lib/auth/permissions";
import { getLanguageCodeOptions } from "@/lib/data/intl-options";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  if (err instanceof Error) return err.message;
  return "Request failed. Please try again.";
}

export function MultiLanguageView() {
  const { data: currentUser } = useCurrentUser();
  const canWrite = hasAllPermissions(currentUser?.permissions, ["roles:write"]);

  const localesQuery = useAdminLocales(true);
  const createMutation = useCreateAdminLocale();
  const updateMutation = useUpdateAdminLocale();
  const deleteMutation = useDeleteAdminLocale();

  const languageCodeOptions = React.useMemo(() => getLanguageCodeOptions(), []);

  const [createOpen, setCreateOpen] = React.useState(false);
  const [newCode, setNewCode] = React.useState("");
  const [newName, setNewName] = React.useState("");
  const [newIsDefault, setNewIsDefault] = React.useState(false);
  const [createError, setCreateError] = React.useState<string | null>(null);
  const [errorText, setErrorText] = React.useState<string | null>(null);

  const [editingLocale, setEditingLocale] = React.useState<AdminLocale | null>(
    null,
  );
  const [editCode, setEditCode] = React.useState("");
  const [editName, setEditName] = React.useState("");
  const [editActive, setEditActive] = React.useState(true);
  const [editDefault, setEditDefault] = React.useState(false);
  const [editError, setEditError] = React.useState<string | null>(null);
  const [deletingLocale, setDeletingLocale] =
    React.useState<AdminLocale | null>(null);

  const locales = React.useMemo(
    () => localesQuery.data ?? [],
    [localesQuery.data],
  );

  const handleOpenCreate = () => {
    setNewCode("");
    setNewName("");
    setNewIsDefault(false);
    setCreateError(null);
    setCreateOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    if (!newCode) {
      setCreateError("Please select a language code.");
      return;
    }

    try {
      const created = await createMutation.mutateAsync({
        code: newCode,
        name: newName.trim(),
        is_active: true,
        is_default: newIsDefault,
      });
      setCreateOpen(false);
      toast.success(`Added language "${created.name}" (${created.code}).`);
    } catch (err) {
      setCreateError(formatError(err));
    }
  };

  const handleSetDefault = async (locale: AdminLocale) => {
    setErrorText(null);
    try {
      await updateMutation.mutateAsync({
        code: locale.code,
        payload: { is_default: true },
      });
      toast.success(
        `"${locale.name}" (${locale.code}) is now the default language.`,
      );
    } catch (err) {
      setErrorText(formatError(err));
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLocale) return;
    setEditError(null);
    if (!editCode) {
      setEditError("Please select a language code.");
      return;
    }
    try {
      const updated = await updateMutation.mutateAsync({
        code: editingLocale.code,
        payload: {
          ...(editCode !== editingLocale.code ? { code: editCode } : {}),
          name: editName.trim(),
          ...(editingLocale.is_default ? {} : { is_active: editActive }),
          ...(editDefault && !editingLocale.is_default
            ? { is_default: true }
            : {}),
        },
      });
      toast.success(`Updated language "${updated.name}" (${updated.code}).`);
      setEditingLocale(null);
    } catch (err) {
      setEditError(formatError(err));
    }
  };

  const handleDelete = async () => {
    if (!deletingLocale) return;
    setErrorText(null);
    try {
      await deleteMutation.mutateAsync(deletingLocale.code);
      toast.success(
        `Removed language "${deletingLocale.name}" (${deletingLocale.code}).`,
      );
      setDeletingLocale(null);
    } catch (err) {
      setErrorText(formatError(err));
      setDeletingLocale(null);
    }
  };

  const defaultLocale = locales.find((l) => l.is_default);
  const statItems: CompactStatItem[] = React.useMemo(
    () => [
      {
        label: "Total Languages",
        value: String(locales.length),
        unit: "configured",
        icon: Globe,
      },
      {
        label: "Active",
        value: String(locales.filter((l) => l.is_active).length),
        unit: "enabled",
        icon: CheckCircle2,
      },
      {
        label: "Inactive",
        value: String(locales.filter((l) => !l.is_active).length),
        unit: "disabled",
        icon: Languages,
      },
      {
        label: "Default Locale",
        value: defaultLocale?.code.toUpperCase() ?? "—",
        unit: defaultLocale?.name ?? "unset",
        icon: Star,
      },
    ],
    [locales, defaultLocale],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Multi-Language Management"
        description="Manage supported platform languages and choose the default language used for visitors."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-md text-xs"
              onClick={() => void localesQuery.refetch()}
              disabled={localesQuery.isFetching}
            >
              <RefreshCw
                className={`size-3.5 ${localesQuery.isFetching ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            {canWrite ? (
              <Button
                type="button"
                size="sm"
                className="rounded-md text-xs"
                onClick={handleOpenCreate}
              >
                <Plus className="size-3.5" />
                Add Language
              </Button>
            ) : null}
          </div>
        }
      />

      <CompactStatStrip items={statItems} />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <p className="text-xs text-muted-foreground">
            Visitors without a saved preference will default to the active default language.
          </p>

          {errorText ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
              {errorText}
            </div>
          ) : null}

          {localesQuery.isError ? (
            <QueueErrorBanner
              error={localesQuery.error}
              onRetry={() => void localesQuery.refetch()}
            />
          ) : null}

          <div className="overflow-hidden rounded-md border border-border">
            {localesQuery.isLoading ? (
              <div className="space-y-2 p-4">
                <Skeleton className="h-10 w-full rounded-md" />
                <Skeleton className="h-10 w-full rounded-md" />
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="px-3 text-xs">Code</TableHead>
                    <TableHead className="px-3 text-xs">Language</TableHead>
                    <TableHead className="px-3 text-xs">Default</TableHead>
                    <TableHead className="px-3 text-xs">Status</TableHead>
                    <TableHead className="px-3 text-right text-xs">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {locales.length === 0 ? (
                    <TableEmptyRow colSpan={5} />
                  ) : (
                    locales.map((locale) => (
                      <TableRow key={locale.code}>
                        <TableCell className="px-3 py-2.5 font-mono text-xs font-medium">
                          {locale.code}
                        </TableCell>
                        <TableCell className="px-3 py-2.5 font-medium">
                          {locale.name}
                        </TableCell>
                        <TableCell className="px-3 py-2.5">
                          {locale.is_default ? (
                            <Badge variant="default" className="gap-1 text-[11px]">
                              <Star className="size-3 fill-current" />
                              Default
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="px-3 py-2.5">
                          <StatusBadge
                            status={locale.is_active ? "active" : "inactive"}
                          />
                        </TableCell>
                        <TableCell className="px-3 py-2.5 text-right">
                          {canWrite ? (
                            <div className="inline-flex items-center justify-end gap-1">
                              {!locale.is_default ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  className="rounded-md text-xs"
                                  disabled={updateMutation.isPending}
                                  onClick={() => handleSetDefault(locale)}
                                >
                                  <Star className="size-3.5" />
                                  Set Default
                                </Button>
                              ) : null}
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="rounded-md text-xs"
                                title="Edit language"
                                aria-label="Edit language"
                                onClick={() => {
                                  setEditingLocale(locale);
                                  setEditCode(locale.code);
                                  setEditName(locale.name);
                                  setEditActive(locale.is_active);
                                  setEditDefault(locale.is_default);
                                  setEditError(null);
                                }}
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              {!locale.is_default ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="rounded-md text-xs"
                                  title="Delete language"
                                  aria-label="Delete language"
                                  onClick={() => setDeletingLocale(locale)}
                                >
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
                              ) : null}
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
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

      <Sheet open={createOpen} onOpenChange={setCreateOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">Add Supported Language</SheetTitle>
            <SheetDescription className="text-xs">
              Enter the display name and select a standard language code.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleCreate} className="space-y-4 p-4">
            {createError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {createError}
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="create-locale-name">Language Name</Label>
              <Input
                id="create-locale-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="French"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="create-locale-code">Language Code</Label>
              <SearchableSelect
                id="create-locale-code"
                value={newCode}
                onValueChange={setNewCode}
                options={languageCodeOptions}
                placeholder="Select language code..."
                searchPlaceholder="Search by code or language..."
                allowClear={false}
              />
            </div>
            <label
              htmlFor="create-locale-default"
              className="flex cursor-pointer items-center gap-2 text-xs font-medium"
            >
              <Checkbox
                id="create-locale-default"
                checked={newIsDefault}
                onCheckedChange={(v) => setNewIsDefault(v === true)}
              />
              Set as Default Language
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={createMutation.isPending}
              >
                Add Language
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <Sheet
        open={Boolean(editingLocale)}
        onOpenChange={(open) => {
          if (!open) {
            setEditingLocale(null);
            setEditError(null);
          }
        }}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">Edit Language</SheetTitle>
            <SheetDescription className="text-xs">
              {editingLocale
                ? `Update settings for "${editingLocale.code}".`
                : ""}
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4 p-4">
            {editError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {editError}
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="edit-locale-name">Language Name</Label>
              <Input
                id="edit-locale-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-locale-code">Language Code</Label>
              <SearchableSelect
                id="edit-locale-code"
                value={editCode}
                onValueChange={setEditCode}
                options={languageCodeOptions}
                placeholder="Select language code..."
                searchPlaceholder="Search by code or language..."
                allowClear={false}
              />
            </div>
            {editingLocale && !editingLocale.is_default ? (
              <>
                <label
                  htmlFor="edit-locale-active"
                  className="flex cursor-pointer items-center gap-2 text-xs font-medium"
                >
                  <Checkbox
                    id="edit-locale-active"
                    checked={editActive}
                    onCheckedChange={(v) => setEditActive(v === true)}
                  />
                  Active
                </label>
                <label
                  htmlFor="edit-locale-default"
                  className="flex cursor-pointer items-center gap-2 text-xs font-medium"
                >
                  <Checkbox
                    id="edit-locale-default"
                    checked={editDefault}
                    onCheckedChange={(v) => setEditDefault(v === true)}
                  />
                  Set as Default Language
                </label>
              </>
            ) : null}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setEditingLocale(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={updateMutation.isPending}
              >
                Save Changes
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={Boolean(deletingLocale)}
        onOpenChange={(open) => {
          if (!open) setDeletingLocale(null);
        }}
        title="Delete Language"
        description={
          deletingLocale
            ? `Are you sure you want to delete "${deletingLocale.name}" (${deletingLocale.code})? This cannot be undone.`
            : ""
        }
        confirmLabel="Delete Language"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
