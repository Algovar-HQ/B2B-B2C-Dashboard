import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck, Store } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
        <Button variant="ghost" size="sm" asChild className="rounded-md">
          <Link href="/">
            <ArrowLeft className="size-4" />
            <span>Back to Home</span>
          </Link>
        </Button>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center p-4">
        <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
          <Card className="rounded-md">
            <CardHeader>
              <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                <ShieldCheck className="size-5" />
              </div>
              <CardTitle className="pt-2 text-lg">Admin Portal</CardTitle>
              <CardDescription className="text-xs">
                Sign in with your platform staff / super admin account.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full justify-between rounded-md">
                <Link href="/admin/login">
                  <span>Admin Sign In</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-md">
            <CardHeader>
              <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Store className="size-5" />
              </div>
              <CardTitle className="pt-2 text-lg">Seller Portal</CardTitle>
              <CardDescription className="text-xs">
                Sign in with your seller owner, manager, or staff account.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                asChild
                className="w-full justify-between rounded-md"
              >
                <Link href="/seller/login">
                  <span>Seller Sign In</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
