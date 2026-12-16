"use client";

import * as React from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  MessageSquare,
  RefreshCw,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import {
  QUEUE_SELECT_CLASS,
  QUEUE_TEXTAREA_CLASS,
  QueueErrorBanner,
} from "@/components/common/admin-queue-controls";
import {
  CompactStatStrip,
  type CompactStatItem,
} from "@/components/common/compact-stat-strip";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TablePagination } from "@/components/common/table-pagination";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  const totalCountQuery = useAdminQuestions({ page: 1, page_size: 1 });
  const pendingCountQuery = useAdminQuestions({
    status: "pending",
    page: 1,
    page_size: 1,
  });
  const publishedCountQuery = useAdminQuestions({
    status: "published",
    page: 1,
    page_size: 1,
  });
  const hiddenCountQuery = useAdminQuestions({
    status: "hidden",
    page: 1,
    page_size: 1,
  });
  const moderate = useModerateQuestion();

  const statItems: CompactStatItem[] = [
    {
      label: "Total Questions",
      value: String(totalCountQuery.data?.total ?? "—"),
      unit: "Submitted",
      icon: MessageSquare,
    },
    {
      label: "Pending",
      value: String(pendingCountQuery.data?.total ?? "—"),
      unit: "Needs review",
      icon: Clock,
    },
    {
      label: "Published",
      value: String(publishedCountQuery.data?.total ?? "—"),
      unit: "Visible on PDP",
      icon: CheckCircle2,
    },
    {
      label: "Hidden",
      value: String(hiddenCountQuery.data?.total ?? "—"),
      unit: "Suppressed",
      icon: EyeOff,
    },
  ];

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
    <div className="space-y-4">
      <PageHeader
        title="Product Q&A Moderation"
        description="Moderate customer product questions and publish or hide answers."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={query.isFetching}
            onClick={() => {
              void query.refetch();
              void totalCountQuery.refetch();
              void pendingCountQuery.refetch();
              void publishedCountQuery.refetch();
              void hiddenCountQuery.refetch();
            }}
            className="rounded-md text-xs"
          >
            <RefreshCw
              className={
                query.isFetching ? "size-3.5 animate-spin" : "size-3.5"
              }
            />
            Refresh
          </Button>
        }
      />

      <CompactStatStrip items={statItems} />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Tabs
              value={statusFilter || "all"}
              onValueChange={(next) => {
                setStatusFilter(
                  next === "all" ? "" : (next as QuestionStatus),
                );
                setPage(1);
              }}
            >
              <TabsList className="rounded-md">
                <TabsTrigger value="all" className="rounded-sm text-xs">
                  All
                </TabsTrigger>
                <TabsTrigger value="pending" className="rounded-sm text-xs">
                  Pending
                </TabsTrigger>
                <TabsTrigger value="published" className="rounded-sm text-xs">
                  Published
                </TabsTrigger>
                <TabsTrigger value="hidden" className="rounded-sm text-xs">
                  Hidden
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative min-w-56 flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search Q&A..."
                className="h-9 rounded-md pl-8 text-xs"
              />
            </div>
          </div>

          {query.isError ? (
            <QueueErrorBanner
              error={query.error}
              onRetry={() => void query.refetch()}
            />
          ) : null}

          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 text-xs">
                    Product / Seller
                  </TableHead>
                  <TableHead className="px-3 text-xs">Question</TableHead>
                  <TableHead className="px-3 text-xs">Answer</TableHead>
                  <TableHead className="px-3 text-xs">Asked By</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.isLoading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <TableRow key={idx}>
                      <TableCell colSpan={6} className="px-3 py-3">
                        <Skeleton className="h-6 w-full rounded-sm" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : items.length === 0 ? (
                  <TableEmptyRow colSpan={6} />
                ) : (
                  items.map((q) => (
                    <TableRow key={q.id}>
                      <TableCell className="px-3 py-2.5 text-xs">
                        <div className="font-medium text-foreground">
                          {q.product_name}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {q.seller_name}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs px-3 py-2.5 text-xs">
                        {q.question}
                      </TableCell>
                      <TableCell className="max-w-xs px-3 py-2.5 text-xs text-muted-foreground">
                        {q.answer ?? "—"}
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        {q.user_name ?? `User #${q.user_id}`}
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <StatusBadge status={q.status} />
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-right">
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
                                <Eye className="size-3.5 text-success" />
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
          </div>
        </CardContent>
      </Card>

      <Sheet
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              Moderate Product Question
            </SheetTitle>
            <SheetDescription className="text-xs">
              {selected?.product_name}
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSave} className="space-y-4 p-4">
            <div className="rounded-md border border-border bg-muted/30 p-3 text-xs">
              {selected?.question}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="q-status">Status</Label>
              <select
                id="q-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as QuestionStatus)}
                className={`${QUEUE_SELECT_CLASS} w-full`}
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
                rows={4}
                placeholder="Optional answer..."
                className={QUEUE_TEXTAREA_CLASS}
              />
            </div>
            {error ? <p className="text-xs text-destructive">{error}</p> : null}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setSelected(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={moderate.isPending}
              >
                Save Changes
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
