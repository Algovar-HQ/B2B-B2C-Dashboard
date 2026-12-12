"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronRight,
  ChevronsUpDown,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Store,
  UserCog,
} from "lucide-react";
import {
  adminNavGroups,
  sellerNavGroups,
  type NavGroup,
  type NavItem,
} from "@/config/navigation";
import { useAdminProfile } from "@/features/admin-profile/hooks/use-admin-profile";
import { useCurrentUser, useLogout } from "@/features/auth/hooks/use-auth";
import {
  canAccessPortal,
  hasAllPermissions,
  hasAnyRole,
} from "@/lib/auth/permissions";
import { env } from "@/lib/env";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/layout/theme-toggle";

interface DashboardShellProps {
  portal: "admin" | "seller";
  children: React.ReactNode;
}

function resolveAvatarUrl(avatarUrl: string | null | undefined): string | undefined {
  if (!avatarUrl) return undefined;
  if (avatarUrl.startsWith("http://") || avatarUrl.startsWith("https://")) {
    return avatarUrl;
  }
  try {
    const apiOrigin = new URL(env.NEXT_PUBLIC_API_URL).origin;
    return `${apiOrigin}${avatarUrl.startsWith("/") ? "" : "/"}${avatarUrl}`;
  } catch {
    return avatarUrl;
  }
}

function resolvePageLabel(pathname: string, navGroups: NavGroup[]): string {
  if (pathname === "/admin/profile") return "Profile Settings";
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

function isNavItemAllowed(
  item: NavItem,
  roles: readonly string[] | undefined,
  permissions: readonly string[] | undefined,
): boolean {
  if (item.roles && item.roles.length > 0 && !hasAnyRole(roles, item.roles)) {
    return false;
  }
  if (
    item.permissions &&
    item.permissions.length > 0 &&
    !hasAllPermissions(permissions, item.permissions)
  ) {
    return false;
  }
  return true;
}

function isRouteAllowed(
  pathname: string,
  navGroups: NavGroup[],
  roles: readonly string[] | undefined,
  permissions: readonly string[] | undefined,
): boolean {
  for (const group of navGroups) {
    for (const item of group.items) {
      const isRoot = item.href === "/admin" || item.href === "/seller";
      const matches = isRoot
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(`${item.href}/`);
      if (matches) {
        return isNavItemAllowed(item, roles, permissions);
      }
    }
  }
  return true;
}

function getInitials(
  fullName: string | null | undefined,
  email: string | null | undefined,
  fallback: string,
): string {
  const source = fullName?.trim() || email?.trim();
  if (!source) return fallback;
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function SidebarContent({
  portal,
  navGroups,
  pathname,
  userRoles,
  userPermissions,
  userName,
  userEmail,
  avatarUrl,
  initials,
  onLogout,
  isLoggingOut,
  onNavigate,
}: {
  portal: "admin" | "seller";
  navGroups: NavGroup[];
  pathname: string;
  userRoles?: readonly string[];
  userPermissions?: readonly string[];
  userName: string;
  userEmail: string | null;
  avatarUrl?: string;
  initials: string;
  onLogout: () => void;
  isLoggingOut: boolean;
  onNavigate?: () => void;
}) {
  const isAdmin = portal === "admin";
  const PortalIcon = isAdmin ? ShieldCheck : Store;
  const profileSettingsHref = isAdmin ? "/admin/profile" : "/seller/settings";

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="p-3">
        <div className="flex items-center gap-2.5 rounded-md border border-sidebar-border bg-card px-2.5 py-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-success/15 text-success">
            <PortalIcon className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-foreground">
              {isAdmin ? "Platform Admin" : "Seller Storefront"}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {isAdmin ? "Restricted Admin Portal" : "B2B & B2C Workspace"}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-1">
        {navGroups.map((group, index) => {
          const visibleItems = group.items.filter((item) =>
            isNavItemAllowed(item, userRoles, userPermissions),
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.label} className="space-y-1">
              {index > 0 ? <Separator className="my-2" /> : null}
              <p className="px-2.5 pb-0.5 text-[11px] font-medium tracking-wide text-muted-foreground">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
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
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center justify-between gap-2 rounded-md border border-sidebar-border bg-card px-2.5 py-2 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Avatar className="size-8 shrink-0 rounded-md border border-border">
                  <AvatarImage src={avatarUrl} alt={userName} />
                  <AvatarFallback className="rounded-md bg-accent text-xs font-semibold text-accent-foreground">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-foreground">
                    {userName}
                  </p>
                  {userEmail ? (
                    <p className="truncate text-[11px] text-muted-foreground">
                      {userEmail}
                    </p>
                  ) : null}
                </div>
              </div>
              <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent side="top" align="start" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-0.5">
                <p className="truncate text-xs font-medium text-foreground">
                  {userName}
                </p>
                {userEmail ? (
                  <p className="truncate text-[11px] text-muted-foreground">
                    {userEmail}
                  </p>
                ) : null}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link
                href={profileSettingsHref}
                onClick={onNavigate}
                className="cursor-pointer"
              >
                <UserCog className="size-4" />
                <span>Profile Settings</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              disabled={isLoggingOut}
              onSelect={(e) => {
                e.preventDefault();
                onLogout();
              }}
              className="cursor-pointer"
            >
              <LogOut className="size-4" />
              <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export function DashboardShell({ portal, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const navGroups: NavGroup[] =
    portal === "admin" ? adminNavGroups : sellerNavGroups;

  const currentUserQuery = useCurrentUser(true);
  const logoutMutation = useLogout();
  const user = currentUserQuery.data;

  const portalRoleAllowed = Boolean(user && canAccessPortal(portal, user.roles));
  const isAdmin = portal === "admin";
  const adminProfileQuery = useAdminProfile();
  const adminStaffVerified =
    !isAdmin ||
    (portalRoleAllowed &&
      adminProfileQuery.data?.staff_status === "active");

  const routeAllowed = user
    ? isRouteAllowed(pathname, navGroups, user.roles, user.permissions)
    : false;

  const isCheckingAuth =
    currentUserQuery.isLoading ||
    (isAdmin && portalRoleAllowed && adminProfileQuery.isLoading);

  React.useEffect(() => {
    if (currentUserQuery.isLoading) return;

    if (currentUserQuery.isError || !user) {
      router.replace(isAdmin ? "/admin/login" : "/seller/login");
      return;
    }

    if (!portalRoleAllowed) {
      router.replace(`/unauthorized?portal=${portal}`);
      return;
    }

    if (
      isAdmin &&
      !adminProfileQuery.isLoading &&
      (adminProfileQuery.isError ||
        adminProfileQuery.data?.staff_status !== "active")
    ) {
      router.replace(`/unauthorized?portal=${portal}`);
      return;
    }

    if (!routeAllowed) {
      router.replace(`/unauthorized?portal=${portal}`);
    }
  }, [
    adminProfileQuery.data?.staff_status,
    adminProfileQuery.isError,
    adminProfileQuery.isLoading,
    currentUserQuery.isError,
    currentUserQuery.isLoading,
    isAdmin,
    portal,
    portalRoleAllowed,
    routeAllowed,
    router,
    user,
  ]);

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    router.replace(isAdmin ? "/admin/login" : "/seller/login");
  };

  if (
    isCheckingAuth ||
    !user ||
    !portalRoleAllowed ||
    !adminStaffVerified ||
    !routeAllowed
  ) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background p-6">
        <div className="w-full max-w-md space-y-3">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-32 w-full rounded-md" />
        </div>
      </div>
    );
  }

  const workspaceLabel = isAdmin ? "Platform Admin" : "Seller Storefront";
  const currentPageLabel = resolvePageLabel(pathname, navGroups);
  const userName = user.full_name || user.email || (isAdmin ? "Admin" : "Seller");
  const initials = getInitials(
    user.full_name,
    user.email,
    isAdmin ? "AD" : "SL",
  );
  const avatarUrl = resolveAvatarUrl(user.avatar_url);

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <aside className="hidden w-60 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            portal={portal}
            navGroups={navGroups}
            pathname={pathname}
            userRoles={user.roles}
            userPermissions={user.permissions}
            userName={userName}
            userEmail={user.email}
            avatarUrl={avatarUrl}
            initials={initials}
            onLogout={handleLogout}
            isLoggingOut={logoutMutation.isPending}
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
                  userRoles={user.roles}
                  userPermissions={user.permissions}
                  userName={userName}
                  userEmail={user.email}
                  avatarUrl={avatarUrl}
                  initials={initials}
                  onLogout={handleLogout}
                  isLoggingOut={logoutMutation.isPending}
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
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <div className="mx-auto w-full max-w-7xl space-y-5">{children}</div>
        </main>
      </div>
    </div>
  );
}
