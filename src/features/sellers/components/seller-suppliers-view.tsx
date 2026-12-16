"use client";

import * as React from "react";
import Link from "next/link";
import { Factory, Loader2, Pencil, Plus, Search, Store, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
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
  useCreateSupplierMutation,
  useDeleteSupplierMutation,
  useMySellerQuery,
  useSellerSuppliersQuery,
  useUpdateSupplierMutation,
  type SupplierDto,
} from "@/features/sellers/api/sellers.api";
import {
  createSupplierSchema,
  updateSupplierSchema,
} from "@/features/sellers/schemas/sellers.schema";
import { COUNTRY_OPTIONS } from "@/lib/data/intl-options";

interface SupplierFormState {
  name: string;
  contact_name: string;
  email: string;
  phone: string;
  address: string;
  country_code: string;
  region: string;
  tax_id: string;
  is_active: boolean;
}

const EMPTY_FORM: SupplierFormState = {
  name: "",
  contact_name: "",
  email: "",
  phone: "",
  address: "",
  country_code: "",
  region: "",
  tax_id: "",
  is_active: true,
};

export function SellerSuppliersView() {
  const mySellerQuery = useMySellerQuery();
  const seller = mySellerQuery.data;
  const canManage =
    seller?.my_role === "seller_owner" || seller?.my_role === "seller_manager";

  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const limit = 15;

  const suppliersQuery = useSellerSuppliersQuery(seller?.id, {
    page,
    limit,
    search: search.trim() || undefined,
  });

  const createMutation = useCreateSupplierMutation(seller?.id);
  const updateMutation = useUpdateSupplierMutation(seller?.id);
  const deleteMutation = useDeleteSupplierMutation(seller?.id);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<SupplierDto | null>(null);
  const [deleting, setDeleting] = React.useState<SupplierDto | null>(null);
  const [form, setForm] = React.useState<SupplierFormState>(EMPTY_FORM);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, country_code: seller?.country_code ?? "" });
    setModalOpen(true);
  };

  const openEdit = (sup: SupplierDto) => {
    setEditing(sup);
    setForm({
      name: sup.name,
      contact_name: sup.contact_name ?? "",
      email: sup.email ?? "",
      phone: sup.phone ?? "",
      address: sup.address ?? "",
      country_code: sup.country_code,
      region: sup.region ?? "",
      tax_id: sup.tax_id ?? "",
      is_active: sup.is_active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      const parsed = updateSupplierSchema.safeParse({
        ...form,
        contact_name: form.contact_name.trim() === "" ? null : form.contact_name,
        email: form.email.trim() === "" ? null : form.email,
        phone: form.phone.trim() === "" ? null : form.phone,
        address: form.address.trim() === "" ? null : form.address,
        region: form.region.trim() === "" ? null : form.region,
        tax_id: form.tax_id.trim() === "" ? null : form.tax_id,
      });
      if (!parsed.success) {
        toast.error(parsed.error.issues[0]?.message ?? "Invalid supplier data.");
        return;
      }
      try {
        await updateMutation.mutateAsync({
          supplierId: editing.id,
          input: parsed.data,
        });
        toast.success("Supplier updated.");
        setModalOpen(false);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update supplier.");
      }
      return;
    }

    const parsed = createSupplierSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid supplier data.");
      return;
    }
    try {
      await createMutation.mutateAsync(parsed.data);
      toast.success("Supplier created.");
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create supplier.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      toast.success("Supplier deleted.");
      setDeleting(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete supplier.");
    }
  };

  if (mySellerQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading suppliers...
      </div>
    );
  }

  if (!seller) {
    return (
      <Card className="rounded-md border-border bg-card shadow-none">
        <CardHeader>
          <CardTitle className="text-base">No Seller Store Found</CardTitle>
          <CardDescription className="text-xs">
            Complete store onboarding before adding suppliers.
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

  const data = suppliersQuery.data;
  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.total_pages ?? 1;
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Suppliers"
        description="Manage upstream vendors and manufacturers for inbound procurement and purchase orders."
        actions={
          canManage ? (
            <Button
              size="sm"
              className="rounded-md text-xs"
              onClick={openCreate}
            >
              <Plus className="size-3.5" />
              Add Supplier
            </Button>
          ) : null
        }
      />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardHeader className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Factory className="size-4" />
              Registered Suppliers
            </CardTitle>
            <CardDescription className="text-xs">
              Tax IDs are scoped uniquely per store and country.
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-9 rounded-md pl-8 text-xs"
              placeholder="Search suppliers..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-3 p-4">
          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 text-xs">Supplier Name</TableHead>
                  <TableHead className="px-3 text-xs">Contact</TableHead>
                  <TableHead className="px-3 text-xs">
                    Country / Region
                  </TableHead>
                  <TableHead className="px-3 text-xs">Tax ID</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableEmptyRow colSpan={6} message="No suppliers found." />
              ) : (
                items.map((sup) => (
                  <TableRow key={sup.id}>
                    <TableCell className="font-medium">{sup.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      <div>{sup.contact_name ?? "—"}</div>
                      {sup.email ? (
                        <div className="text-xs">{sup.email}</div>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      {sup.country_code}
                      {sup.region ? ` · ${sup.region}` : ""}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {sup.tax_id ?? "—"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={sup.is_active ? "active" : "inactive"} />
                    </TableCell>
                    <TableCell className="text-right">
                      {canManage ? (
                        <div className="flex justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Edit supplier"
                            onClick={() => openEdit(sup)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Delete supplier"
                            onClick={() => setDeleting(sup)}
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

          <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
            <span>
              Total: {total} · Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
          </div>
        </CardContent>
      </Card>

      <Sheet open={modalOpen} onOpenChange={setModalOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              {editing ? "Edit Supplier" : "Add Supplier"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Provide supplier contact details and country-scoped tax ID if available.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="space-y-4 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="sup_name">Supplier Name *</Label>
                <Input
                  id="sup_name"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sup_contact">Contact Name</Label>
                <Input
                  id="sup_contact"
                  value={form.contact_name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, contact_name: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sup_email">Email</Label>
                <Input
                  id="sup_email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sup_phone">Phone</Label>
                <Input
                  id="sup_phone"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sup_tax_id">Tax ID</Label>
                <Input
                  id="sup_tax_id"
                  value={form.tax_id}
                  onChange={(e) => setForm((p) => ({ ...p, tax_id: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Country *</Label>
                <SearchableSelect
                  value={form.country_code}
                  onValueChange={(v) => setForm((p) => ({ ...p, country_code: v }))}
                  options={COUNTRY_OPTIONS}
                  placeholder="Select country"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sup_region">Region / State</Label>
                <Input
                  id="sup_region"
                  value={form.region}
                  onChange={(e) => setForm((p) => ({ ...p, region: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="sup_address">Address</Label>
                <Input
                  id="sup_address"
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="sup_active"
                checked={form.is_active}
                onCheckedChange={(checked) =>
                  setForm((p) => ({ ...p, is_active: checked === true }))
                }
              />
              <Label htmlFor="sup_active" className="cursor-pointer">
                Active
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
                {editing ? "Save Changes" : "Create Supplier"}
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
        title="Delete Supplier"
        description={`Delete supplier "${deleting?.name ?? ""}"?`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
