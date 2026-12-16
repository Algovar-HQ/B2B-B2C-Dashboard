"use client";

import * as React from "react";
import {
  Banknote,
  RefreshCw,
  Save,
  Shield,
  ShoppingCart,
  Sliders,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { QueueErrorBanner } from "@/components/common/admin-queue-controls";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PlatformSettingKey } from "@/features/admin-settings/api/admin-settings.api";
import {
  useAdminSettings,
  useUpsertAdminSetting,
} from "@/features/admin-settings/hooks/use-admin-settings";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { ApiError } from "@/lib/api/errors";
import { hasAllPermissions } from "@/lib/auth/permissions";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  if (err instanceof Error) return err.message;
  return "Request failed. Please try again.";
}

export function PlatformSettingsView() {
  const { data: currentUser } = useCurrentUser();
  const canWrite = hasAllPermissions(currentUser?.permissions, ["roles:write"]);

  const settingsQuery = useAdminSettings(true);
  const upsertMutation = useUpsertAdminSetting();

  const [drafts, setDrafts] = React.useState<
    Partial<Record<PlatformSettingKey, Record<string, unknown>>>
  >({});
  const [errorText, setErrorText] = React.useState<string | null>(null);

  const settingsMap = React.useMemo(() => {
    const map = new Map<PlatformSettingKey, Record<string, unknown>>();
    for (const item of settingsQuery.data ?? []) {
      map.set(item.key, item.value);
    }
    return map;
  }, [settingsQuery.data]);

  const getValue = <T extends Record<string, unknown>>(
    key: PlatformSettingKey,
    fallback: T,
  ): T => {
    return (drafts[key] ?? settingsMap.get(key) ?? fallback) as T;
  };

  const setField = (
    key: PlatformSettingKey,
    fallback: Record<string, unknown>,
    field: string,
    val: unknown,
  ) => {
    const base = drafts[key] ?? settingsMap.get(key) ?? fallback;
    setDrafts((prev) => ({
      ...prev,
      [key]: { ...base, [field]: val },
    }));
  };

  const saveGroup = async (
    key: PlatformSettingKey,
    value: Record<string, unknown>,
    label: string,
  ) => {
    setErrorText(null);
    try {
      await upsertMutation.mutateAsync({ key, value });
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      toast.success(`${label} settings saved.`);
    } catch (err) {
      setErrorText(formatError(err));
    }
  };

  const general = getValue("site.general", {
    platform_name: "Global B2B & B2C Marketplace",
    support_email: "support@marketplace.local",
    support_phone: "+1 555 010 0000",
    logo_url: null as string | null,
    favicon_url: null as string | null,
  });

  const checkout = getValue("commerce.checkout", {
    unpaid_order_cancel_ttl_minutes: 60,
    default_b2b_quote_validity_days: 14,
    b2c_max_cart_items: 50,
    guest_checkout_enabled: false,
  });

  const settlement = getValue("finance.settlement", {
    default_commission_rate_pct: 5,
    payout_hold_days: 7,
    minimum_payout_threshold: 50,
    settlement_currency_code: "USD",
  });

  const security = getValue("security.policy", {
    max_failed_login_attempts: 5,
    lockout_duration_minutes: 15,
    require_mfa_for_staff: false,
  });

  const maintenance = getValue("system.maintenance", {
    maintenance_mode: false,
    maintenance_message:
      "Scheduled maintenance in progress. Please check back shortly.",
  });

  if (settingsQuery.isLoading) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Platform Settings"
          description="Configure global platform metadata, localization, checkout, settlement, security, and maintenance."
        />
        <Skeleton className="h-72 w-full rounded-md" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Platform Settings"
        description="Configure global platform metadata, localization, checkout, settlement, security, and maintenance."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-md text-xs"
            onClick={() => void settingsQuery.refetch()}
            disabled={settingsQuery.isFetching}
          >
            <RefreshCw
              className={`size-3.5 ${settingsQuery.isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        }
      />

      {settingsQuery.isError ? (
        <QueueErrorBanner
          error={settingsQuery.error}
          onRetry={() => void settingsQuery.refetch()}
        />
      ) : null}

      {errorText ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
          {errorText}
        </div>
      ) : null}

      <Tabs
        defaultValue="general"
        orientation="vertical"
        className="grid gap-4 lg:grid-cols-12 lg:items-start"
      >
        <Card className="rounded-md border-border bg-card p-2 shadow-none lg:col-span-3">
          <TabsList className="flex h-auto w-full flex-col items-stretch gap-1 bg-transparent p-0">
            <TabsTrigger
              value="general"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Sliders className="size-3.5" />
              General
            </TabsTrigger>
            <TabsTrigger
              value="checkout"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <ShoppingCart className="size-3.5" />
              Checkout & B2B
            </TabsTrigger>
            <TabsTrigger
              value="settlement"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Banknote className="size-3.5" />
              Finance
            </TabsTrigger>
            <TabsTrigger
              value="security"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Shield className="size-3.5" />
              Security
            </TabsTrigger>
            <TabsTrigger
              value="maintenance"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Wrench className="size-3.5" />
              Maintenance
            </TabsTrigger>
          </TabsList>
        </Card>

        <div className="lg:col-span-9">
          <TabsContent value="general" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="text-sm font-semibold">
                  General & Branding
                </CardTitle>
                <CardDescription className="text-xs">
                  Platform display name, support contact details, and branding URLs.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void saveGroup("site.general", general, "General");
                }}
                className="grid gap-4 sm:grid-cols-2"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="platform-name">Platform Name</Label>
                  <Input
                    id="platform-name"
                    value={String(general.platform_name ?? "")}
                    disabled={!canWrite}
                    onChange={(e) =>
                      setField(
                        "site.general",
                        general,
                        "platform_name",
                        e.target.value,
                      )
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="support-email">Support Email</Label>
                  <Input
                    id="support-email"
                    type="email"
                    value={String(general.support_email ?? "")}
                    disabled={!canWrite}
                    onChange={(e) =>
                      setField(
                        "site.general",
                        general,
                        "support_email",
                        e.target.value,
                      )
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="support-phone">Support Phone</Label>
                  <Input
                    id="support-phone"
                    value={String(general.support_phone ?? "")}
                    disabled={!canWrite}
                    onChange={(e) =>
                      setField(
                        "site.general",
                        general,
                        "support_phone",
                        e.target.value,
                      )
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="logo-url">Logo URL (Optional)</Label>
                  <Input
                    id="logo-url"
                    value={String(general.logo_url ?? "")}
                    disabled={!canWrite}
                    placeholder="https://cdn.example.com/logo.png"
                    onChange={(e) =>
                      setField(
                        "site.general",
                        general,
                        "logo_url",
                        e.target.value.trim() || null,
                      )
                    }
                  />
                </div>
                {canWrite ? (
                  <div className="flex justify-end sm:col-span-2">
                    <Button type="submit" loading={upsertMutation.isPending}>
                      {!upsertMutation.isPending ? (
                        <Save className="size-3.5" />
                      ) : null}
                      Save General
                    </Button>
                  </div>
                ) : null}
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="checkout" className="mt-0">
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm font-semibold">
                Checkout & B2B Rules
              </CardTitle>
              <CardDescription className="text-xs">
                Unpaid order auto-cancel TTL, B2B quote validity, and cart limits.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void saveGroup(
                    "commerce.checkout",
                    checkout,
                    "Checkout & B2B",
                  );
                }}
                className="grid gap-4 sm:grid-cols-2"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="unpaid-ttl">
                    Unpaid Order Auto-Cancel (minutes)
                  </Label>
                  <Input
                    id="unpaid-ttl"
                    type="number"
                    min={5}
                    max={10080}
                    value={Number(checkout.unpaid_order_cancel_ttl_minutes ?? 60)}
                    disabled={!canWrite}
                    onChange={(e) =>
                      setField(
                        "commerce.checkout",
                        checkout,
                        "unpaid_order_cancel_ttl_minutes",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="quote-validity">
                    Default B2B Quote Validity (days)
                  </Label>
                  <Input
                    id="quote-validity"
                    type="number"
                    min={1}
                    max={180}
                    value={Number(checkout.default_b2b_quote_validity_days ?? 14)}
                    disabled={!canWrite}
                    onChange={(e) =>
                      setField(
                        "commerce.checkout",
                        checkout,
                        "default_b2b_quote_validity_days",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="max-cart">B2C Max Cart Line Items</Label>
                  <Input
                    id="max-cart"
                    type="number"
                    min={1}
                    max={500}
                    value={Number(checkout.b2c_max_cart_items ?? 50)}
                    disabled={!canWrite}
                    onChange={(e) =>
                      setField(
                        "commerce.checkout",
                        checkout,
                        "b2c_max_cart_items",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
                <div className="flex items-center gap-2.5 pt-6">
                  <Checkbox
                    id="guest-checkout"
                    checked={Boolean(checkout.guest_checkout_enabled)}
                    disabled={!canWrite}
                    onCheckedChange={(value) =>
                      setField(
                        "commerce.checkout",
                        checkout,
                        "guest_checkout_enabled",
                        value === true,
                      )
                    }
                  />
                  <Label htmlFor="guest-checkout">
                    Enable Guest B2C Checkout
                  </Label>
                </div>
                {canWrite ? (
                  <div className="flex justify-end sm:col-span-2">
                    <Button type="submit" loading={upsertMutation.isPending}>
                      {!upsertMutation.isPending ? (
                        <Save className="size-3.5" />
                      ) : null}
                      Save Checkout Rules
                    </Button>
                  </div>
                ) : null}
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settlement" className="mt-0">
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm font-semibold">
                Finance & Settlement
              </CardTitle>
              <CardDescription className="text-xs">
                Platform commission rate, seller payout hold days, and minimum payout threshold.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void saveGroup(
                    "finance.settlement",
                    settlement,
                    "Finance & Settlement",
                  );
                }}
                className="grid gap-4 sm:grid-cols-2"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="commission-rate">
                    Default Commission Rate (%)
                  </Label>
                  <Input
                    id="commission-rate"
                    type="number"
                    step="0.1"
                    min={0}
                    max={50}
                    value={Number(settlement.default_commission_rate_pct ?? 5)}
                    disabled={!canWrite}
                    onChange={(e) =>
                      setField(
                        "finance.settlement",
                        settlement,
                        "default_commission_rate_pct",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="payout-hold">Payout Hold Days</Label>
                  <Input
                    id="payout-hold"
                    type="number"
                    min={0}
                    max={90}
                    value={Number(settlement.payout_hold_days ?? 7)}
                    disabled={!canWrite}
                    onChange={(e) =>
                      setField(
                        "finance.settlement",
                        settlement,
                        "payout_hold_days",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="min-payout">Minimum Payout Threshold</Label>
                  <Input
                    id="min-payout"
                    type="number"
                    step="0.01"
                    min={0}
                    value={Number(settlement.minimum_payout_threshold ?? 50)}
                    disabled={!canWrite}
                    onChange={(e) =>
                      setField(
                        "finance.settlement",
                        settlement,
                        "minimum_payout_threshold",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="settlement-currency">
                    Settlement Currency (ISO 4217)
                  </Label>
                  <Input
                    id="settlement-currency"
                    maxLength={3}
                    value={String(settlement.settlement_currency_code ?? "USD")}
                    disabled={!canWrite}
                    onChange={(e) =>
                      setField(
                        "finance.settlement",
                        settlement,
                        "settlement_currency_code",
                        e.target.value.toUpperCase(),
                      )
                    }
                  />
                </div>
                {canWrite ? (
                  <div className="flex justify-end sm:col-span-2">
                    <Button type="submit" loading={upsertMutation.isPending}>
                      {!upsertMutation.isPending ? (
                        <Save className="size-3.5" />
                      ) : null}
                      Save Finance
                    </Button>
                  </div>
                ) : null}
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-0">
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm font-semibold">
                Security Policy
              </CardTitle>
              <CardDescription className="text-xs">
                Login brute-force lockout thresholds and staff MFA enforcement.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void saveGroup(
                    "security.policy",
                    security,
                    "Security Policy",
                  );
                }}
                className="grid gap-4 sm:grid-cols-2"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="max-failed">Max Failed Login Attempts</Label>
                  <Input
                    id="max-failed"
                    type="number"
                    min={3}
                    max={20}
                    value={Number(security.max_failed_login_attempts ?? 5)}
                    disabled={!canWrite}
                    onChange={(e) =>
                      setField(
                        "security.policy",
                        security,
                        "max_failed_login_attempts",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lockout-mins">
                    Lockout Duration (minutes)
                  </Label>
                  <Input
                    id="lockout-mins"
                    type="number"
                    min={1}
                    max={1440}
                    value={Number(security.lockout_duration_minutes ?? 15)}
                    disabled={!canWrite}
                    onChange={(e) =>
                      setField(
                        "security.policy",
                        security,
                        "lockout_duration_minutes",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
                <div className="flex items-center gap-2.5 sm:col-span-2">
                  <Checkbox
                    id="require-staff-mfa"
                    checked={Boolean(security.require_mfa_for_staff)}
                    disabled={!canWrite}
                    onCheckedChange={(value) =>
                      setField(
                        "security.policy",
                        security,
                        "require_mfa_for_staff",
                        value === true,
                      )
                    }
                  />
                  <Label htmlFor="require-staff-mfa">
                    Require TOTP MFA for All Platform Staff
                  </Label>
                </div>
                {canWrite ? (
                  <div className="flex justify-end sm:col-span-2">
                    <Button type="submit" loading={upsertMutation.isPending}>
                      {!upsertMutation.isPending ? (
                        <Save className="size-3.5" />
                      ) : null}
                      Save Security Policy
                    </Button>
                  </div>
                ) : null}
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance" className="mt-0">
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm font-semibold">
                Maintenance Mode
              </CardTitle>
              <CardDescription className="text-xs">
                Toggle global maintenance mode and customize the public status notice.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void saveGroup(
                    "system.maintenance",
                    maintenance,
                    "Maintenance",
                  );
                }}
                className="space-y-4"
              >
                <div className="flex items-center gap-2.5">
                  <Checkbox
                    id="maintenance-mode"
                    checked={Boolean(maintenance.maintenance_mode)}
                    disabled={!canWrite}
                    onCheckedChange={(value) =>
                      setField(
                        "system.maintenance",
                        maintenance,
                        "maintenance_mode",
                        value === true,
                      )
                    }
                  />
                  <Label htmlFor="maintenance-mode">
                    Enable Platform Maintenance Mode
                  </Label>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="maintenance-msg">Maintenance Message</Label>
                  <Input
                    id="maintenance-msg"
                    value={String(maintenance.maintenance_message ?? "")}
                    disabled={!canWrite}
                    onChange={(e) =>
                      setField(
                        "system.maintenance",
                        maintenance,
                        "maintenance_message",
                        e.target.value,
                      )
                    }
                  />
                </div>
                {canWrite ? (
                  <div className="flex justify-end">
                    <Button type="submit" loading={upsertMutation.isPending}>
                      {!upsertMutation.isPending ? (
                        <Save className="size-3.5" />
                      ) : null}
                      Save Maintenance
                    </Button>
                  </div>
                ) : null}
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
