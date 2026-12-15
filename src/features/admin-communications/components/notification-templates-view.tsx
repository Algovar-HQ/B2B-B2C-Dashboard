"use client";

import * as React from "react";
import { Eye, MailCheck, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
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
import type {
  AdminNotificationTemplate,
  NotificationChannel,
  PreviewTemplateResponse,
} from "@/features/admin-communications/api/admin-communications.api";
import {
  useAdminNotificationTemplates,
  useCreateNotificationTemplate,
  useDeleteNotificationTemplate,
  usePreviewNotificationTemplate,
  useUpdateNotificationTemplate,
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

export function NotificationTemplatesView() {
  const [channelFilter, setChannelFilter] = React.useState("");
  const [localeFilter, setLocaleFilter] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(15);

  const localesQuery = useAdminLocales(true);
  const query = useAdminNotificationTemplates({
    channel: channelFilter || undefined,
    locale: localeFilter || undefined,
    search: search.trim() || undefined,
    page,
    page_size: pageSize,
  });

  const createTpl = useCreateNotificationTemplate();
  const updateTpl = useUpdateNotificationTemplate();
  const deleteTpl = useDeleteNotificationTemplate();
  const previewTpl = usePreviewNotificationTemplate();

  const locales = localesQuery.data ?? [];
  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;

  // Create / Edit modal
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] =
    React.useState<AdminNotificationTemplate | null>(null);
  const [code, setCode] = React.useState("");
  const [channel, setChannel] = React.useState<NotificationChannel>("email");
  const [locale, setLocale] = React.useState("en");
  const [subject, setSubject] = React.useState("");
  const [body, setBody] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [modalError, setModalError] = React.useState<string | null>(null);

  // Preview modal
  const [previewTarget, setPreviewTarget] =
    React.useState<AdminNotificationTemplate | null>(null);
  const [varsJson, setVarsJson] = React.useState(
    '{\n  "name": "Alex",\n  "otp": "123456",\n  "minutes": "10"\n}',
  );
  const [testEmail, setTestEmail] = React.useState("");
  const [previewResult, setPreviewResult] =
    React.useState<PreviewTemplateResponse | null>(null);
  const [previewError, setPreviewError] = React.useState<string | null>(null);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] =
    React.useState<AdminNotificationTemplate | null>(null);

  const openCreate = () => {
    setEditing(null);
    setCode("");
    setChannel("email");
    setLocale(locales.find((l) => l.is_default)?.code ?? locales[0]?.code ?? "en");
    setSubject("");
    setBody("");
    setIsActive(true);
    setModalError(null);
    setModalOpen(true);
  };

  const openEdit = (t: AdminNotificationTemplate) => {
    setEditing(t);
    setCode(t.code);
    setChannel(t.channel);
    setLocale(t.locale);
    setSubject(t.subject ?? "");
    setBody(t.body);
    setIsActive(t.is_active);
    setModalError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    try {
      if (editing) {
        await updateTpl.mutateAsync({
          id: editing.id,
          payload: {
            subject: subject.trim() || null,
            body,
            is_active: isActive,
          },
        });
        toast.success(`Updated template "${editing.code}".`);
      } else {
        await createTpl.mutateAsync({
          code: code.trim().toLowerCase(),
          channel,
          locale,
          subject: subject.trim() || null,
          body,
          is_active: isActive,
        });
        toast.success(`Created template "${code.trim().toLowerCase()}".`);
      }
      setModalOpen(false);
    } catch (err) {
      setModalError(formatError(err));
    }
  };

  const handlePreview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewTarget) return;
    setPreviewError(null);
    let parsedVars: Record<string, string> = {};
    try {
      parsedVars = JSON.parse(varsJson || "{}") as Record<string, string>;
    } catch {
      setPreviewError("Variables must be valid JSON key/value strings.");
      return;
    }

    try {
      const res = await previewTpl.mutateAsync({
        id: previewTarget.id,
        payload: {
          variables: parsedVars,
          test_email: testEmail.trim() || null,
        },
      });
      setPreviewResult(res);
      if (res.test_email_sent) {
        toast.success(`Sent test email to ${testEmail.trim()}.`);
      }
    } catch (err) {
      setPreviewError(formatError(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteTpl.mutateAsync(deleteTarget.id);
      toast.success(`Deleted template "${deleteTarget.code}".`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(formatError(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notification Templates"
        description="Manage localized email, SMS, push, and in-app message templates with {{variable}} previews."
        actions={
          <Button type="button" size="sm" onClick={openCreate}>
            <Plus className="size-4" />
            Add Template
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <MailCheck className="size-4 text-primary" />
              Message Templates
            </CardTitle>
            <CardDescription className="text-xs">
              Templates are keyed by (code, channel, language) from Multi-Language.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search code or subject..."
                className="h-8 w-48 pl-8 text-xs"
              />
            </div>
            <select
              aria-label="Filter by channel"
              value={channelFilter}
              onChange={(e) => {
                setChannelFilter(e.target.value);
                setPage(1);
              }}
              className="h-8 rounded-md border border-input bg-transparent px-2.5 text-xs"
            >
              <option value="">All Channels</option>
              <option value="email">email</option>
              <option value="sms">sms</option>
              <option value="push">push</option>
              <option value="in_app">in_app</option>
            </select>
            <select
              aria-label="Filter by language"
              value={localeFilter}
              onChange={(e) => {
                setLocaleFilter(e.target.value);
                setPage(1);
              }}
              className="h-8 rounded-md border border-input bg-transparent px-2.5 text-xs"
            >
              <option value="">All Languages</option>
              {locales.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.code} — {l.name}
                </option>
              ))}
            </select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {query.isLoading ? (
            <div className="p-6">
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Channel</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Subject / Preview</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.length === 0 ? (
                    <TableEmptyRow colSpan={6} />
                  ) : (
                    items.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="font-mono text-xs font-medium">
                          {t.code}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-[10px]">
                            {t.channel}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs">
                          <span className="font-mono font-medium">{t.locale}</span>{" "}
                          — {t.locale_name}
                        </TableCell>
                        <TableCell className="max-w-sm truncate text-xs">
                          {t.subject ?? t.body}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={t.is_active ? "active" : "inactive"}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setPreviewTarget(t);
                                setPreviewResult(null);
                                setPreviewError(null);
                                setTestEmail("");
                              }}
                            >
                              <Eye className="size-3.5" />
                              Preview
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              title="Edit template"
                              aria-label="Edit template"
                              onClick={() => openEdit(t)}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              title="Delete template"
                              aria-label="Delete template"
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
        </CardContent>
      </Card>

      {/* Create / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? `Edit Template (${editing.code})` : "Add Template"}
            </DialogTitle>
            <DialogDescription>
              Use {"{{variable}}"} placeholders for dynamic values.
            </DialogDescription>
          </DialogHeader>
          {modalError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {modalError}
            </div>
          ) : null}
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="tpl-code">Code (snake_case)</Label>
                <Input
                  id="tpl-code"
                  value={code}
                  disabled={Boolean(editing)}
                  onChange={(e) => setCode(e.target.value.toLowerCase())}
                  placeholder="order_confirmed"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tpl-channel">Channel</Label>
                <select
                  id="tpl-channel"
                  value={channel}
                  disabled={Boolean(editing)}
                  onChange={(e) =>
                    setChannel(e.target.value as NotificationChannel)
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm disabled:opacity-60"
                >
                  <option value="email">email</option>
                  <option value="sms">sms</option>
                  <option value="push">push</option>
                  <option value="in_app">in_app</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tpl-locale">Language</Label>
                <select
                  id="tpl-locale"
                  value={locale}
                  disabled={Boolean(editing)}
                  onChange={(e) => setLocale(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm disabled:opacity-60"
                >
                  {locales.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.code} — {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tpl-subject">Subject (Optional for SMS)</Label>
              <Input
                id="tpl-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Order {{order_number}} confirmed"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tpl-body">Body</Label>
              <textarea
                id="tpl-body"
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Hi {{name}}, your order is confirmed."
                className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 font-mono text-xs"
                required
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Checkbox
                checked={isActive}
                onCheckedChange={(v) => setIsActive(v === true)}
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
                loading={createTpl.isPending || updateTpl.isPending}
              >
                {editing ? "Save Changes" : "Create Template"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Preview / Test Send Modal */}
      <Dialog
        open={Boolean(previewTarget)}
        onOpenChange={(open) => {
          if (!open) setPreviewTarget(null);
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              Preview Template — {previewTarget?.code} ({previewTarget?.locale})
            </DialogTitle>
            <DialogDescription>
              Provide sample JSON variables to render the template and optionally send a test email.
            </DialogDescription>
          </DialogHeader>
          {previewError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {previewError}
            </div>
          ) : null}
          <form onSubmit={handlePreview} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="tpl-vars">Variables (JSON)</Label>
              <textarea
                id="tpl-vars"
                rows={4}
                value={varsJson}
                onChange={(e) => setVarsJson(e.target.value)}
                className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 font-mono text-xs"
              />
            </div>
            {previewTarget?.channel === "email" ? (
              <div className="space-y-1.5">
                <Label htmlFor="tpl-test-email">
                  Send Test Email (Optional)
                </Label>
                <Input
                  id="tpl-test-email"
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="qa@example.com"
                />
              </div>
            ) : null}
            {previewResult ? (
              <div className="space-y-2 rounded-md border border-border bg-muted/30 p-3 text-xs">
                {previewResult.subject ? (
                  <div>
                    <span className="font-semibold">Subject: </span>
                    {previewResult.subject}
                  </div>
                ) : null}
                <pre className="whitespace-pre-wrap font-sans text-xs">
                  {previewResult.body}
                </pre>
                {previewResult.missing_variables.length > 0 ? (
                  <div className="text-destructive">
                    Missing variables:{" "}
                    {previewResult.missing_variables.join(", ")}
                  </div>
                ) : null}
              </div>
            ) : null}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPreviewTarget(null)}
              >
                Close
              </Button>
              <Button type="submit" loading={previewTpl.isPending}>
                {testEmail.trim() ? "Render & Send Test" : "Render Preview"}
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
            ? `Delete template "${deleteTarget.code}" (${deleteTarget.channel} / ${deleteTarget.locale})?`
            : ""
        }
        confirmLabel="Delete"
        loading={deleteTpl.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
