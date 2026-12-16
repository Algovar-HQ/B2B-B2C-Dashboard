"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, ShieldAlert } from "lucide-react";
import { useCurrentUser, useLogout } from "@/features/auth/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function UnauthorizedPage() {
  const router = useRouter();
  const currentUserQuery = useCurrentUser(true);
  const logoutMutation = useLogout();

  const handleSignOut = async () => {
    await logoutMutation.mutateAsync();
    router.replace("/login");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
      <Card className="w-full max-w-md rounded-md">
        <CardHeader className="space-y-2">
          <div className="flex size-10 items-center justify-center rounded-md bg-destructive/10 text-destructive">
            <ShieldAlert className="size-5" />
          </div>
          <CardTitle>Portal Access Restricted</CardTitle>
          <CardDescription>
            Admin and Seller portals are strictly separated. Your current
            account does not have the required role or permission for this
            route.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button asChild className="rounded-md">
            <Link href="/admin/login">Admin Sign In</Link>
          </Button>
          <Button variant="outline" asChild className="rounded-md">
            <Link href="/seller/login">Seller Sign In</Link>
          </Button>
          {currentUserQuery.data ? (
            <Button
              type="button"
              variant="ghost"
              disabled={logoutMutation.isPending}
              onClick={handleSignOut}
              className="rounded-md"
            >
              <LogOut className="size-3.5" />
              Sign Out
            </Button>
          ) : (
            <Button variant="ghost" asChild className="rounded-md">
              <Link href="/">Return Home</Link>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
