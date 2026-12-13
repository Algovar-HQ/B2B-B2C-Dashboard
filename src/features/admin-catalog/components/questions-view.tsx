"use client";

import * as React from "react";
import { Eye, EyeOff, Loader2, MessageSquare, Search } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TablePagination } from "@/components/common/table-pagination";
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
  AdminQuestion,
  QuestionStatus,
} from "@/features/admin-catalog/api/admin-catalog.api";
import {
  useAdminQuestions,
  useModerateQuestion,
} from "@/features/admin-catalog/hooks/use-admin-catalog";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { ApiError } from "@/lib/api/errors";
import { hasAllPermissions } from "@/lib/auth/permissions";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  return err instanceof Error ? err.message : "Request failed.";
}

export function QuestionsView() {
  const { data: currentUser } = useCurrentUser();
  const canWrite = hasAllPermissions(currentUser?.permissions, [
    "moderation:write",
  ]);

  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(15);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<QuestionStatus | "">(
    "",
  );

  const query = useAdminQuestions({
    page,
    page_size: pageSize,
    search: search.trim() || undefined,
    status: statusFilter || undefined,
  });
  const moderate = useModerateQuestion();

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;

  const [selected, setSelected] = React.useState<AdminQuestion | null>(null);
  const [status, setStatus] = React.useState<QuestionStatus>("published");
  const [answer, setAnswer] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setError(null);
    try {
      await moderate.mutateAsync({
        id: selected.id,
        payload: {
          status,
          answer: answer.trim() ? answer.trim() : null,
        },
      });
      toast.success("Question moderation updated.");
      setSelected(null);
    } catch (err) {
      setError(formatError(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Q&A Moderation"
        description="Moderate customer product questions and publish or hide answers."
      />

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Questions</CardTitle>
            <CardDescription>
              Filter by visibility status or search question text.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as QuestionStatus | "");
                setPage(1);
              }}
              className="h-8 rounded-md border border-border bg-background px-2.5 text-xs"
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="published">Published</option>
              <option value="hidden">Hidden</option>
            </select>
            <div className="relative w-56">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search Q&A..."
                className="h-8 pl-8 text-xs"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {query.isLoading ? (
            <div className="p-6">
              <Skeleton className="h-44 w-full" />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product / Seller</TableHead>
                    <TableHead>Question</TableHead>
                    <TableHead>Answer</TableHead>
                    <TableHead>Asked By</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.length === 0 ? (
                    <TableEmptyRow colSpan={6} />
                  ) : (
                    items.map((q) => (
                      <TableRow key={q.id}>
                        <TableCell className="text-xs">
                          <div className="font-medium">{q.product_name}</div>
                          <div className="text-muted-foreground">
                            {q.seller_name}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs text-xs">
                          {q.question}
                        </TableCell>
                        <TableCell className="max-w-xs text-xs text-muted-foreground">
                          {q.answer ?? "—"}
                        </TableCell>
                        <TableCell className="text-xs">
                          {q.user_name ?? `User #${q.user_id}`}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={q.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          {canWrite ? (
                            <div className="inline-flex items-center justify-end gap-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                title="Moderate / Answer"
                                onClick={() => {
                                  setSelected(q);
                                  setStatus(q.status);
                                  setAnswer(q.answer ?? "");
                                  setError(null);
                                }}
                              >
                                <MessageSquare className="size-3.5" />
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                title={
                                  q.status === "hidden"
                                    ? "Publish question"
                                    : "Hide question"
                                }
                                onClick={async () => {
                                  const next: QuestionStatus =
                                    q.status === "hidden"
                                      ? "published"
                                      : "hidden";
                                  await moderate.mutateAsync({
                                    id: q.id,
                                    payload: { status: next },
                                  });
                                  toast.success(`Question marked ${next}.`);
                                }}
                              >
                                {q.status === "hidden" ? (
                                  <Eye className="size-3.5 text-emerald-600" />
                                ) : (
                                  <EyeOff className="size-3.5 text-destructive" />
                                )}
                              </Button>
                            </div>
                          ) : null}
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

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Moderate Product Question</DialogTitle>
            <DialogDescription>{selected?.product_name}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="rounded-md border border-border bg-muted/30 p-3 text-xs">
              {selected?.question}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="q-status">Status</Label>
              <select
                id="q-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as QuestionStatus)}
                className="h-9 w-full rounded-md border border-border bg-background px-2.5 text-sm"
              >
                <option value="pending">Pending</option>
                <option value="published">Published</option>
                <option value="hidden">Hidden</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="q-answer">Official / Moderated Answer</Label>
              <textarea
                id="q-answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={3}
                placeholder="Optional answer..."
                className="flex min-h-20 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            {error ? <p className="text-xs text-destructive">{error}</p> : null}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelected(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={moderate.isPending}>
                {moderate.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
