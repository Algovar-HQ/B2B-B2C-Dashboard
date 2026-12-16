"use client";

import * as React from "react";
import Link from "next/link";
import {
  CreditCard,
  Loader2,
  Pencil,
  Plus,
  Star,
  Store,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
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
import {
  useAddSellerPayoutMethodMutation,
  useDeleteSellerPayoutMethodMutation,
  useMySellerQuery,
  useSellerPayoutMethodsQuery,
  useSetDefaultSellerPayoutMethodMutation,
  useUpdateSellerPayoutMethodMutation,
  type SellerPayoutMethodDto,
} from "@/features/sellers/api/sellers.api";
import {
  createSellerPayoutMethodSchema,
  updateSellerPayoutMethodSchema,
} from "@/features/sellers/schemas/sellers.schema";
import { COUNTRY_OPTIONS, getCurrencyCodeOptions } from "@/lib/data/intl-options";

const TYPE_OPTIONS = [
  { value: "bank", label: "Bank Account" },
  { value: "mfs", label: "Mobile Financial Service (MFS)" },
];

interface PayoutFormState {
  type: "bank" | "mfs";
  provider_name: string;
  account_holder_name: string;
  account_number: string;
  bank_name: string;
  branch_name: string;
  iban: string;
  swift_bic: string;
  bank_country_code: string;
  account_currency_code: string;
  is_default: boolean;
}

const EMPTY_FORM: PayoutFormState = {
  type: "bank",
  provider_name: "",
  account_holder_name: "",
  account_number: "",
  bank_name: "",
  branch_name: "",
  iban: "",
  swift_bic: "",
  bank_country_code: "",
  account_currency_code: "",
  is_default: false,
};

export function SellerPayoutsView() {
  const mySellerQuery = useMySellerQuery();
  const seller = mySellerQuery.data;
  const isOwner = seller?.my_role === "seller_owner";

  const payoutsQuery = useSellerPayoutMethodsQuery(seller?.id);
  const addMutation = useAddSellerPayoutMethodMutation(seller?.id);
  const updateMutation = useUpdateSellerPayoutMethodMutation(seller?.id);
  const setDefaultMutation = useSetDefaultSellerPayoutMethodMutation(seller?.id);
  const deleteMutation = useDeleteSellerPayoutMethodMutation(seller?.id);

  const currencyOptions = React.useMemo(() => getCurrencyCodeOptions(), []);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<SellerPayoutMethodDto | null>(null);
  const [deleting, setDeleting] = React.useState<SellerPayoutMethodDto | null>(null);
  const [form, setForm] = React.useState<PayoutFormState>(EMPTY_FORM);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      bank_country_code: seller?.country_code ?? "",
      account_currency_code: seller?.default_currency_code ?? "",
    });
    setModalOpen(true);
  };

  const openEdit = (item: SellerPayoutMethodDto) => {
    setEditing(item);
    setForm({
      type: item.type === "mfs" ? "mfs" : "bank",
      provider_name: item.provider_name,
      account_holder_name: item.account_holder_name,
      account_number: "",
      bank_name: item.bank_name ?? "",
      branch_name: item.branch_name ?? "",
      iban: item.iban ?? "",
      swift_bic: item.swift_bic ?? "",
      bank_country_code: item.bank_country_code ?? "",
      account_currency_code: item.account_currency_code,
      is_default: item.is_default,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      const parsed = updateSellerPayoutMethodSchema.safeParse({
        ...form,
        account_number: form.account_number.trim() === "" ? undefined : form.account_number,
        bank_name: form.bank_name.trim() === "" ? null : form.bank_name,
        branch_name: form.branch_name.trim() === "" ? null : form.branch_name,
        iban: form.iban.trim() === "" ? null : form.iban,
        swift_bic: form.swift_bic.trim() === "" ? null : form.swift_bic,
        bank_country_code:
          form.bank_country_code.trim() === "" ? null : form.bank_country_code,
      });
      if (!parsed.success) {
        toast.error(parsed.error.issues[0]?.message ?? "Invalid payout method data.");
        return;
      }
      try {
        await updateMutation.mutateAsync({
          methodId: editing.id,
          input: parsed.data,
        });
        toast.success("Payout method updated.");
        setModalOpen(false);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update payout method.");
      }
      return;
    }

    const parsed = createSellerPayoutMethodSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid payout method data.");
      return;
    }
    try {
      await addMutation.mutateAsync(parsed.data);
      toast.success("Payout method added.");
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add payout method.");
    }
  };

  const handleSetDefault = async (item: SellerPayoutMethodDto) => {
    try {
      await setDefaultMutation.mutateAsync(item.id);
      toast.success(`${item.provider_name} set as default payout method.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to set default.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      toast.success("Payout method removed.");
      setDeleting(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete payout method.");
    }
  };

  if (mySellerQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading payout methods...
      </div>
    );
  }

  if (!seller) {
    return (
      <Card className="rounded-md border-border bg-card shadow-none">
        <CardHeader>
          <CardTitle className="text-base">No Seller Store Found</CardTitle>
          <CardDescription className="text-xs">
            Create your seller store first before configuring payout accounts.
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

  const methods = payoutsQuery.data ?? [];
  const isSaving = addMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Payout Methods"
        description="Manage encrypted international bank and MFS payout accounts for store settlements."
        actions={
          isOwner ? (
            <Button
              size="sm"
              className="rounded-md text-xs"
              onClick={openCreate}
            >
              <Plus className="size-3.5" />
              Add Payout Method
            </Button>
          ) : null
        }
      />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardHeader className="border-b border-border px-4 py-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <CreditCard className="size-4" />
            Configured Payout Accounts
          </CardTitle>
          <CardDescription className="text-xs">
            Account numbers are encrypted at rest; only the last 4 digits are displayed.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4">
          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 text-xs">Provider</TableHead>
                  <TableHead className="px-3 text-xs">Holder</TableHead>
                  <TableHead className="px-3 text-xs">Account</TableHead>
                  <TableHead className="px-3 text-xs">Currency</TableHead>
                  <TableHead className="px-3 text-xs">Country</TableHead>
                  <TableHead className="px-3 text-xs">Default</TableHead>
                  <TableHead className="px-3 text-xs">Verification</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
            <TableBody>
              {methods.length === 0 ? (
                <TableEmptyRow colSpan={8} message="No payout methods configured yet." />
              ) : (
                methods.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      <div>{item.provider_name}</div>
                      <div className="text-xs uppercase text-muted-foreground">
                        {item.type}
                      </div>
                    </TableCell>
                    <TableCell>{item.account_holder_name}</TableCell>
                    <TableCell className="font-mono text-xs">
                      •••• {item.account_last4}
                    </TableCell>
                    <TableCell>{item.account_currency_code}</TableCell>
                    <TableCell>{item.bank_country_code ?? "—"}</TableCell>
                    <TableCell>
                      {item.is_default ? (
                        <Badge>Default</Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        status={item.verified_at ? "verified" : "pending"}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      {isOwner ? (
                        <div className="flex justify-end gap-1">
                          {!item.is_default ? (
                            <Button
                              size="sm"
                              variant="outline"
                              loading={setDefaultMutation.isPending}
                              onClick={() => void handleSetDefault(item)}
                            >
                              <Star className="mr-1 size-3.5" />
                              Set Default
                            </Button>
                          ) : null}
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Edit payout method"
                            onClick={() => openEdit(item)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Delete payout method"
                            onClick={() => setDeleting(item)}
                          >
                            <Trash2 className="size-4 text-destructive" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>

      <Sheet open={modalOpen} onOpenChange={setModalOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editing ? "Edit Payout Method" : "Add Payout Method"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              {editing
                ? "Leave account number blank to keep the existing encrypted number."
                : "Account numbers are encrypted before storage."}
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="space-y-4 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Method Type *</Label>
                <SearchableSelect
                  value={form.type}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, type: v as "bank" | "mfs" }))
                  }
                  options={TYPE_OPTIONS}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="provider_name">Provider / Bank Name *</Label>
                <Input
                  id="provider_name"
                  value={form.provider_name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, provider_name: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="account_holder_name">Account Holder Name *</Label>
                <Input
                  id="account_holder_name"
                  value={form.account_holder_name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, account_holder_name: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="account_number">
                  Account Number {editing ? "(optional)" : "*"}
                </Label>
                <Input
                  id="account_number"
                  placeholder={editing ? "•••• (unchanged)" : "Enter account number"}
                  value={form.account_number}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, account_number: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label>Account Currency *</Label>
                <SearchableSelect
                  value={form.account_currency_code}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, account_currency_code: v }))
                  }
                  options={currencyOptions}
                  placeholder="Select currency"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Bank Country</Label>
                <SearchableSelect
                  value={form.bank_country_code}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, bank_country_code: v }))
                  }
                  options={COUNTRY_OPTIONS}
                  placeholder="Select country"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="iban">IBAN</Label>
                <Input
                  id="iban"
                  value={form.iban}
                  onChange={(e) => setForm((p) => ({ ...p, iban: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="swift_bic">SWIFT / BIC</Label>
                <Input
                  id="swift_bic"
                  value={form.swift_bic}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, swift_bic: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="is_default"
                checked={form.is_default}
                onCheckedChange={(checked) =>
                  setForm((p) => ({ ...p, is_default: checked === true }))
                }
              />
              <Label htmlFor="is_default" className="cursor-pointer">
                Set as default payout method
              </Label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={isSaving}
              >
                {editing ? "Save Changes" : "Add Payout Method"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete Payout Method"
        description={`Delete ${deleting?.provider_name ?? "this payout method"} (•••• ${deleting?.account_last4 ?? ""})?`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
