"use client";

import * as React from "react";
import Link from "next/link";
import { FileText, Globe, Loader2, Save, ShieldCheck, Store } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SellerPoliciesPanel } from "@/features/sellers/components/seller-policies-panel";
import { SellerTaxRegistrationsPanel } from "@/features/sellers/components/seller-tax-registrations-panel";
import {
  useMySellerQuery,
  useUpdateSellerMutation,
} from "@/features/sellers/api/sellers.api";
import { updateSellerSchema } from "@/features/sellers/schemas/sellers.schema";
import {
  COUNTRY_OPTIONS,
  getCurrencyCodeOptions,
  getLanguageCodeOptions,
  getTimezoneOptions,
} from "@/lib/data/intl-options";

interface ProfileFormState {
  legal_name: string;
  store_name: string;
  store_slug: string;
  tax_id: string;
  vat_number: string;
  trade_license_number: string;
  email: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  region: string;
  postal_code: string;
  country_code: string;
  default_currency_code: string;
  default_locale: string;
  timezone: string;
  description: string;
  b2b_min_order_value: string;
  b2b_min_order_currency_code: string;
}

export function SellerProfileView() {
  const mySellerQuery = useMySellerQuery();
  const seller = mySellerQuery.data;
  const updateMutation = useUpdateSellerMutation(seller?.id);
  const canEdit = seller?.my_role === "seller_owner";

  const currencyOptions = React.useMemo(() => getCurrencyCodeOptions(), []);
  const localeOptions = React.useMemo(() => getLanguageCodeOptions(), []);
  const timezoneOptions = React.useMemo(() => getTimezoneOptions(), []);

  const [draft, setDraft] = React.useState<Partial<ProfileFormState>>({});

  const form: ProfileFormState | null = React.useMemo(() => {
    if (!seller) return null;
    return {
      legal_name: draft.legal_name ?? seller.legal_name,
      store_name: draft.store_name ?? seller.store_name,
      store_slug: draft.store_slug ?? seller.store_slug,
      tax_id: draft.tax_id ?? (seller.tax_id ?? ""),
      vat_number: draft.vat_number ?? (seller.vat_number ?? ""),
      trade_license_number:
        draft.trade_license_number ?? (seller.trade_license_number ?? ""),
      email: draft.email ?? (seller.email ?? ""),
      phone: draft.phone ?? (seller.phone ?? ""),
      address_line1: draft.address_line1 ?? (seller.address_line1 ?? ""),
      address_line2: draft.address_line2 ?? (seller.address_line2 ?? ""),
      city: draft.city ?? (seller.city ?? ""),
      region: draft.region ?? (seller.region ?? ""),
      postal_code: draft.postal_code ?? (seller.postal_code ?? ""),
      country_code: draft.country_code ?? seller.country_code,
      default_currency_code:
        draft.default_currency_code ?? seller.default_currency_code,
      default_locale: draft.default_locale ?? (seller.default_locale ?? "en"),
      timezone: draft.timezone ?? (seller.timezone ?? ""),
      description: draft.description ?? (seller.description ?? ""),
      b2b_min_order_value:
        draft.b2b_min_order_value ?? seller.b2b_min_order_value,
      b2b_min_order_currency_code:
        draft.b2b_min_order_currency_code ?? seller.b2b_min_order_currency_code,
    };
  }, [seller, draft]);

  const setField = <K extends keyof ProfileFormState>(
    key: K,
    value: ProfileFormState[K],
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const parsed = updateSellerSchema.safeParse({
      ...form,
      tax_id: form.tax_id.trim() === "" ? null : form.tax_id,
      vat_number: form.vat_number.trim() === "" ? null : form.vat_number,
      trade_license_number:
        form.trade_license_number.trim() === "" ? null : form.trade_license_number,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid profile data.");
      return;
    }

    try {
      await updateMutation.mutateAsync(parsed.data);
      toast.success("Store profile updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update store profile.");
    }
  };

  if (mySellerQuery.isLoading || (seller && !form)) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading store profile...
      </div>
    );
  }

  if (!seller || !form) {
    return (
      <Card className="rounded-md border-border bg-card shadow-none">
        <CardHeader>
          <CardTitle className="text-base">No Seller Store Found</CardTitle>
          <CardDescription className="text-xs">
            Complete store onboarding before managing your store profile.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="sm" className="rounded-md text-xs">
            <Link href="/seller/onboarding">
              <Store className="mr-1.5 size-3.5" />
              Go to Store Onboarding
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Profile, Policies & Tax"
        description="Manage your store identity, versioned store policies, and country tax registrations."
        actions={<StatusBadge status={seller.verification_status} />}
      />

      <Tabs
        defaultValue="profile"
        orientation="vertical"
        className="grid gap-4 lg:grid-cols-12 lg:items-start"
      >
        <Card className="rounded-md border-border bg-card p-2 shadow-none lg:col-span-3">
          <TabsList className="flex h-auto w-full flex-col items-stretch gap-1 bg-transparent p-0">
            <TabsTrigger
              value="profile"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <ShieldCheck className="size-3.5" />
              Store Profile
            </TabsTrigger>
            <TabsTrigger
              value="policies"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <FileText className="size-3.5" />
              Store Policies
            </TabsTrigger>
            <TabsTrigger
              value="tax"
              className="justify-start gap-2.5 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Globe className="size-3.5" />
              Tax Registrations
            </TabsTrigger>
          </TabsList>
        </Card>

        <div className="min-w-0 lg:col-span-9">
          <TabsContent value="profile" className="mt-0">
            <form onSubmit={handleSubmit} className="space-y-4">
        <Card className="rounded-md border-border bg-card py-0 shadow-none">
          <CardHeader className="border-b border-border px-4 py-3">
            <CardTitle className="text-sm font-semibold">
              Business &amp; Contact Information
            </CardTitle>
            <CardDescription className="text-xs">
              {canEdit
                ? "Only the store owner can update profile settings."
                : "Read-only view. Only the store owner can modify these fields."}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="legal_name">Legal Name</Label>
              <Input
                id="legal_name"
                disabled={!canEdit}
                value={form.legal_name}
                onChange={(e) => setField("legal_name", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="store_name">Store Name</Label>
              <Input
                id="store_name"
                disabled={!canEdit}
                value={form.store_name}
                onChange={(e) => setField("store_name", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="store_slug">Store Slug</Label>
              <Input
                id="store_slug"
                disabled={!canEdit}
                value={form.store_slug}
                onChange={(e) => setField("store_slug", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tax_id">Tax ID</Label>
              <Input
                id="tax_id"
                disabled={!canEdit}
                value={form.tax_id}
                onChange={(e) => setField("tax_id", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="vat_number">VAT Number</Label>
              <Input
                id="vat_number"
                disabled={!canEdit}
                value={form.vat_number}
                onChange={(e) => setField("vat_number", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="trade_license_number">Trade License Number</Label>
              <Input
                id="trade_license_number"
                disabled={!canEdit}
                value={form.trade_license_number}
                onChange={(e) => setField("trade_license_number", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                disabled={!canEdit}
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                disabled={!canEdit}
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                rows={3}
                disabled={!canEdit}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-md border-border bg-card py-0 shadow-none">
          <CardHeader className="border-b border-border px-4 py-3">
            <CardTitle className="text-sm font-semibold">
              Location, Currency &amp; B2B Defaults
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Country</Label>
              <SearchableSelect
                value={form.country_code}
                onValueChange={(val) => setField("country_code", val)}
                options={COUNTRY_OPTIONS}
                disabled={!canEdit}
                placeholder="Select country"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Default Currency</Label>
              <SearchableSelect
                value={form.default_currency_code}
                onValueChange={(val) => setField("default_currency_code", val)}
                options={currencyOptions}
                disabled={!canEdit}
                placeholder="Select currency"
              />
            </div>

            <div className="space-y-1.5">
              <Label>B2B Min Order Currency</Label>
              <SearchableSelect
                value={form.b2b_min_order_currency_code}
                onValueChange={(val) =>
                  setField("b2b_min_order_currency_code", val)
                }
                options={currencyOptions}
                disabled={!canEdit}
                placeholder="Select currency"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="b2b_min_order_value">B2B Min Order Value</Label>
              <Input
                id="b2b_min_order_value"
                disabled={!canEdit}
                value={form.b2b_min_order_value}
                onChange={(e) => setField("b2b_min_order_value", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Default Locale</Label>
              <SearchableSelect
                value={form.default_locale}
                onValueChange={(val) => setField("default_locale", val)}
                options={localeOptions}
                disabled={!canEdit}
                placeholder="Select locale"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Timezone</Label>
              <SearchableSelect
                value={form.timezone}
                onValueChange={(val) => setField("timezone", val)}
                options={timezoneOptions}
                disabled={!canEdit}
                placeholder="Select timezone"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="address_line1">Address Line 1</Label>
              <Input
                id="address_line1"
                disabled={!canEdit}
                value={form.address_line1}
                onChange={(e) => setField("address_line1", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                disabled={!canEdit}
                value={form.city}
                onChange={(e) => setField("city", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="region">Region / State</Label>
              <Input
                id="region"
                disabled={!canEdit}
                value={form.region}
                onChange={(e) => setField("region", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="postal_code">Postal Code</Label>
              <Input
                id="postal_code"
                disabled={!canEdit}
                value={form.postal_code}
                onChange={(e) => setField("postal_code", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {canEdit ? (
          <div className="flex justify-end">
            <Button type="submit" loading={updateMutation.isPending}>
              <Save className="mr-2 size-4" />
              Save Store Profile
            </Button>
          </div>
        ) : null}
            </form>
          </TabsContent>

          <TabsContent value="policies" className="mt-0">
            <SellerPoliciesPanel sellerId={seller.id} canEdit={canEdit} />
          </TabsContent>

          <TabsContent value="tax" className="mt-0">
            <SellerTaxRegistrationsPanel
              sellerId={seller.id}
              defaultCountryCode={seller.country_code}
              canEdit={canEdit}
            />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
