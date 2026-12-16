"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Store } from "lucide-react";
import { useMySeller } from "@/features/sellers/hooks/use-sellers";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function SellerOverviewStatus() {
  const { data: store, isLoading } = useMySeller();

  if (isLoading) return null;

  if (!store) {
    return (
      <Card className="rounded-md border-attention-border bg-attention py-4 shadow-none">
        <CardContent className="flex flex-col justify-between gap-3 px-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
              <AlertCircle className="size-4" />
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-foreground">
                Complete Step 2: Create your Seller Store
              </p>
              <p className="text-xs text-muted-foreground">
                Your seller account is verified, but you haven&apos;t created a
                storefront yet. Set up your store details to unlock KYC
                verification and payouts.
              </p>
            </div>
          </div>
          <Button asChild size="sm" className="shrink-0 rounded-md text-xs">
            <Link href="/seller/onboarding">
              <span>Create Store</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-md border-border bg-card py-3.5 shadow-none">
      <CardContent className="flex flex-col justify-between gap-3 px-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-success/15 text-success">
            {store.verification_status === "approved" ? (
              <CheckCircle2 className="size-4" />
            ) : (
              <Store className="size-4" />
            )}
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-foreground">
                {store.store_name}
              </p>
              <StatusBadge status={store.verification_status} />
            </div>
            <p className="text-xs text-muted-foreground">
              {store.legal_name} ·{" "}
              <span className="font-mono">/{store.store_slug}</span> · Role:{" "}
              <span className="capitalize">
                {store.my_role.replace(/_/g, " ")}
              </span>
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          asChild
          className="shrink-0 rounded-md text-xs"
        >
          <Link href="/seller/profile">Manage Store</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
