"use client";

import * as React from "react";
import { Globe, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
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
  useCreateSellerTaxRegistrationMutation,
  useDeleteSellerTaxRegistrationMutation,
  useSellerTaxRegistrationsQuery,
  useUpdateSellerTaxRegistrationMutation,
  type SellerTaxRegistrationDto,
} from "@/features/sellers/api/sellers.api";
import {
  createSellerTaxRegistrationSchema,
  updateSellerTaxRegistrationSchema,
} from "@/features/sellers/schemas/sellers.schema";
import { COUNTRY_OPTIONS } from "@/lib/data/intl-options";

const TAX_TYPE_OPTIONS = [
  { value: "VAT", label: "VAT" },
  { value: "GST", label: "GST" },
  { value: "TIN", label: "TIN" },
  { value: "EIN", label: "EIN" },
  { value: "OTHER", label: "Other Tax ID" },
];

export function SellerTaxRegistrationsPanel({
  sellerId,
  defaultCountryCode,
  canEdit,
}: {
  sellerId: string;
  defaultCountryCode: string;
  canEdit: boolean;
}) {
  const registrationsQuery = useSellerTaxRegistrationsQuery(sellerId);
  const createMutation = useCreateSellerTaxRegistrationMutation(sellerId);
  const updateMutation = useUpdateSellerTaxRegistrationMutation(sellerId);
  const deleteMutation = useDeleteSellerTaxRegistrationMutation(sellerId);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<SellerTaxRegistrationDto | null>(null);
  const [deleting, setDeleting] = React.useState<SellerTaxRegistrationDto | null>(null);

  const [countryCode, setCountryCode] = React.useState(defaultCountryCode);
  const [taxType, setTaxType] = React.useState("VAT");
  const [taxId, setTaxId] = React.useState("");
  const [expiresOn, setExpiresOn] = React.useState("");
  const [isPrimary, setIsPrimary] = React.useState(false);

  const openCreate = () => {
    setEditing(null);
    setCountryCode(defaultCountryCode);
    setTaxType("VAT");
    setTaxId("");
    setExpiresOn("");
    setIsPrimary(false);
    setModalOpen(true);
  };

  const openEdit = (item: SellerTaxRegistrationDto) => {
    setEditing(item);
    setCountryCode(item.country_code);
    setTaxType(item.tax_type);
    setTaxId(item.tax_id);
    setExpiresOn(item.expires_on ?? "");
    setIsPrimary(item.is_primary);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      const parsed = updateSellerTaxRegistrationSchema.safeParse({
        country_code: countryCode,
        tax_type: taxType,
        tax_id: taxId,
        is_primary: isPrimary,
        expires_on: expiresOn.trim() === "" ? null : expiresOn.trim(),
      });
      if (!parsed.success) {
        toast.error(parsed.error.issues[0]?.message ?? "Invalid tax registration.");
        return;
      }
      try {
        await updateMutation.mutateAsync({
          registrationId: editing.id,
          input: parsed.data,
        });
        toast.success("Tax registration updated.");
        setModalOpen(false);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update tax registration.");
      }
      return;
    }

    const parsed = createSellerTaxRegistrationSchema.safeParse({
      country_code: countryCode,
      tax_type: taxType,
      tax_id: taxId,
      is_primary: isPrimary,
      expires_on: expiresOn,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid tax registration.");
      return;
    }
    try {
      await createMutation.mutateAsync(parsed.data);
      toast.success("Tax registration added.");
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add tax registration.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      toast.success("Tax registration removed.");
      setDeleting(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete tax registration.");
    }
  };

  const registrations = registrationsQuery.data ?? [];
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <Card className="rounded-md border-border bg-card py-0 shadow-none">
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border px-4 py-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Globe className="size-4" />
            Country Tax Registrations
          </CardTitle>
          <CardDescription className="text-xs">
            Manage VAT, GST, and TIN registrations across operating jurisdictions.
          </CardDescription>
        </div>
        {canEdit ? (
          <Button
            size="sm"
            className="rounded-md text-xs"
            onClick={openCreate}
          >
            <Plus className="size-3.5" />
            Add Tax Registration
          </Button>
        ) : null}
      </CardHeader>
      <CardContent className="p-4">
        <div className="overflow-hidden rounded-md border border-border">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-3 text-xs">Country</TableHead>
                <TableHead className="px-3 text-xs">Type</TableHead>
                <TableHead className="px-3 text-xs">Tax ID</TableHead>
                <TableHead className="px-3 text-xs">Primary</TableHead>
                <TableHead className="px-3 text-xs">Status</TableHead>
                <TableHead className="px-3 text-xs">Expires</TableHead>
                <TableHead className="px-3 text-right text-xs">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
          <TableBody>
            {registrations.length === 0 ? (
              <TableEmptyRow colSpan={7} message="No tax registrations added yet." />
            ) : (
              registrations.map((reg) => (
                <TableRow key={reg.id}>
                  <TableCell className="font-medium">{reg.country_code}</TableCell>
                  <TableCell>{reg.tax_type}</TableCell>
                  <TableCell className="font-mono text-xs">{reg.tax_id}</TableCell>
                  <TableCell>
                    {reg.is_primary ? <Badge>Primary</Badge> : "—"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={reg.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {reg.expires_on ?? "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    {canEdit ? (
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Edit tax registration"
                          onClick={() => openEdit(reg)}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Delete tax registration"
                          onClick={() => setDeleting(reg)}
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

      <Sheet open={modalOpen} onOpenChange={setModalOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editing ? "Edit Tax Registration" : "Add Tax Registration"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Updating country, type, or tax ID resets verification status to pending.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="space-y-4 p-4">
            <div className="space-y-1.5">
              <Label>Country *</Label>
              <SearchableSelect
                value={countryCode}
                onValueChange={setCountryCode}
                options={COUNTRY_OPTIONS}
                placeholder="Select country"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Tax Type *</Label>
              <SearchableSelect
                value={taxType}
                onValueChange={setTaxType}
                options={TAX_TYPE_OPTIONS}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tax_reg_id">Tax ID *</Label>
              <Input
                id="tax_reg_id"
                placeholder="e.g. DE123456789"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="expires_on">Expiry Date (optional)</Label>
              <Input
                id="expires_on"
                type="date"
                value={expiresOn}
                onChange={(e) => setExpiresOn(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="tax_is_primary"
                checked={isPrimary}
                onCheckedChange={(checked) => setIsPrimary(checked === true)}
              />
              <Label htmlFor="tax_is_primary" className="cursor-pointer">
                Set as primary tax registration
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
                {editing ? "Save Changes" : "Add Registration"}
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
        title="Delete Tax Registration"
        description={`Delete ${deleting?.tax_type ?? ""} registration ${deleting?.tax_id ?? ""} (${deleting?.country_code ?? ""})?`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </Card>
  );
}
