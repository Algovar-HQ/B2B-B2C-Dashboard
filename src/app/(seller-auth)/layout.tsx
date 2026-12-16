import type { ReactNode } from "react";
import { PortalAuthLayout } from "@/components/layout/portal-auth-layout";

export default function SellerAuthLayout({ children }: { children: ReactNode }) {
  return <PortalAuthLayout portal="seller">{children}</PortalAuthLayout>;
}
