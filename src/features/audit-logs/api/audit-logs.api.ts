import { apiRequest } from "@/lib/api/client";

export interface AuditLogActor {
  id: string;
  email: string | null;
  full_name: string;
}

export interface AuditLogItem {
  id: string;
  actor_user_id: string | null;
  actor: AuditLogActor | null;
  action: string;
  entity_type: string;
  entity_id: string;
  seller_id: string | null;
  company_id: string | null;
  ip_address: string | null;
  request_id: string | null;
  created_at: string;
}

export interface AuditLogDetail extends AuditLogItem {
  old_values: unknown;
  new_values: unknown;
  user_agent: string | null;
}

export interface PaginatedAuditLogsResponse {
  items: AuditLogItem[];
  meta: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface ListAuditLogsParams {
  page?: number;
  limit?: number;
  actor_user_id?: string;
  action?: string;
  entity_type?: string;
  entity_id?: string;
  seller_id?: string;
  company_id?: string;
  request_id?: string;
  from?: string;
  to?: string;
  search?: string;
}

export const auditLogsApi = {
  listAuditLogs(
    params?: ListAuditLogsParams,
  ): Promise<PaginatedAuditLogsResponse> {
    return apiRequest<PaginatedAuditLogsResponse>("/admin/audit-logs", {
      method: "GET",
      query: params as Record<string, string | number | boolean | undefined>,
    });
  },

  getAuditLog(id: string): Promise<AuditLogDetail> {
    return apiRequest<AuditLogDetail>(`/admin/audit-logs/${id}`, {
      method: "GET",
    });
  },
};
