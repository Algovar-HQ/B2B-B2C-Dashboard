"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileUp,
  Store,
  X,
} from "lucide-react";
import { ApiError } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import { useAuthContext } from "@/providers/auth-provider";
import {
  useCreateSeller,
  useMySeller,
} from "@/features/sellers/hooks/use-sellers";
import {
  createSellerSchema,
  type SellerKycFiles,
} from "@/features/sellers/schemas/sellers.schema";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Badge } from "@/components/ui/badge";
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
import { Skeleton } from "@/components/ui/skeleton";

const KYC_FILE_FIELDS: Array<{
  key: keyof SellerKycFiles;
  label: string;
  hint: string;
}> = [
  {
    key: "trade_license",
    label: "Trade License",
    hint: "PDF, JPG, PNG, or WebP",
  },
  {
    key: "tax_certificate",
    label: "Tax Certificate (TIN)",
    hint: "PDF, JPG, PNG, or WebP",
  },
  {
    key: "owner_id",
    label: "Owner NID / Passport",
    hint: "PDF, JPG, PNG, or WebP",
  },
  {
    key: "bank_proof",
    label: "Bank / MFS Ownership Proof",
    hint: "PDF, JPG, PNG, or WebP",
  },
];

export function SellerOnboardingForm() {
  const router = useRouter();
  const { user } = useAuthContext();
  const mySellerQuery = useMySeller();
  const createSellerMutation = useCreateSeller();

  const [storeName, setStoreName] = React.useState("");
  const [legalName, setLegalName] = React.useState("");
  const [storeSlug, setStoreSlug] = React.useState("");
  const [email, setEmail] = React.useState(user?.email ?? "");
  const [phone, setPhone] = React.useState(user?.phone ?? "");
  const [description, setDescription] = React.useState("");

  const [tradeLicenseNumber, setTradeLicenseNumber] = React.useState("");
  const [taxId, setTaxId] = React.useState("");
  const [vatNumber, setVatNumber] = React.useState("");
  const [addressLine1, setAddressLine1] = React.useState("");
  const [city, setCity] = React.useState("");
  const [region, setRegion] = React.useState("");
  const [postalCode, setPostalCode] = React.useState("");
  const [countryCode, setCountryCode] = React.useState("BD");
  const [defaultCurrencyCode, setDefaultCurrencyCode] = React.useState("BDT");
  const [b2bMinOrderValue, setB2bMinOrderValue] = React.useState("0.00");
  const [termsAccepted, setTermsAccepted] = React.useState(true);

  const [files, setFiles] = React.useState<SellerKycFiles>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {},
  );

  if (mySellerQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-72 rounded-md" />
        <div className="grid gap-4 lg:grid-cols-12">
          <Skeleton className="h-96 rounded-md lg:col-span-8" />
          <Skeleton className="h-96 rounded-md lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (mySellerQuery.data) {
    const store = mySellerQuery.data;
    return (
      <div className="space-y-5">
        <PageHeader
          title="Store Onboarding"
          description="Your seller store is registered and linked to your account."
          actions={
            <Button asChild size="sm" className="rounded-md text-xs">
              <Link href="/seller">
                <span>Open Seller Dashboard</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          }
        />

        <Card className="rounded-md border-border bg-card shadow-none">
          <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-success/15 text-success">
                <CheckCircle2 className="size-5" />
              </div>
              <div className="space-y-1">
                <CardTitle className="text-lg">{store.store_name}</CardTitle>
                <CardDescription className="text-xs">
                  {store.legal_name} ·{" "}
                  <span className="font-mono">/{store.store_slug}</span>
                </CardDescription>
              </div>
            </div>
            <StatusBadge status={store.verification_status} />
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-md border border-border bg-muted/40 p-3">
                <p className="text-[11px] text-muted-foreground">Your Role</p>
                <p className="mt-0.5 text-sm font-medium capitalize">
                  {store.my_role.replace(/_/g, " ")}
                </p>
              </div>
              <div className="rounded-md border border-border bg-muted/40 p-3">
                <p className="text-[11px] text-muted-foreground">
                  Country &amp; Currency
                </p>
                <p className="mt-0.5 text-sm font-medium">
                  {store.country_code} · {store.default_currency_code}
                </p>
              </div>
              <div className="rounded-md border border-border bg-muted/40 p-3">
                <p className="text-[11px] text-muted-foreground">
                  B2B Min Order
                </p>
                <p className="mt-0.5 text-sm font-medium tabular-nums">
                  {store.b2b_min_order_value}{" "}
                  {store.b2b_min_order_currency_code}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" asChild className="rounded-md">
                <Link href="/seller/verifications">
                  Manage KYC Verifications
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild className="rounded-md">
                <Link href="/seller/profile">Edit Store Profile</Link>
              </Button>
              <Button variant="outline" size="sm" asChild className="rounded-md">
                <Link href="/seller/payouts">Setup Payout Methods</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleFileChange = (
    key: keyof SellerKycFiles,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] ?? null;
    setFiles((prev) => ({ ...prev, [key]: file }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = createSellerSchema.safeParse({
      store_name: storeName,
      legal_name: legalName,
      store_slug: storeSlug,
      email,
      phone,
      description,
      trade_license_number: tradeLicenseNumber,
      tax_id: taxId,
      vat_number: vatNumber,
      address_line1: addressLine1,
      city,
      region,
      postal_code: postalCode,
      country_code: countryCode,
      default_currency_code: defaultCurrencyCode,
      default_locale: "en",
      b2b_min_order_value: b2bMinOrderValue,
      b2b_min_order_currency_code: defaultCurrencyCode,
      terms_accepted: termsAccepted,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      await createSellerMutation.mutateAsync({
        payload: parsed.data,
        files,
      });
      router.push("/seller");
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.details.length > 0) {
          const nextErrors: Record<string, string> = {};
          for (const detail of error.details) {
            if (detail.field && !nextErrors[detail.field]) {
              nextErrors[detail.field] = detail.message;
            }
          }
          setFieldErrors(nextErrors);
        }
        setFormError(error.message);
      } else {
        setFormError("Unable to create seller store. Please try again.");
      }
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Create Your Seller Store"
        description="Step 2 of Seller Onboarding: set up your storefront identity, business details, and optional KYC documents."
        actions={
          <Badge variant="info" className="rounded-sm">
            Step 2 · Store Setup
          </Badge>
        }
      />

      {mySellerQuery.isError ? (
        <div className="rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-warning-foreground dark:text-warning">
          Could not check existing store status. You can still submit your store
          details below.
        </div>
      ) : null}

      {formError ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {formError}
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 lg:grid-cols-12"
        noValidate
      >
        <div className="space-y-4 lg:col-span-8">
          <Card className="rounded-md border-border bg-card shadow-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Store className="size-4 text-primary" />
                Store Identity
              </CardTitle>
              <CardDescription className="text-xs">
                Public storefront name and contact details shown to B2B and B2C
                buyers.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="store_name" className="text-xs font-medium">
                    Store name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="store_name"
                    placeholder="Dhaka Supply Hub"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.store_name)}
                    className="rounded-md"
                  />
                  {fieldErrors.store_name ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.store_name}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="legal_name" className="text-xs font-medium">
                    Legal business name{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="legal_name"
                    placeholder="Dhaka Wholesale & Retail Ltd."
                    value={legalName}
                    onChange={(e) => setLegalName(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.legal_name)}
                    className="rounded-md"
                  />
                  {fieldErrors.legal_name ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.legal_name}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="store_slug" className="text-xs font-medium">
                    Store URL slug{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="store_slug"
                    placeholder="dhaka-supply-hub"
                    value={storeSlug}
                    onChange={(e) => setStoreSlug(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.store_slug)}
                    className="rounded-md font-mono text-xs"
                  />
                  {fieldErrors.store_slug ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.store_slug}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="store_email" className="text-xs font-medium">
                    Business email
                  </Label>
                  <Input
                    id="store_email"
                    type="email"
                    placeholder="store@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.email)}
                    className="rounded-md"
                  />
                  {fieldErrors.email ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.email}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="store_phone" className="text-xs font-medium">
                    Business phone
                  </Label>
                  <Input
                    id="store_phone"
                    type="tel"
                    placeholder="+8801712345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    className="rounded-md"
                  />
                  {fieldErrors.phone ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.phone}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description" className="text-xs font-medium">
                  Store description{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </Label>
                <textarea
                  id="description"
                  rows={3}
                  placeholder="Describe your products, wholesale categories, or fulfillment capabilities..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={cn(
                    "w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm text-foreground shadow-xs outline-none transition-[color,box-shadow]",
                    "placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  )}
                />
                {fieldErrors.description ? (
                  <p className="text-xs text-destructive">
                    {fieldErrors.description}
                  </p>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-md border-border bg-card shadow-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Building2 className="size-4 text-primary" />
                Registration, Address &amp; B2B Settings
              </CardTitle>
              <CardDescription className="text-xs">
                Tax identifiers, business address, currency, and B2B minimum
                order threshold.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="trade_license_number"
                    className="text-xs font-medium"
                  >
                    Trade license no.
                  </Label>
                  <Input
                    id="trade_license_number"
                    placeholder="TRAD/DNCC/009876/2026"
                    value={tradeLicenseNumber}
                    onChange={(e) => setTradeLicenseNumber(e.target.value)}
                    className="rounded-md"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="tax_id" className="text-xs font-medium">
                    Tax ID (TIN)
                  </Label>
                  <Input
                    id="tax_id"
                    placeholder="TIN-555111222"
                    value={taxId}
                    onChange={(e) => setTaxId(e.target.value)}
                    className="rounded-md"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="vat_number" className="text-xs font-medium">
                    VAT / BIN no.
                  </Label>
                  <Input
                    id="vat_number"
                    placeholder="VAT-444222111"
                    value={vatNumber}
                    onChange={(e) => setVatNumber(e.target.value)}
                    className="rounded-md"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label
                    htmlFor="address_line1"
                    className="text-xs font-medium"
                  >
                    Business address
                  </Label>
                  <Input
                    id="address_line1"
                    placeholder="House 12, Road 4, Banani"
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    className="rounded-md"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="city" className="text-xs font-medium">
                    City
                  </Label>
                  <Input
                    id="city"
                    placeholder="Dhaka"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="rounded-md"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="region" className="text-xs font-medium">
                      Region
                    </Label>
                    <Input
                      id="region"
                      placeholder="Dhaka"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="rounded-md"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="postal_code"
                      className="text-xs font-medium"
                    >
                      Postal code
                    </Label>
                    <Input
                      id="postal_code"
                      placeholder="1213"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="rounded-md"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="country_code" className="text-xs font-medium">
                    Country code
                  </Label>
                  <Input
                    id="country_code"
                    maxLength={2}
                    value={countryCode}
                    onChange={(e) =>
                      setCountryCode(e.target.value.toUpperCase())
                    }
                    aria-invalid={Boolean(fieldErrors.country_code)}
                    className="rounded-md font-mono uppercase"
                  />
                  {fieldErrors.country_code ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.country_code}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="default_currency_code"
                    className="text-xs font-medium"
                  >
                    Currency
                  </Label>
                  <Input
                    id="default_currency_code"
                    maxLength={3}
                    value={defaultCurrencyCode}
                    onChange={(e) =>
                      setDefaultCurrencyCode(e.target.value.toUpperCase())
                    }
                    aria-invalid={Boolean(fieldErrors.default_currency_code)}
                    className="rounded-md font-mono uppercase"
                  />
                  {fieldErrors.default_currency_code ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.default_currency_code}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="b2b_min_order_value"
                    className="text-xs font-medium"
                  >
                    B2B min order ({defaultCurrencyCode || "BDT"})
                  </Label>
                  <Input
                    id="b2b_min_order_value"
                    placeholder="0.00"
                    value={b2bMinOrderValue}
                    onChange={(e) => setB2bMinOrderValue(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.b2b_min_order_value)}
                    className="rounded-md tabular-nums"
                  />
                  {fieldErrors.b2b_min_order_value ? (
                    <p className="text-xs text-destructive">
                      {fieldErrors.b2b_min_order_value}
                    </p>
                  ) : null}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <Card className="rounded-md border-border bg-card shadow-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileUp className="size-4 text-primary" />
                KYC Documents{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  (Optional now)
                </span>
              </CardTitle>
              <CardDescription className="text-xs">
                Attach verification files now or upload them later under KYC
                Verifications.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {KYC_FILE_FIELDS.map((item) => {
                const selectedFile = files[item.key];
                return (
                  <div
                    key={item.key}
                    className="space-y-1.5 rounded-md border border-border bg-background/60 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Label
                        htmlFor={`file_${item.key}`}
                        className="text-xs font-medium"
                      >
                        {item.label}
                      </Label>
                      {selectedFile ? (
                        <button
                          type="button"
                          onClick={() =>
                            setFiles((prev) => ({ ...prev, [item.key]: null }))
                          }
                          aria-label={`Remove ${item.label}`}
                          className="cursor-pointer rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
                        >
                          <X className="size-3.5" />
                        </button>
                      ) : null}
                    </div>
                    <input
                      id={`file_${item.key}`}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={(e) => handleFileChange(item.key, e)}
                      className="block w-full cursor-pointer text-xs text-muted-foreground file:mr-2 file:cursor-pointer file:rounded-sm file:border file:border-border file:bg-card file:px-2 file:py-1 file:text-xs file:font-medium file:text-foreground"
                    />
                    <p className="truncate text-[11px] text-muted-foreground">
                      {selectedFile ? selectedFile.name : item.hint}
                    </p>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="rounded-md border-attention-border bg-attention shadow-none">
            <CardContent className="space-y-4 pt-6">
              <label className="flex cursor-pointer items-start gap-2 text-xs text-foreground">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 size-3.5 rounded-xs border border-input accent-primary"
                />
                <span>
                  I confirm these business details are accurate and accept the
                  Seller Storefront Agreement.
                </span>
              </label>
              {fieldErrors.terms_accepted ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.terms_accepted}
                </p>
              ) : null}

              <Button
                type="submit"
                disabled={createSellerMutation.isPending}
                className="h-10 w-full rounded-md text-sm font-medium"
              >
                {createSellerMutation.isPending
                  ? "Creating Store..."
                  : "Create Seller Store"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
