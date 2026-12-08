import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MfaChallengeForm } from "@/features/auth/components/mfa-challenge-form";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function MfaVerifyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
        <Button variant="ghost" size="sm" asChild className="rounded-md">
          <Link href="/login">
            <ArrowLeft className="size-4" />
            <span>Back to Sign In</span>
          </Link>
        </Button>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center p-4">
        <Suspense fallback={<Skeleton className="h-72 w-full max-w-md rounded-md" />}>
          <MfaChallengeForm />
        </Suspense>
      </main>
    </div>
  );
}
