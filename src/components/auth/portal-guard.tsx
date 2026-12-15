"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { hasAnyRole } from "@/lib/auth/permissions";
import { useAuthContext } from "@/providers/auth-provider";
import { Skeleton } from "@/components/ui/skeleton";
import type { RoleCode } from "@/types/api";

interface PortalGuardProps {
  allowedRoles: readonly RoleCode[];
  children: React.ReactNode;
}

function PortalLoadingState() {
  return (
    <div className="flex min-h-screen w-full bg-background p-6">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48 rounded-md" />
          <Skeleton className="h-8 w-32 rounded-md" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-32 rounded-md" />
          <Skeleton className="h-32 rounded-md" />
          <Skeleton className="h-32 rounded-md" />
        </div>
        <Skeleton className="h-72 w-full rounded-md" />
      </div>
    </div>
  );
}

function PortalGuardInner({ allowedRoles, children }: PortalGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isBootstrapped, isLoading } = useAuthContext();

  const authorized = user ? hasAnyRole(user.roles, allowedRoles) : false;

  React.useEffect(() => {
    if (!isBootstrapped || isLoading) return;

    if (!user) {
      const nextParam = encodeURIComponent(pathname || "/");
      router.replace(`/login?next=${nextParam}`);
      return;
    }

    if (!authorized) {
      router.replace("/unauthorized");
    }
  }, [isBootstrapped, isLoading, user, authorized, pathname, router]);

  if (!isBootstrapped || isLoading || !user || !authorized) {
    return <PortalLoadingState />;
  }

  return <>{children}</>;
}

export function PortalGuard(props: PortalGuardProps) {
  return (
    <React.Suspense fallback={<PortalLoadingState />}>
      <PortalGuardInner {...props} />
    </React.Suspense>
  );
}
