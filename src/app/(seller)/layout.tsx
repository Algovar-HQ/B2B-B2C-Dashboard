import type { ReactNode } from "react";
import { SELLER_PORTAL_ROLES } from "@/lib/auth/permissions";
import { PortalGuard } from "@/components/auth/portal-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function SellerLayout({ children }: { children: ReactNode }) {
  return (
    <PortalGuard allowedRoles={SELLER_PORTAL_ROLES}>
      <DashboardShell portal="seller">{children}</DashboardShell>
    </PortalGuard>
  );
}
