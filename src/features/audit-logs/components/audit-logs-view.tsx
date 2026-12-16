"use client";

import * as React from "react";
import { Activity, FileClock, RefreshCw, ScrollText, Search, Shield } from "lucide-react";
import {
  DetailField,
  formatDateTime,
  QueueErrorBanner,
  QueuePagination,
} from "@/components/common/admin-queue-controls";
import {
  CompactStatStrip,
  type CompactStatItem,
} from "@/components/common/compact-stat-strip";
import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import {
  useAuditLogDetail,
  useAuditLogs,
} from "@/features/audit-logs/hooks/use-audit-logs";

export function AuditLogsView() {
  const [page, setPage] = React.useState(1);
  const [searchInput, setSearchInput] = React.useState("");
  const [actionInput, setActionInput] = React.useState("");
  const [entityTypeInput, setEntityTypeInput] = React.useState("");
  const [actorIdInput, setActorIdInput] = React.useState("");

  const [appliedFilters, setAppliedFilters] = React.useState({
    search: "",
    action: "",
    entity_type: "",
    actor_user_id: "",
  });

  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const logsQuery = useAuditLogs({
    page,
    limit: 25,
    search: appliedFilters.search || undefined,
    action: appliedFilters.action || undefined,
    entity_type: appliedFilters.entity_type || undefined,
    actor_user_id: appliedFilters.actor_user_id || undefined,
  });

  const items = logsQuery.data?.items ?? [];
  const meta = logsQuery.data?.meta;
  const activeId = selectedId ?? items[0]?.id ?? null;

  const detailQuery = useAuditLogDetail(activeId, Boolean(activeId));
  const detail = detailQuery.data ?? null;

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSelectedId(null);
    setAppliedFilters({
      search: searchInput.trim(),
      action: actionInput.trim(),
      entity_type: entityTypeInput.trim(),
      actor_user_id: actorIdInput.trim(),
    });
  };

  const handleReset = () => {
    setSearchInput("");
    setActionInput("");
    setEntityTypeInput("");
    setActorIdInput("");
    setPage(1);
    setSelectedId(null);
    setAppliedFilters({
      search: "",
      action: "",
      entity_type: "",
      actor_user_id: "",
    });
  };

  const statItems: CompactStatItem[] = [
    {
      label: "Total Events",
      value: meta ? String(meta.total) : "—",
      unit: "Audit logs",
      icon: ScrollText,
    },
    {
      label: "Current Page",
      value: meta ? `${meta.page}/${meta.total_pages}` : "—",
      unit: "Paginated",
      icon: Activity,
    },
    {
      label: "Selected Event",
      value: detail ? `#${detail.id}` : "—",
      unit: detail?.action ?? "Select row",
      icon: FileClock,
    },
    {
      label: "Actor",
      value: detail?.actor?.full_name ?? (detail ? "System" : "—"),
      unit: detail?.entity_type ?? "Inspector",
      icon: Shield,
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Audit Log Explorer"
        description="Inspect platform security, RBAC, and account administration events with before/after JSON diffs."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={logsQuery.isFetching}
            onClick={() => void logsQuery.refetch()}
            className="rounded-md text-xs"
          >
            <RefreshCw
              className={
                logsQuery.isFetching ? "size-3.5 animate-spin" : "size-3.5"
              }
            />
            Refresh
          </Button>
        }
      />

      <CompactStatStrip items={statItems} />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="p-4">
          <form
            onSubmit={handleFilterSubmit}
            className="grid gap-3 sm:grid-cols-5 sm:items-end"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="audit-search" className="text-xs">
                Search
              </Label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="audit-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Actor email, action, entity ID, request ID..."
                  className="h-9 rounded-md pl-8 text-xs"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="audit-action" className="text-xs">
                Action
              </Label>
              <Input
                id="audit-action"
                value={actionInput}
                onChange={(e) => setActionInput(e.target.value)}
                placeholder="ADMIN_ROLE_CREATED"
                className="h-9 rounded-md font-mono text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="audit-entity" className="text-xs">
                Entity Type
              </Label>
              <Input
                id="audit-entity"
                value={entityTypeInput}
                onChange={(e) => setEntityTypeInput(e.target.value)}
                placeholder="user, role, seller..."
                className="h-9 rounded-md font-mono text-xs"
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" className="h-9 flex-1 rounded-md text-xs">
                Apply
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleReset}
                className="h-9 rounded-md text-xs"
              >
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {logsQuery.isError ? (
        <QueueErrorBanner
          error={logsQuery.error}
          onRetry={() => void logsQuery.refetch()}
        />
      ) : null}

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="rounded-md border-border bg-card py-0 shadow-none lg:col-span-7">
          <CardContent className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Audit Trail
                </h2>
                <p className="text-xs text-muted-foreground">
                  {meta ? `${meta.total} recorded events` : "Loading events..."}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-md border border-border">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="px-3 text-xs">Action</TableHead>
                    <TableHead className="px-3 text-xs">Entity</TableHead>
                    <TableHead className="px-3 text-xs">Actor</TableHead>
                    <TableHead className="px-3 text-xs">Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logsQuery.isLoading ? (
                    Array.from({ length: 6 }).map((_, idx) => (
                      <TableRow key={idx}>
                        <TableCell colSpan={4} className="px-3 py-3">
                          <Skeleton className="h-6 w-full rounded-sm" />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : items.length === 0 ? (
                    <TableEmptyRow colSpan={4} />
                  ) : (
                    items.map((item) => {
                      const isSelected = activeId === item.id;
                      return (
                        <TableRow
                          key={item.id}
                          onClick={() => setSelectedId(item.id)}
                          className={
                            isSelected
                              ? "cursor-pointer bg-muted/60"
                              : "cursor-pointer"
                          }
                        >
                          <TableCell className="px-3 py-2.5">
                            <Badge
                              variant="secondary"
                              className="rounded-sm font-mono text-[10px]"
                            >
                              {item.action}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-3 py-2.5 text-xs">
                            <span className="font-medium text-foreground">
                              {item.entity_type}
                            </span>{" "}
                            <span className="font-mono text-[11px] text-muted-foreground">
                              #{item.entity_id}
                            </span>
                          </TableCell>
                          <TableCell className="px-3 py-2.5 text-xs">
                            {item.actor
                              ? (item.actor.email ?? item.actor.full_name)
                              : item.actor_user_id
                                ? `User #${item.actor_user_id}`
                                : "System"}
                          </TableCell>
                          <TableCell className="px-3 py-2.5 text-xs text-muted-foreground tabular-nums">
                            {formatDateTime(item.created_at)}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
              <QueuePagination
                meta={meta}
                isFetching={logsQuery.isFetching}
                onPageChange={setPage}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-md border-border bg-card py-0 shadow-none lg:col-span-5">
          <CardContent className="space-y-4 p-4">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <FileClock className="size-4 text-muted-foreground" />
                Event Payload & Diff
              </h2>
              <p className="text-xs text-muted-foreground">
                {detail
                  ? `Log #${detail.id} · ${detail.action}`
                  : "Select an event row to inspect old/new JSON values."}
              </p>
            </div>

            {detailQuery.isLoading ? (
              <Skeleton className="h-56 w-full rounded-md" />
            ) : !detail ? (
              <p className="rounded-sm border border-dashed border-border bg-muted/20 px-3 py-6 text-center text-xs text-muted-foreground">
                No audit entry selected.
              </p>
            ) : (
              <>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <DetailField
                    label="Actor"
                    value={
                      detail.actor?.email ??
                      detail.actor?.full_name ??
                      (detail.actor_user_id
                        ? `User #${detail.actor_user_id}`
                        : "System")
                    }
                  />
                  <DetailField
                    label="IP Address"
                    value={detail.ip_address}
                    mono
                  />
                </div>
                <DetailField
                  label="Request ID"
                  value={detail.request_id}
                  mono
                />

                <div className="space-y-1.5">
                  <Label className="text-xs">Old Values</Label>
                  <pre className="max-h-40 overflow-auto rounded-md border border-border bg-muted/30 p-2.5 font-mono text-[11px]">
                    {detail.old_values !== null
                      ? JSON.stringify(detail.old_values, null, 2)
                      : "null"}
                  </pre>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">New Values</Label>
                  <pre className="max-h-48 overflow-auto rounded-md border border-border bg-muted/30 p-2.5 font-mono text-[11px]">
                    {detail.new_values !== null
                      ? JSON.stringify(detail.new_values, null, 2)
                      : "null"}
                  </pre>
                </div>

                {detail.user_agent ? (
                  <DetailField
                    label="User Agent"
                    value={detail.user_agent}
                    mono
                  />
                ) : null}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
