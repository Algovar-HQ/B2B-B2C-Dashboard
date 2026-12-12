"use client";

import * as React from "react";
import { FileClock, Search } from "lucide-react";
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Log Explorer"
        description="Inspect platform security, RBAC, and account administration events with before/after JSON diffs."
      />

      <Card>
        <CardContent className="pt-6">
          <form
            onSubmit={handleFilterSubmit}
            className="grid gap-3 sm:grid-cols-5 sm:items-end"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="audit-search">Search</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                <Input
                  id="audit-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Actor email, action, entity ID, request ID..."
                  className="pl-8"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="audit-action">Action</Label>
              <Input
                id="audit-action"
                value={actionInput}
                onChange={(e) => setActionInput(e.target.value)}
                placeholder="ADMIN_ROLE_CREATED"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="audit-entity">Entity Type</Label>
              <Input
                id="audit-entity"
                value={entityTypeInput}
                onChange={(e) => setEntityTypeInput(e.target.value)}
                placeholder="user, role, seller..."
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                Apply
              </Button>
              <Button type="button" variant="outline" onClick={handleReset}>
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">Audit Trail</CardTitle>
              <CardDescription className="text-xs">
                {meta ? `${meta.total} recorded events` : "Loading events..."}
              </CardDescription>
            </div>
            {meta && meta.total_pages > 1 ? (
              <div className="flex items-center gap-2 text-xs">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="text-muted-foreground">
                  Page {meta.page} of {meta.total_pages}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page >= meta.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            ) : null}
          </CardHeader>
          <CardContent className="p-0">
            {logsQuery.isLoading ? (
              <div className="space-y-2 p-6">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Action</TableHead>
                    <TableHead>Entity</TableHead>
                    <TableHead>Actor</TableHead>
                    <TableHead>Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.length === 0 ? (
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
                          <TableCell>
                            <Badge
                              variant="secondary"
                              className="font-mono text-[10px]"
                            >
                              {item.action}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">
                            <span className="font-medium">
                              {item.entity_type}
                            </span>{" "}
                            <span className="font-mono text-muted-foreground">
                              #{item.entity_id}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs">
                            {item.actor
                              ? (item.actor.email ?? item.actor.full_name)
                              : item.actor_user_id
                                ? `User #${item.actor_user_id}`
                                : "System"}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {new Date(item.created_at).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileClock className="size-4" />
              Event Payload & Diff
            </CardTitle>
            <CardDescription className="text-xs">
              {detail
                ? `Log #${detail.id} · ${detail.action}`
                : "Select an event row to inspect old/new JSON values."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {detailQuery.isLoading ? (
              <Skeleton className="h-56 w-full" />
            ) : !detail ? (
              <p className="text-sm text-muted-foreground">
                No audit entry selected.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 rounded-md border border-border/60 bg-muted/20 p-3 text-xs">
                  <div>
                    <div className="text-muted-foreground">Actor</div>
                    <div className="font-medium">
                      {detail.actor?.full_name ?? "System"}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {detail.actor?.email ??
                        (detail.actor_user_id
                          ? `ID #${detail.actor_user_id}`
                          : "—")}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">IP / Request ID</div>
                    <div className="font-mono text-[11px]">
                      {detail.ip_address ?? "—"}
                    </div>
                    <div className="truncate font-mono text-[11px] text-muted-foreground">
                      {detail.request_id ?? "—"}
                    </div>
                  </div>
                </div>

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
                  <div className="space-y-1 text-xs">
                    <div className="text-muted-foreground">User Agent</div>
                    <div className="break-all font-mono text-[11px]">
                      {detail.user_agent}
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
