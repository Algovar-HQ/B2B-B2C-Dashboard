"use client";

import * as React from "react";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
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

  const locales = localesQuery.data ?? [];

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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Multi-Language Management"
        description="Manage supported platform languages and choose the default language used for visitors."
      />

      {errorText ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
          {errorText}
        </div>
      ) : null}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">Supported Languages</CardTitle>
            <CardDescription className="text-xs">
              Visitors without a saved preference will default to the active default language.
            </CardDescription>
          </div>
          {canWrite ? (
            <Button type="button" size="sm" onClick={handleOpenCreate}>
              <Plus className="size-4" />
              Add Language
            </Button>
          ) : null}
        </CardHeader>
        <CardContent className="p-0">
          {localesQuery.isLoading ? (
            <div className="space-y-2 p-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Language</TableHead>
                  <TableHead>Default</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {locales.length === 0 ? (
                  <TableEmptyRow colSpan={5} />
                ) : (
                  locales.map((locale) => (
                    <TableRow key={locale.code}>
                      <TableCell className="font-mono text-xs font-medium">
                        {locale.code}
                      </TableCell>
                      <TableCell className="font-medium">
                        {locale.name}
                      </TableCell>
                      <TableCell>
                        {locale.is_default ? (
                          <Badge variant="default" className="gap-1 text-[10px]">
                            <Star className="size-3 fill-current" />
                            Default
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          status={locale.is_active ? "active" : "inactive"}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        {canWrite ? (
                          <div className="inline-flex items-center justify-end gap-1">
                            {!locale.is_default ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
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
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Supported Language</DialogTitle>
            <DialogDescription>
              Enter the display name and select a standard language code.
            </DialogDescription>
          </DialogHeader>
          {createError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {createError}
            </div>
          ) : null}
          <form onSubmit={handleCreate} className="space-y-4">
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
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={createMutation.isPending}>
                Add Language
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editingLocale)}
        onOpenChange={(open) => {
          if (!open) {
            setEditingLocale(null);
            setEditError(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Language</DialogTitle>
            <DialogDescription>
              {editingLocale
                ? `Update settings for "${editingLocale.code}".`
                : ""}
            </DialogDescription>
          </DialogHeader>
          {editError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {editError}
            </div>
          ) : null}
          <form onSubmit={handleSaveEdit} className="space-y-4">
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
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingLocale(null)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={updateMutation.isPending}>
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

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
