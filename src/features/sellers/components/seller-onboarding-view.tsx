"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FileCheck2,
  Loader2,
  ShieldCheck,
  Store,
  UploadCloud,
  Users,
} from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  useCreateSellerMutation,
  useMySellerQuery,
  type CreateSellerFiles,
} from "@/features/sellers/api/sellers.api";
import { createSellerSchema } from "@/features/sellers/schemas/sellers.schema";
import {
  COUNTRY_OPTIONS,
  getCurrencyCodeOptions,
  getLanguageCodeOptions,
  getTimezoneOptions,
} from "@/lib/data/intl-options";

interface FormState {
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
  terms_accepted: boolean;
}

const INITIAL_FORM: FormState = {
  legal_name: "",
  store_name: "",
  store_slug: "",
  tax_id: "",
  vat_number: "",
  trade_license_number: "",
  email: "",
  phone: "",
  address_line1: "",
  address_line2: "",
  city: "",
  region: "",
  postal_code: "",
  country_code: "",
  default_currency_code: "",
  default_locale: "en",
  timezone: "",
  description: "",
  b2b_min_order_value: "0.00",
  b2b_min_order_currency_code: "",
  terms_accepted: false,
};

export function SellerOnboardingView() {
  const mySellerQuery = useMySellerQuery();
  const createMutation = useCreateSellerMutation();
  const [form, setForm] = React.useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [files, setFiles] = React.useState<CreateSellerFiles>({});

  const currencyOptions = React.useMemo(() => getCurrencyCodeOptions(), []);
  const localeOptions = React.useMemo(() => getLanguageCodeOptions(), []);
  const timezoneOptions = React.useMemo(() => getTimezoneOptions(), []);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createSellerSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      toast.error(parsed.error.issues[0]?.message ?? "Please fix validation errors.");
      return;
    }

    setErrors({});
    try {
      await createMutation.mutateAsync({ input: parsed.data, files });
      toast.success("Seller store created and submitted for verification.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create seller store.");
    }
  };

  if (mySellerQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading store onboarding status...
      </div>
    );
  }

  if (mySellerQuery.data) {
    const seller = mySellerQuery.data;
    return (
      <div className="space-y-6">
        <PageHeader
          title="Store Onboarding"
          description="Your seller account is already linked to an active storefront."
        />

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Store className="size-5 text-primary" />
                {seller.store_name}
              </CardTitle>
              <CardDescription>
                Legal Name: {seller.legal_name} · Slug: <code>{seller.store_slug}</code>
              </CardDescription>
            </div>
            <StatusBadge status={seller.verification_status} />
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Country</p>
                <p className="mt-1 font-medium">{seller.country_code}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Default Currency</p>
                <p className="mt-1 font-medium">{seller.default_currency_code}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">B2B Min Order</p>
                <p className="mt-1 font-medium">
                  {seller.b2b_min_order_value} {seller.b2b_min_order_currency_code}
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Your Role</p>
                <p className="mt-1 font-medium">{seller.my_role}</p>
              </div>
            </div>

            {seller.verification_status === "rejected" && seller.rejection_reason ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                <strong>Rejection reason:</strong> {seller.rejection_reason}
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline">
                <Link href="/seller/profile">
                  <ShieldCheck className="mr-2 size-4" />
                  Manage Store Profile
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/seller/verifications">
                  <FileCheck2 className="mr-2 size-4" />
                  KYC Verifications
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/seller/team">
                  <Users className="mr-2 size-4" />
                  Team &amp; Invitations
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Store Onboarding"
        description="Register your merchant or wholesale store and optionally attach initial KYC documents."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Store Identity &amp; Legal Info</CardTitle>
            <CardDescription>
              Basic legal entity and storefront details.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="legal_name">Legal Entity Name *</Label>
              <Input
                id="legal_name"
                value={form.legal_name}
                onChange={(e) => setField("legal_name", e.target.value)}
              />
              {errors.legal_name ? (
                <p className="text-xs text-destructive">{errors.legal_name}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="store_name">Storefront Name *</Label>
              <Input
                id="store_name"
                value={form.store_name}
                onChange={(e) => setField("store_name", e.target.value)}
              />
              {errors.store_name ? (
                <p className="text-xs text-destructive">{errors.store_name}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="store_slug">Store Slug (optional)</Label>
              <Input
                id="store_slug"
                placeholder="auto-generated-from-store-name"
                value={form.store_slug}
                onChange={(e) => setField("store_slug", e.target.value)}
              />
              {errors.store_slug ? (
                <p className="text-xs text-destructive">{errors.store_slug}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tax_id">Tax ID / TIN</Label>
              <Input
                id="tax_id"
                value={form.tax_id}
                onChange={(e) => setField("tax_id", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="vat_number">VAT / GST Number</Label>
              <Input
                id="vat_number"
                value={form.vat_number}
                onChange={(e) => setField("vat_number", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="trade_license_number">Trade License Number</Label>
              <Input
                id="trade_license_number"
                value={form.trade_license_number}
                onChange={(e) => setField("trade_license_number", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Store Contact Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
              />
              {errors.email ? (
                <p className="text-xs text-destructive">{errors.email}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Store Contact Phone</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="description">Store Description</Label>
              <textarea
                id="description"
                rows={3}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Internationalization &amp; B2B Minimums</CardTitle>
            <CardDescription>
              Select your operating country, storefront currency, and B2B minimum order currency.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Country *</Label>
              <SearchableSelect
                value={form.country_code}
                onValueChange={(val) => setField("country_code", val)}
                options={COUNTRY_OPTIONS}
                placeholder="Select country"
                searchPlaceholder="Search countries..."
              />
              {errors.country_code ? (
                <p className="text-xs text-destructive">{errors.country_code}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label>Default Currency *</Label>
              <SearchableSelect
                value={form.default_currency_code}
                onValueChange={(val) => {
                  setField("default_currency_code", val);
                  if (!form.b2b_min_order_currency_code) {
                    setField("b2b_min_order_currency_code", val);
                  }
                }}
                options={currencyOptions}
                placeholder="Select currency"
                searchPlaceholder="Search currencies..."
              />
              {errors.default_currency_code ? (
                <p className="text-xs text-destructive">
                  {errors.default_currency_code}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label>B2B Min Order Currency *</Label>
              <SearchableSelect
                value={form.b2b_min_order_currency_code}
                onValueChange={(val) => setField("b2b_min_order_currency_code", val)}
                options={currencyOptions}
                placeholder="Select currency"
                searchPlaceholder="Search currencies..."
              />
              {errors.b2b_min_order_currency_code ? (
                <p className="text-xs text-destructive">
                  {errors.b2b_min_order_currency_code}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="b2b_min_order_value">B2B Min Order Value</Label>
              <Input
                id="b2b_min_order_value"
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
                placeholder="Select locale"
                searchPlaceholder="Search locales..."
              />
            </div>

            <div className="space-y-1.5">
              <Label>Timezone</Label>
              <SearchableSelect
                value={form.timezone}
                onValueChange={(val) => setField("timezone", val)}
                options={timezoneOptions}
                placeholder="Select timezone"
                searchPlaceholder="Search timezones..."
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="address_line1">Address Line 1</Label>
              <Input
                id="address_line1"
                value={form.address_line1}
                onChange={(e) => setField("address_line1", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={form.city}
                onChange={(e) => setField("city", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="region">State / Region</Label>
              <Input
                id="region"
                value={form.region}
                onChange={(e) => setField("region", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="postal_code">Postal Code</Label>
              <Input
                id="postal_code"
                value={form.postal_code}
                onChange={(e) => setField("postal_code", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UploadCloud className="size-4" />
              Initial KYC Documents (Optional)
            </CardTitle>
            <CardDescription>
              You can upload PDF or image verification files now, or later in KYC Verifications.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ["trade_license", "Trade License"],
                ["tax_certificate", "Tax Certificate"],
                ["owner_id", "Owner ID / Passport"],
                ["bank_proof", "Bank Ownership Proof"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="space-y-1.5">
                <Label htmlFor={key}>{label}</Label>
                <Input
                  id={key}
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    setFiles((prev) => ({
                      ...prev,
                      [key]: e.target.files?.[0] ?? null,
                    }))
                  }
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <Checkbox
              id="terms_accepted"
              checked={form.terms_accepted}
              onCheckedChange={(checked) =>
                setField("terms_accepted", checked === true)
              }
            />
            <div className="space-y-0.5">
              <Label htmlFor="terms_accepted" className="cursor-pointer">
                I accept the Seller Terms &amp; Marketplace Compliance Policy *
              </Label>
              {errors.terms_accepted ? (
                <p className="text-xs text-destructive">{errors.terms_accepted}</p>
              ) : null}
            </div>
          </div>

          <Button type="submit" loading={createMutation.isPending}>
            <CheckCircle2 className="mr-2 size-4" />
            Create Seller Store
          </Button>
        </div>
      </form>
    </div>
  );
}
