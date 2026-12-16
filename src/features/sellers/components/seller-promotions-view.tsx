"use client";

import * as React from "react";
import Link from "next/link";
import {
  Loader2,
  Pencil,
  Plus,
  Store,
  Tag,
  Target,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  Table,
  TableBody,
  TableCell,
  TableEmptyRow,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMySellerQuery } from "../api/sellers.api";
import {
  type PromotionChannel,
  type PromotionType,
  type SellerPromotionDto,
  useCreateSellerPromotion,
  useDeleteSellerPromotion,
  useReplacePromotionTargets,
  useSellerPromotionOptions,
  useSellerPromotions,
  useUpdateSellerPromotion,
} from "../api/seller-promotions.api";

function toLocalDateTimeInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function formatDateShort(iso: string | null): string {
  if (!iso) return "No expiry";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDiscountLabel(promo: SellerPromotionDto): string {
  if (promo.type === "percent") return `${promo.value}% off`;
  if (promo.type === "fixed") {
    return `${promo.currency_code ?? ""} ${promo.value} off`.trim();
  }
  return "Free shipping";
}

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export function SellerPromotionsView() {
  const sellerQuery = useMySellerQuery();
  const seller = sellerQuery.data;
  const sellerId = seller?.id;

  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<PromotionType | "all">(
    "all",
  );
  const [channelFilter, setChannelFilter] = React.useState<
    PromotionChannel | "any"
  >("any");
  const [activeFilter, setActiveFilter] = React.useState<
    "all" | "true" | "false"
  >("all");

  const optionsQuery = useSellerPromotionOptions(sellerId);
  const promosQuery = useSellerPromotions(sellerId, {
    page,
    limit: 20,
    search,
    type: typeFilter,
    channel: channelFilter,
    is_active: activeFilter,
  });

  const createMutation = useCreateSellerPromotion(sellerId);
  const updateMutation = useUpdateSellerPromotion(sellerId);
  const deleteMutation = useDeleteSellerPromotion(sellerId);
  const replaceTargetsMutation = useReplacePromotionTargets(sellerId);

  // Create / Edit Dialog
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<SellerPromotionDto | null>(null);
  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");
  const [type, setType] = React.useState<PromotionType>("percent");
  const [value, setValue] = React.useState("10");
  const [channel, setChannel] = React.useState<PromotionChannel>("all");
  const [currencyCode, setCurrencyCode] = React.useState("");
  const [countryCode, setCountryCode] = React.useState("");
  const [minOrderAmount, setMinOrderAmount] = React.useState("0");
  const [maxDiscountAmount, setMaxDiscountAmount] = React.useState("");
  const [usageLimit, setUsageLimit] = React.useState("");
  const [usageLimitPerUser, setUsageLimitPerUser] = React.useState("");
  const [isStackable, setIsStackable] = React.useState(false);
  const [startsAt, setStartsAt] = React.useState("");
  const [endsAt, setEndsAt] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);

  // Targets Dialog
  const [targetsPromo, setTargetsPromo] =
    React.useState<SellerPromotionDto | null>(null);
  const [targetTab, setTargetTab] = React.useState<
    "listings" | "products" | "categories"
  >("listings");
  const [selectedListingIds, setSelectedListingIds] = React.useState<string[]>(
    [],
  );
  const [selectedProductIds, setSelectedProductIds] = React.useState<string[]>(
    [],
  );
  const [selectedCategoryIds, setSelectedCategoryIds] = React.useState<
    string[]
  >([]);

  // Delete Confirm Dialog
  const [deletingPromo, setDeletingPromo] =
    React.useState<SellerPromotionDto | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setCode("");
    setType("percent");
    setValue("10");
    setChannel("all");
    setCurrencyCode("");
    setCountryCode("");
    setMinOrderAmount("0");
    setMaxDiscountAmount("");
    setUsageLimit("");
    setUsageLimitPerUser("");
    setIsStackable(false);
    setStartsAt(toLocalDateTimeInput(new Date().toISOString()));
    setEndsAt("");
    setIsActive(true);
    setFormOpen(true);
  };

  const openEdit = (promo: SellerPromotionDto) => {
    setEditing(promo);
    setName(promo.name);
    setCode(promo.code ?? "");
    setType(promo.type);
    setValue(promo.value);
    setChannel(promo.channel);
    setCurrencyCode(promo.currency_code ?? "");
    setCountryCode(promo.country_code ?? "");
    setMinOrderAmount(promo.min_order_amount);
    setMaxDiscountAmount(promo.max_discount_amount ?? "");
    setUsageLimit(promo.usage_limit != null ? String(promo.usage_limit) : "");
    setUsageLimitPerUser(
      promo.usage_limit_per_user != null
        ? String(promo.usage_limit_per_user)
        : "",
    );
    setIsStackable(promo.is_stackable);
    setStartsAt(toLocalDateTimeInput(promo.starts_at));
    setEndsAt(toLocalDateTimeInput(promo.ends_at));
    setIsActive(promo.is_active);
    setFormOpen(true);
  };

  const openTargets = (promo: SellerPromotionDto) => {
    setTargetsPromo(promo);
    setTargetTab("listings");
    setSelectedListingIds(
      promo.targets
        .filter((t) => t.target_type === "listing" && t.listing_id)
        .map((t) => t.listing_id!),
    );
    setSelectedProductIds(
      promo.targets
        .filter((t) => t.target_type === "product" && t.product_id)
        .map((t) => t.product_id!),
    );
    setSelectedCategoryIds(
      promo.targets
        .filter((t) => t.target_type === "category" && t.category_id)
        .map((t) => t.category_id!),
    );
  };

  const toggleId = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    id: string,
    checked: boolean,
  ) => {
    if (checked) {
      setter(list.includes(id) ? list : [...list, id]);
    } else {
      setter(list.filter((item) => item !== id));
    }
  };

  const handleSavePromotion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Promotion name is required");
      return;
    }

    const parsedMinOrder = Number(minOrderAmount || "0");
    const needsCurrency =
      type !== "percent" || parsedMinOrder > 0 || maxDiscountAmount.trim() !== "";
    if (needsCurrency && !currencyCode) {
      toast.error(
        "Currency is required for fixed, free shipping, min order, or max discount caps",
      );
      return;
    }

    const payload = {
      name: name.trim(),
      code: code.trim() ? code.trim().toUpperCase() : null,
      type,
      value: type === "free_shipping" ? "0" : value.trim() || "0",
      channel,
      currency_code: currencyCode || null,
      country_code: countryCode || null,
      min_order_amount: minOrderAmount.trim() || "0",
      max_discount_amount: maxDiscountAmount.trim() || null,
      usage_limit: usageLimit.trim() ? Number(usageLimit) : null,
      usage_limit_per_user: usageLimitPerUser.trim()
        ? Number(usageLimitPerUser)
        : null,
      is_stackable: isStackable,
      starts_at: startsAt ? new Date(startsAt).toISOString() : undefined,
      ends_at: endsAt ? new Date(endsAt).toISOString() : null,
      is_active: isActive,
    };

    try {
      if (editing) {
        await updateMutation.mutateAsync({ promoId: editing.id, input: payload });
        toast.success("Promotion updated");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("Promotion created");
      }
      setFormOpen(false);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to save promotion"));
    }
  };

  const handleSaveTargets = async () => {
    if (!targetsPromo) return;
    const targets = [
      ...selectedListingIds.map((listing_id) => ({ listing_id })),
      ...selectedProductIds.map((product_id) => ({ product_id })),
      ...selectedCategoryIds.map((category_id) => ({ category_id })),
    ];

    try {
      await replaceTargetsMutation.mutateAsync({
        promoId: targetsPromo.id,
        targets,
      });
      toast.success("Promotion targets saved");
      setTargetsPromo(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to update targets"));
    }
  };

  const handleDelete = async () => {
    if (!deletingPromo) return;
    try {
      await deleteMutation.mutateAsync(deletingPromo.id);
      toast.success("Promotion deleted");
      setDeletingPromo(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to delete promotion"));
    }
  };

  if (sellerQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Promotions & Coupons"
          description="Create discounts, coupons, and targeted store campaigns."
        />
        <Card className="rounded-md border-border bg-card shadow-none">
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Store className="size-8 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">
              Complete your store onboarding before managing promotions.
            </p>
            <Button asChild size="sm" className="rounded-md text-xs">
              <Link href="/seller/onboarding">Go to Store Onboarding</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const options = optionsQuery.data;
  const rows = promosQuery.data?.data ?? [];
  const meta = promosQuery.data?.meta;

  const currencyOptions = [
    { value: "", label: "All currencies (percent only)" },
    ...(options?.currencies.map((c) => ({
      value: c.code,
      label: `${c.code} — ${c.name} (${c.symbol})`,
    })) ?? []),
  ];

  const countryOptions = [
    { value: "", label: "All countries" },
    ...(options?.countries.map((c) => ({
      value: c.code,
      label: `${c.code} — ${c.name}`,
    })) ?? []),
  ];

  const savingPromo = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Promotions & Coupons"
        description="Manage store-wide discounts, B2B/B2C coupon codes, usage limits, and target scoping."
        actions={
          <Button size="sm" className="rounded-md text-xs" onClick={openCreate}>
            <Plus className="size-3.5" />
            New Promotion
          </Button>
        }
      />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Scope promotions to specific listings, products, or categories.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name or code..."
                className="h-9 w-52 rounded-md text-xs"
              />
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value as PromotionType | "all");
                  setPage(1);
                }}
                className="h-9 rounded-md border border-input bg-background px-3 text-xs"
              >
                <option value="all">All types</option>
                <option value="percent">Percent</option>
                <option value="fixed">Fixed amount</option>
                <option value="free_shipping">Free shipping</option>
              </select>
              <select
                value={channelFilter}
                onChange={(e) => {
                  setChannelFilter(e.target.value as PromotionChannel | "any");
                  setPage(1);
                }}
                className="h-9 rounded-md border border-input bg-background px-3 text-xs"
              >
                <option value="any">All channels</option>
                <option value="all">Storewide (All)</option>
                <option value="b2c">B2C only</option>
                <option value="b2b">B2B only</option>
              </select>
              <select
                value={activeFilter}
                onChange={(e) => {
                  setActiveFilter(e.target.value as "all" | "true" | "false");
                  setPage(1);
                }}
                className="h-9 rounded-md border border-input bg-background px-3 text-xs"
              >
                <option value="all">Any status</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          </div>
          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 text-xs">Promotion</TableHead>
                  <TableHead className="px-3 text-xs">Discount</TableHead>
                  <TableHead className="px-3 text-xs">Channel</TableHead>
                  <TableHead className="px-3 text-xs">Scope</TableHead>
                  <TableHead className="px-3 text-xs">Window</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {promosQuery.isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center">
                      <Loader2 className="mx-auto size-5 animate-spin text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                ) : rows.length === 0 ? (
                  <TableEmptyRow
                    colSpan={7}
                    message='No promotions found. Click "New Promotion" to create your first campaign.'
                  />
                ) : (
                  rows.map((promo) => (
                    <TableRow key={promo.id}>
                      <TableCell>
                        <div className="font-medium">{promo.name}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {promo.code ? (
                            <Badge variant="outline" className="font-mono text-xs">
                              <Tag className="mr-1 size-3" />
                              {promo.code}
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              Automatic
                            </span>
                          )}
                          {promo.is_stackable ? (
                            <Badge variant="secondary" className="text-xs">
                              Stackable
                            </Badge>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {formatDiscountLabel(promo)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {Number(promo.min_order_amount) > 0
                            ? `Min ${promo.currency_code ?? ""} ${promo.min_order_amount}`.trim()
                            : "No minimum"}
                          {promo.max_discount_amount
                            ? ` · Cap ${promo.currency_code ?? ""} ${promo.max_discount_amount}`.trim()
                            : ""}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="uppercase">
                          {promo.channel}
                        </Badge>
                        {promo.country_code ? (
                          <div className="mt-1 text-xs text-muted-foreground">
                            {promo.country_code}
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openTargets(promo)}
                        >
                          <Target className="size-3.5" />
                          {promo.targets_count === 0
                            ? "All items"
                            : `${promo.targets_count} target${promo.targets_count === 1 ? "" : "s"}`}
                        </Button>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        <div>From {formatDateShort(promo.starts_at)}</div>
                        <div>Until {formatDateShort(promo.ends_at)}</div>
                        {promo.usage_limit ? (
                          <div className="mt-0.5">
                            Limit: {promo.usage_limit}
                            {promo.usage_limit_per_user
                              ? ` (${promo.usage_limit_per_user}/user)`
                              : ""}
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={promo.is_active ? "default" : "secondary"}
                        >
                          {promo.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Edit promotion"
                            onClick={() => openEdit(promo)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Delete promotion"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeletingPromo(promo)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {meta && meta.total_pages > 1 ? (
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Page {meta.page} of {meta.total_pages} ({meta.total} total)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={meta.page >= meta.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Create / Edit Promotion Drawer */}
      <Sheet open={formOpen} onOpenChange={setFormOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editing ? "Edit Promotion" : "Create Promotion"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Configure discount rules, coupon code, currency, and active date
              window.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSavePromotion} className="space-y-4 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="promo-name">Name *</Label>
                <Input
                  id="promo-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Summer Sale 15%"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="promo-code">Coupon Code (optional)</Label>
                <Input
                  id="promo-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="SUMMER15 (leave blank for automatic)"
                  className="font-mono"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="promo-type">Type *</Label>
                <select
                  id="promo-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as PromotionType)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="percent">Percent (%)</option>
                  <option value="fixed">Fixed Amount</option>
                  <option value="free_shipping">Free Shipping</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="promo-value">
                  {type === "percent" ? "Percent Value (0-100)" : "Value"}
                </Label>
                <Input
                  id="promo-value"
                  type="number"
                  step="any"
                  min="0"
                  max={type === "percent" ? "100" : undefined}
                  disabled={type === "free_shipping"}
                  value={type === "free_shipping" ? "0" : value}
                  onChange={(e) => setValue(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="promo-channel">Channel</Label>
                <select
                  id="promo-channel"
                  value={channel}
                  onChange={(e) =>
                    setChannel(e.target.value as PromotionChannel)
                  }
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="all">All (B2C &amp; B2B)</option>
                  <option value="b2c">B2C Only</option>
                  <option value="b2b">B2B Only</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Currency</Label>
                <SearchableSelect
                  value={currencyCode}
                  onValueChange={setCurrencyCode}
                  options={currencyOptions}
                  placeholder="Select currency..."
                  allowClear
                />
              </div>
              <div className="space-y-1.5">
                <Label>Country Restriction</Label>
                <SearchableSelect
                  value={countryCode}
                  onValueChange={setCountryCode}
                  options={countryOptions}
                  placeholder="All countries"
                  allowClear
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="promo-min">Minimum Order Amount</Label>
                <Input
                  id="promo-min"
                  type="number"
                  step="any"
                  min="0"
                  value={minOrderAmount}
                  onChange={(e) => setMinOrderAmount(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="promo-max">
                  Max Discount Amount (optional)
                </Label>
                <Input
                  id="promo-max"
                  type="number"
                  step="any"
                  min="0"
                  value={maxDiscountAmount}
                  onChange={(e) => setMaxDiscountAmount(e.target.value)}
                  placeholder="No cap"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="promo-limit">Total Usage Limit (optional)</Label>
                <Input
                  id="promo-limit"
                  type="number"
                  min="1"
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(e.target.value)}
                  placeholder="Unlimited"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="promo-user-limit">
                  Per-User Limit (optional)
                </Label>
                <Input
                  id="promo-user-limit"
                  type="number"
                  min="1"
                  value={usageLimitPerUser}
                  onChange={(e) => setUsageLimitPerUser(e.target.value)}
                  placeholder="Unlimited"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="promo-starts">Starts At</Label>
                <Input
                  id="promo-starts"
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="promo-ends">Ends At (optional)</Label>
                <Input
                  id="promo-ends"
                  type="datetime-local"
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={isStackable}
                  onCheckedChange={(v) => setIsStackable(v === true)}
                />
                Stackable with other promotions
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={isActive}
                  onCheckedChange={(v) => setIsActive(v === true)}
                />
                Active
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={savingPromo}
              >
                {editing ? "Save Changes" : "Create Promotion"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Targets Scoping Drawer */}
      <Sheet
        open={Boolean(targetsPromo)}
        onOpenChange={(open) => {
          if (!open) setTargetsPromo(null);
        }}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              Target Scoping — {targetsPromo?.name}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Select specific listings, products, or categories. Leaving all
              unchecked applies this promotion to your entire store.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4 p-4">
          <div className="flex gap-2 border-b pb-2">
            {(
              [
                {
                  key: "listings",
                  label: `Listings (${selectedListingIds.length})`,
                },
                {
                  key: "products",
                  label: `Products (${selectedProductIds.length})`,
                },
                {
                  key: "categories",
                  label: `Categories (${selectedCategoryIds.length})`,
                },
              ] as const
            ).map((tab) => (
              <Button
                key={tab.key}
                type="button"
                size="sm"
                variant={targetTab === tab.key ? "default" : "outline"}
                onClick={() => setTargetTab(tab.key)}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          <div className="max-h-72 space-y-2 overflow-y-auto py-2">
            {targetTab === "listings" ? (
              (options?.listings.length ?? 0) === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No seller listings available.
                </p>
              ) : (
                options?.listings.map((item) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-center justify-between rounded-md border px-3 py-2 text-sm hover:bg-muted/50"
                  >
                    <span className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedListingIds.includes(item.id)}
                        onCheckedChange={(v) =>
                          toggleId(
                            selectedListingIds,
                            setSelectedListingIds,
                            item.id,
                            v === true,
                          )
                        }
                      />
                      <span>{item.product_name}</span>
                    </span>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {item.status}
                    </Badge>
                  </label>
                ))
              )
            ) : targetTab === "products" ? (
              (options?.products.length ?? 0) === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No products available.
                </p>
              ) : (
                options?.products.map((item) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-center justify-between rounded-md border px-3 py-2 text-sm hover:bg-muted/50"
                  >
                    <span className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedProductIds.includes(item.id)}
                        onCheckedChange={(v) =>
                          toggleId(
                            selectedProductIds,
                            setSelectedProductIds,
                            item.id,
                            v === true,
                          )
                        }
                      />
                      <span>{item.name}</span>
                    </span>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {item.status}
                    </Badge>
                  </label>
                ))
              )
            ) : (options?.categories.length ?? 0) === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                No categories linked to your catalog yet.
              </p>
            ) : (
              options?.categories.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted/50"
                >
                  <Checkbox
                    checked={selectedCategoryIds.includes(item.id)}
                    onCheckedChange={(v) =>
                      toggleId(
                        selectedCategoryIds,
                        setSelectedCategoryIds,
                        item.id,
                        v === true,
                      )
                    }
                  />
                  <span>{item.name}</span>
                </label>
              ))
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-md text-xs"
              onClick={() => setTargetsPromo(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-md text-xs"
              loading={replaceTargetsMutation.isPending}
              onClick={() => void handleSaveTargets()}
            >
              Save Targets
            </Button>
          </div>
          </div>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={Boolean(deletingPromo)}
        onOpenChange={(open) => {
          if (!open) setDeletingPromo(null);
        }}
        title="Delete Promotion"
        description={`Are you sure you want to delete "${deletingPromo?.name ?? ""}"? This will also remove all target scoping rules.`}
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
