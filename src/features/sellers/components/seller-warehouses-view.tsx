"use client";

import * as React from "react";
import Link from "next/link";
import {
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Store,
  Trash2,
  Warehouse,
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
  useCreateWarehouseMutation,
  useDeleteWarehouseMutation,
  useMySellerQuery,
  useSellerWarehousesQuery,
  useSetDefaultWarehouseMutation,
  useUpdateWarehouseMutation,
  type WarehouseDto,
} from "@/features/sellers/api/sellers.api";
import {
  createWarehouseSchema,
  updateWarehouseSchema,
} from "@/features/sellers/schemas/sellers.schema";
import { COUNTRY_OPTIONS } from "@/lib/data/intl-options";

interface WarehouseFormState {
  name: string;
  code: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  postal_code: string;
  country_code: string;
  is_default: boolean;
  is_active: boolean;
}

const EMPTY_FORM: WarehouseFormState = {
  name: "",
  code: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  region: "",
  postal_code: "",
  country_code: "",
  is_default: false,
  is_active: true,
};

export function SellerWarehousesView() {
  const mySellerQuery = useMySellerQuery();
  const seller = mySellerQuery.data;
  const canManage =
    seller?.my_role === "seller_owner" || seller?.my_role === "seller_manager";

  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const limit = 15;

  const warehousesQuery = useSellerWarehousesQuery(seller?.id, {
    page,
    limit,
    search: search.trim() || undefined,
  });

  const createMutation = useCreateWarehouseMutation(seller?.id);
  const updateMutation = useUpdateWarehouseMutation(seller?.id);
  const setDefaultMutation = useSetDefaultWarehouseMutation(seller?.id);
  const deleteMutation = useDeleteWarehouseMutation(seller?.id);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<WarehouseDto | null>(null);
  const [deleting, setDeleting] = React.useState<WarehouseDto | null>(null);
  const [form, setForm] = React.useState<WarehouseFormState>(EMPTY_FORM);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, country_code: seller?.country_code ?? "" });
    setModalOpen(true);
  };

  const openEdit = (wh: WarehouseDto) => {
    setEditing(wh);
    setForm({
      name: wh.name,
      code: wh.code,
      phone: wh.phone ?? "",
      line1: wh.line1,
      line2: wh.line2 ?? "",
      city: wh.city,
      region: wh.region ?? "",
      postal_code: wh.postal_code ?? "",
      country_code: wh.country_code,
      is_default: wh.is_default,
      is_active: wh.is_active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      const parsed = updateWarehouseSchema.safeParse({
        ...form,
        phone: form.phone.trim() === "" ? null : form.phone,
        line2: form.line2.trim() === "" ? null : form.line2,
        region: form.region.trim() === "" ? null : form.region,
        postal_code: form.postal_code.trim() === "" ? null : form.postal_code,
      });
      if (!parsed.success) {
        toast.error(parsed.error.issues[0]?.message ?? "Invalid warehouse data.");
        return;
      }
      try {
        await updateMutation.mutateAsync({
          warehouseId: editing.id,
          input: parsed.data,
        });
        toast.success("Warehouse updated.");
        setModalOpen(false);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update warehouse.");
      }
      return;
    }

    const parsed = createWarehouseSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid warehouse data.");
      return;
    }
    try {
      await createMutation.mutateAsync(parsed.data);
      toast.success("Warehouse created.");
      setModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create warehouse.");
    }
  };

  const handleSetDefault = async (wh: WarehouseDto) => {
    try {
      await setDefaultMutation.mutateAsync(wh.id);
      toast.success(`${wh.name} set as default warehouse.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to set default warehouse.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      toast.success("Warehouse deleted.");
      setDeleting(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete warehouse.");
    }
  };

  if (mySellerQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading warehouses...
      </div>
    );
  }

  if (!seller) {
    return (
      <Card className="rounded-md border-border bg-card shadow-none">
        <CardHeader>
          <CardTitle className="text-base">No Seller Store Found</CardTitle>
          <CardDescription className="text-xs">
            Complete store onboarding before creating warehouses.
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

  const data = warehousesQuery.data;
  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.total_pages ?? 1;
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Warehouses"
        description="Configure fulfillment centers, storage locations, and your default shipping warehouse."
        actions={
          canManage ? (
            <Button
              size="sm"
              className="rounded-md text-xs"
              onClick={openCreate}
            >
              <Plus className="size-3.5" />
              Add Warehouse
            </Button>
          ) : null
        }
      />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardHeader className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Warehouse className="size-4" />
              Store Warehouses
            </CardTitle>
            <CardDescription className="text-xs">
              Required for inventory tracking and order fulfillment.
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-9 rounded-md pl-8 text-xs"
              placeholder="Search warehouses..."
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
                  <TableHead className="px-3 text-xs">Code</TableHead>
                  <TableHead className="px-3 text-xs">Name</TableHead>
                  <TableHead className="px-3 text-xs">Location</TableHead>
                  <TableHead className="px-3 text-xs">Default</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableEmptyRow colSpan={6} message="No warehouses found." />
              ) : (
                items.map((wh) => (
                  <TableRow key={wh.id}>
                    <TableCell className="font-mono text-xs">{wh.code}</TableCell>
                    <TableCell className="font-medium">{wh.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {wh.city}
                      {wh.region ? `, ${wh.region}` : ""} · {wh.country_code}
                    </TableCell>
                    <TableCell>
                      {wh.is_default ? <Badge>Default</Badge> : "—"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={wh.is_active ? "active" : "inactive"} />
                    </TableCell>
                    <TableCell className="text-right">
                      {canManage ? (
                        <div className="flex justify-end gap-1">
                          {!wh.is_default ? (
                            <Button
                              size="sm"
                              variant="outline"
                              loading={setDefaultMutation.isPending}
                              onClick={() => void handleSetDefault(wh)}
                            >
                              <Star className="mr-1 size-3.5" />
                              Set Default
                            </Button>
                          ) : null}
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Edit warehouse"
                            onClick={() => openEdit(wh)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Delete warehouse"
                            onClick={() => setDeleting(wh)}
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
              {editing ? "Edit Warehouse" : "Add Warehouse"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Each warehouse requires a unique code and active operating country.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSubmit} className="space-y-4 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="wh_name">Name *</Label>
                <Input
                  id="wh_name"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="wh_code">Code *</Label>
                <Input
                  id="wh_code"
                  placeholder="WH-US-01"
                  value={form.code}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))
                  }
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="wh_line1">Address Line 1 *</Label>
                <Input
                  id="wh_line1"
                  value={form.line1}
                  onChange={(e) => setForm((p) => ({ ...p, line1: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="wh_line2">Address Line 2</Label>
                <Input
                  id="wh_line2"
                  value={form.line2}
                  onChange={(e) => setForm((p) => ({ ...p, line2: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="wh_city">City *</Label>
                <Input
                  id="wh_city"
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="wh_region">Region / State</Label>
                <Input
                  id="wh_region"
                  value={form.region}
                  onChange={(e) => setForm((p) => ({ ...p, region: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="wh_postal">Postal Code</Label>
                <Input
                  id="wh_postal"
                  value={form.postal_code}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, postal_code: e.target.value }))
                  }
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

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="wh_phone">Phone</Label>
                <Input
                  id="wh_phone"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="wh_default"
                  checked={form.is_default}
                  onCheckedChange={(checked) =>
                    setForm((p) => ({ ...p, is_default: checked === true }))
                  }
                />
                <Label htmlFor="wh_default" className="cursor-pointer">
                  Default warehouse
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="wh_active"
                  checked={form.is_active}
                  onCheckedChange={(checked) =>
                    setForm((p) => ({ ...p, is_active: checked === true }))
                  }
                />
                <Label htmlFor="wh_active" className="cursor-pointer">
                  Active
                </Label>
              </div>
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
                {editing ? "Save Changes" : "Create Warehouse"}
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
        title="Delete Warehouse"
        description={`Delete warehouse "${deleting?.name ?? ""}" (${deleting?.code ?? ""})?`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
