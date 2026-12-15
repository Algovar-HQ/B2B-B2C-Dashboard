import type { ReactNode } from "react";
import { PortalAuthLayout } from "@/components/layout/portal-auth-layout";

export default function AdminAuthLayout({ children }: { children: ReactNode }) {
  return <PortalAuthLayout portal="admin">{children}</PortalAuthLayout>;
}
