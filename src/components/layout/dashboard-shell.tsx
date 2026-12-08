"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, Menu, Shield, Store } from "lucide-react";
import {
  adminNavGroups,
  sellerNavGroups,
  type NavGroup,
} from "@/config/navigation";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/layout/theme-toggle";

interface DashboardShellProps {
  portal: "admin" | "seller";
  children: React.ReactNode;
}

function SidebarContent({
  portal,
  navGroups,
  pathname,
  onNavigate,
}: {
  portal: "admin" | "seller";
  navGroups: NavGroup[];
  pathname: string;
  onNavigate?: () => void;
}) {
  const isAdmin = portal === "admin";
  const PortalIcon = isAdmin ? Shield : Store;

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-14 items-center gap-2.5 border-b border-sidebar-border px-4">
        <div className="flex size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
          <PortalIcon className="size-4" />
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold tracking-tight">
            B2B &amp; B2C Suite
          </span>
          <span className="text-[11px] text-muted-foreground">
            {isAdmin ? "Super Admin Console" : "Seller Workspace"}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-2.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isRoot =
                  item.href === "/admin" || item.href === "/seller";
                const active = isRoot
                  ? pathname === item.href
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        active
                          ? "text-sidebar-primary"
                          : "text-muted-foreground",
                      )}
                    />
                    <span className="truncate">{item.title}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <Link
          href={isAdmin ? "/seller" : "/admin"}
          onClick={onNavigate}
          className="flex items-center justify-between rounded-md border border-sidebar-border bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-accent"
        >
          <span>Switch to {isAdmin ? "Seller Portal" : "Admin Console"}</span>
          <ArrowLeftRight className="size-3.5 text-muted-foreground" />
        </Link>
      </div>
    </div>
  );
}

export function DashboardShell({ portal, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const navGroups: NavGroup[] =
    portal === "admin" ? adminNavGroups : sellerNavGroups;

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            portal={portal}
            navGroups={navGroups}
            pathname={pathname}
          />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 backdrop-blur-xs lg:px-6">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon-sm"
                  className="rounded-md lg:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>Dashboard Navigation</SheetTitle>
                </SheetHeader>
                <SidebarContent
                  portal={portal}
                  navGroups={navGroups}
                  pathname={pathname}
                  onNavigate={() => setMobileOpen(false)}
                />
              </SheetContent>
            </Sheet>

            <Badge variant="info" className="rounded-sm">
              {portal === "admin" ? "Super Admin" : "Seller"}
            </Badge>
            <Separator orientation="vertical" className="hidden h-4 sm:block" />
            <span className="hidden text-xs text-muted-foreground sm:inline">
              API Contract: snake_case · /api/v1
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild className="rounded-md">
              <Link href="/login">Sign In</Link>
            </Button>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <div className="mx-auto w-full max-w-7xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
