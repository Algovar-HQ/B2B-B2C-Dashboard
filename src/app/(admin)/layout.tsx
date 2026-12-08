import type { ReactNode } from "react";
import { PLATFORM_ADMIN_ROLES } from "@/lib/auth/permissions";
import { PortalGuard } from "@/components/auth/portal-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <PortalGuard allowedRoles={PLATFORM_ADMIN_ROLES}>
      <DashboardShell portal="admin">{children}</DashboardShell>
    </PortalGuard>
  );
}
