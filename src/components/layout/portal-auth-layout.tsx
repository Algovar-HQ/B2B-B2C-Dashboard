import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ShieldCheck, Store } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

interface PortalAuthLayoutProps {
  portal: "admin" | "seller";
  children: ReactNode;
}

export function PortalAuthLayout({ portal, children }: PortalAuthLayoutProps) {
  const isAdmin = portal === "admin";
  const PortalIcon = isAdmin ? ShieldCheck : Store;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <PortalIcon className="size-4 text-primary" />
              {isAdmin ? "Admin Console" : "Seller Portal"}
            </span>
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center p-4 sm:p-6">
        {children}
      </main>
    </div>
  );
}
