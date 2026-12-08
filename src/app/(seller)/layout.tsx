import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function SellerLayout({ children }: { children: ReactNode }) {
  return <DashboardShell portal="seller">{children}</DashboardShell>;
}
