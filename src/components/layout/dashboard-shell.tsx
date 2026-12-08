"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  Bell,
  ChevronRight,
  ChevronsUpDown,
  Menu,
  Search,
  ShieldCheck,
  Store,
} from "lucide-react";
import {
  adminNavGroups,
  sellerNavGroups,
  type NavGroup,
} from "@/config/navigation";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

function resolvePageLabel(pathname: string, navGroups: NavGroup[]): string {
  for (const group of navGroups) {
    for (const item of group.items) {
      if (pathname === item.href) return item.title;
    }
  }
  const segment = pathname.split("/").filter(Boolean).at(-1);
  if (!segment) return "Dashboard";
  return segment
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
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
  const PortalIcon = isAdmin ? ShieldCheck : Store;

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Workspace Header Card matching clean SaaS sidebar pattern */}
      <div className="p-3">
        <div className="flex items-center justify-between gap-2 rounded-md border border-sidebar-border bg-card px-2.5 py-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-success/15 text-success">
              <PortalIcon className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-foreground">
                {isAdmin ? "Platform Admin" : "Seller Storefront"}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {isAdmin ? "Super Admin Plan" : "B2B & B2C Workspace"}
              </p>
            </div>
          </div>
          <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
        </div>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-1">
        {navGroups.map((group, index) => (
          <div key={group.label} className="space-y-1">
            {index > 0 ? <Separator className="my-2" /> : null}
            <p className="px-2.5 pb-0.5 text-[11px] font-medium tracking-wide text-muted-foreground">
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
                      "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors",
                      active
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/80 hover:bg-muted hover:text-foreground",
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
          className="flex items-center justify-between rounded-md border border-sidebar-border bg-card px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <span>Switch to {isAdmin ? "Seller Portal" : "Super Admin"}</span>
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

  const workspaceLabel =
    portal === "admin" ? "Platform Admin" : "Seller Storefront";
  const currentPageLabel = resolvePageLabel(pathname, navGroups);

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <aside className="hidden w-60 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            portal={portal}
            navGroups={navGroups}
            pathname={pathname}
          />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-card px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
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
              <SheetContent side="left" className="w-60 p-0">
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

            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs"
            >
              <span className="hidden text-muted-foreground sm:inline">
                {workspaceLabel}
              </span>
              <ChevronRight className="hidden size-3.5 text-muted-foreground sm:inline" />
              <span className="font-medium text-foreground">
                {currentPageLabel}
              </span>
            </nav>
          </div>

          <div className="hidden max-w-sm flex-1 md:flex">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute top-2.5 left-3 size-3.5 text-muted-foreground" />
              <Input
                type="search"
                readOnly
                placeholder="Search users, sellers, documents..."
                className="h-8 rounded-md border-border bg-background pr-12 pl-8 text-xs"
              />
              <kbd className="pointer-events-none absolute top-1.5 right-2 rounded-sm border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                ⌘K
              </kbd>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Notifications"
              className="rounded-md"
            >
              <Bell className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              asChild
              className="hidden rounded-md sm:inline-flex"
            >
              <Link href="/login">Sign In</Link>
            </Button>
            <Avatar className="size-8 rounded-md border border-border">
              <AvatarFallback className="rounded-md bg-accent text-xs font-semibold text-accent-foreground">
                {portal === "admin" ? "SA" : "SL"}
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <div className="mx-auto w-full max-w-7xl space-y-5">{children}</div>
        </main>
      </div>
    </div>
  );
}
