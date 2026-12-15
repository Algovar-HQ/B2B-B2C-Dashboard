"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/query-keys";
import {
  auditLogsApi,
  type ListAuditLogsParams,
} from "@/features/audit-logs/api/audit-logs.api";

export function useAuditLogs(params: ListAuditLogsParams, enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.auditLogs(params as Record<string, unknown>),
    queryFn: () => auditLogsApi.listAuditLogs(params),
    enabled,
  });
}

export function useAuditLogDetail(id: string | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.auditLogDetail(id ?? ""),
    queryFn: () => auditLogsApi.getAuditLog(id!),
    enabled: enabled && Boolean(id),
  });
}
