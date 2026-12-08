import Link from "next/link";
import { ArrowRight, ShieldCheck, Store, UserPlus } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ShieldCheck className="size-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">
              B2B &amp; B2C Control Center
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild className="rounded-md">
              <Link href="/register">
                <UserPlus className="size-3.5" />
                <span>Become a Seller</span>
              </Link>
            </Button>
            <Button size="sm" asChild className="rounded-md">
              <Link href="/login">Sign In</Link>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-8 px-4 py-12 sm:px-6">
        <div className="max-w-2xl space-y-3">
          <Badge variant="info" className="rounded-sm">
            Super Admin &amp; Seller Operations Portal
          </Badge>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Unified Super Admin &amp; Seller Control Center
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Sign in with your platform or seller credentials, or register a new
            seller account to launch your store and complete KYC onboarding.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="rounded-md shadow-none">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <ShieldCheck className="size-5" />
                </div>
                <Badge variant="secondary" className="rounded-sm">
                  super_admin · platform_admin
                </Badge>
              </div>
              <CardTitle className="pt-2 text-lg">Super Admin Console</CardTitle>
              <CardDescription>
                Manage platform users, RBAC roles, staff invitations, seller
                approvals, B2B company verifications, and KYC document reviews.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full justify-between rounded-md">
                <Link href="/admin">
                  <span>Open Super Admin Console</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-md shadow-none">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Store className="size-5" />
                </div>
                <Badge variant="secondary" className="rounded-sm">
                  seller · seller_owner · manager · staff
                </Badge>
              </div>
              <CardTitle className="pt-2 text-lg">Seller Workspace</CardTitle>
              <CardDescription>
                Register as a seller, create your storefront, upload KYC
                documents, invite team members, and manage payout methods.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 sm:flex-row">
              <Button
                variant="outline"
                asChild
                className="flex-1 justify-between rounded-md"
              >
                <Link href="/seller">
                  <span>Open Seller Portal</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild className="flex-1 justify-between rounded-md">
                <Link href="/register">
                  <span>Register as Seller</span>
                  <UserPlus className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
