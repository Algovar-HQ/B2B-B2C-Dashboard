import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SellerRegisterForm } from "@/features/auth/components/seller-register-form";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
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

      <main className="flex flex-1 items-center justify-center p-4 sm:p-6">
        <SellerRegisterForm />
      </main>
    </div>
  );
}
