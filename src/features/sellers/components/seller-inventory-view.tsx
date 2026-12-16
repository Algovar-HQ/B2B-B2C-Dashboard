"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  Boxes,
  ClipboardCheck,
  Loader2,
  PackagePlus,
  Plus,
  ScrollText,
  Search,
  Store,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMySellerQuery } from "../api/sellers.api";
import {
  type InventoryLevelDto,
  type SupplierPoDto,
  useCreateGoodsReceipt,
  useCreateStockAdjustment,
  useCreateSupplierPo,
  useGoodsReceipts,
  useInventoryLevels,
  useInventoryOptions,
  useStockMovements,
  useSupplierPos,
  useUpdateReorderPoint,
} from "../api/seller-inventory.api";

export function SellerInventoryView() {
  const { data: seller, isLoading: loadingSeller } = useMySellerQuery();
  const sellerId = seller?.id;

  const [tab, setTab] = React.useState("levels");
  const [invPage, setInvPage] = React.useState(1);
  const [invSearch, setInvSearch] = React.useState("");
  const [invWarehouse, setInvWarehouse] = React.useState("");
  const [lowStockOnly, setLowStockOnly] = React.useState(false);

  const [poPage, setPoPage] = React.useState(1);
  const [grnPage, setGrnPage] = React.useState(1);
  const [movPage, setMovPage] = React.useState(1);
  const [movWarehouse, setMovWarehouse] = React.useState("");

  // Dialogs
  const [adjustOpen, setAdjustOpen] = React.useState(false);
  const [adjWarehouse, setAdjWarehouse] = React.useState("");
  const [adjVariant, setAdjVariant] = React.useState("");
  const [adjOnHand, setAdjOnHand] = React.useState("0");
  const [adjReserved, setAdjReserved] = React.useState("0");
  const [adjReason, setAdjReason] = React.useState("");

  const [reorderTarget, setReorderTarget] =
    React.useState<InventoryLevelDto | null>(null);
  const [reorderValue, setReorderValue] = React.useState("");

  const [poOpen, setPoOpen] = React.useState(false);
  const [poSupplier, setPoSupplier] = React.useState("");
  const [poWarehouse, setPoWarehouse] = React.useState("");
  const [poCurrency, setPoCurrency] = React.useState("USD");
  const [poExchangeRate, setPoExchangeRate] = React.useState("");
  const [poExpectedOn, setPoExpectedOn] = React.useState("");
  const [poNotes, setPoNotes] = React.useState("");
  const [poItems, setPoItems] = React.useState<
    Array<{ listing_variant_id: string; quantity: string; unit_cost: string }>
  >([]);

  const [grnTarget, setGrnTarget] = React.useState<SupplierPoDto | null>(null);
  const [grnNotes, setGrnNotes] = React.useState("");
  const [grnItems, setGrnItems] = React.useState<
    Array<{
      supplier_purchase_order_item_id: string;
      label: string;
      remaining: string;
      received_qty: string;
      accepted_qty: string;
      rejected_qty: string;
    }>
  >([]);

  const { data: options } = useInventoryOptions(sellerId);
  const { data: invData, isLoading: loadingInv } = useInventoryLevels(
    sellerId,
    {
      page: invPage,
      warehouse_id: invWarehouse,
      search: invSearch,
      low_stock: lowStockOnly,
    },
  );
  const { data: poData, isLoading: loadingPo } = useSupplierPos(sellerId, {
    page: poPage,
  });
  const { data: grnData, isLoading: loadingGrn } = useGoodsReceipts(sellerId, {
    page: grnPage,
  });
  const { data: movData, isLoading: loadingMov } = useStockMovements(sellerId, {
    page: movPage,
    warehouse_id: movWarehouse,
  });

  const adjustMutation = useCreateStockAdjustment(sellerId);
  const reorderMutation = useUpdateReorderPoint(sellerId);
  const createPoMutation = useCreateSupplierPo(sellerId);
  const createGrnMutation = useCreateGoodsReceipt(sellerId);

  const warehouseOptions = React.useMemo(
    () =>
      (options?.warehouses ?? []).map((w) => ({
        value: w.id,
        label: `${w.name} (${w.code})`,
      })),
    [options?.warehouses],
  );
  const supplierOptions = React.useMemo(
    () =>
      (options?.suppliers ?? []).map((s) => ({
        value: s.id,
        label: `${s.name} (${s.country_code})`,
      })),
    [options?.suppliers],
  );
  const variantOptions = React.useMemo(
    () =>
      (options?.listing_variants ?? []).map((v) => ({
        value: v.id,
        label: `${v.sku} — ${v.product_name} (${v.variant_name})`,
      })),
    [options?.listing_variants],
  );
  const currencyOptions = React.useMemo(
    () =>
      (options?.currencies ?? []).map((c) => ({
        value: c.code,
        label: `${c.code} — ${c.name}`,
      })),
    [options?.currencies],
  );

  const openAdjust = () => {
    setAdjWarehouse(warehouseOptions[0]?.value ?? "");
    setAdjVariant(variantOptions[0]?.value ?? "");
    setAdjOnHand("0");
    setAdjReserved("0");
    setAdjReason("");
    setAdjustOpen(true);
  };

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adjustMutation.mutateAsync({
        warehouse_id: adjWarehouse,
        listing_variant_id: adjVariant,
        on_hand_delta: adjOnHand.trim() || "0",
        reserved_delta: adjReserved.trim() || "0",
        reason: adjReason.trim(),
      });
      toast.success("Stock adjusted and recorded in ledger.");
      setAdjustOpen(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to adjust stock.",
      );
    }
  };

  const handleSaveReorder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reorderTarget) return;
    try {
      await reorderMutation.mutateAsync({
        inventoryId: reorderTarget.id,
        reorderPoint: reorderValue.trim() || null,
      });
      toast.success("Reorder point updated.");
      setReorderTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update reorder point.",
      );
    }
  };

  const openCreatePo = () => {
    setPoSupplier(supplierOptions[0]?.value ?? "");
    setPoWarehouse(warehouseOptions[0]?.value ?? "");
    setPoCurrency(seller?.default_currency_code ?? "USD");
    setPoExchangeRate("");
    setPoExpectedOn("");
    setPoNotes("");
    setPoItems(
      variantOptions[0]
        ? [
            {
              listing_variant_id: variantOptions[0].value,
              quantity: "10",
              unit_cost: "0",
            },
          ]
        : [],
    );
    setPoOpen(true);
  };

  const handleCreatePo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPoMutation.mutateAsync({
        supplier_id: poSupplier,
        warehouse_id: poWarehouse,
        currency_code: poCurrency,
        exchange_rate: poExchangeRate.trim() || undefined,
        expected_on: poExpectedOn || null,
        notes: poNotes.trim() || null,
        status: "ordered",
        items: poItems,
      });
      toast.success("Supplier purchase order created.");
      setPoOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create PO.");
    }
  };

  const openGrnModal = (po: SupplierPoDto) => {
    setGrnTarget(po);
    setGrnNotes("");
    setGrnItems(
      po.items.map((item) => {
        const rem = Math.max(
          0,
          Number(item.quantity) - Number(item.received_accepted_qty),
        );
        return {
          supplier_purchase_order_item_id: item.id,
          label: `${item.sku} (${item.variant_name})`,
          remaining: String(rem),
          received_qty: String(rem),
          accepted_qty: String(rem),
          rejected_qty: "0",
        };
      }),
    );
  };

  const handleCreateGrn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grnTarget) return;
    try {
      await createGrnMutation.mutateAsync({
        supplier_purchase_order_id: grnTarget.id,
        notes: grnNotes.trim() || null,
        items: grnItems.map((item) => ({
          supplier_purchase_order_item_id: item.supplier_purchase_order_item_id,
          received_qty: item.received_qty.trim() || "0",
          accepted_qty: item.accepted_qty.trim() || "0",
          rejected_qty: item.rejected_qty.trim() || "0",
        })),
      });
      toast.success("Goods received and stock updated.");
      setGrnTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to receive goods.",
      );
    }
  };

  if (loadingSeller) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!seller) {
    return (
      <Card className="rounded-md border-border bg-card shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Store className="size-4 text-primary" />
            Store Onboarding Required
          </CardTitle>
          <CardDescription className="text-xs">
            Complete store onboarding before managing inventory and procurement.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="sm" className="rounded-md text-xs">
            <Link href="/seller/onboarding">Go to Store Onboarding</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Inventory & Procurement"
        description="Track warehouse stock levels, make audited adjustments, issue supplier POs, and receive goods (GRN)."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-md text-xs"
              onClick={openAdjust}
            >
              <ArrowLeftRight className="size-3.5" />
              Adjust Stock
            </Button>
            <Button
              size="sm"
              className="rounded-md text-xs"
              onClick={openCreatePo}
            >
              <PackagePlus className="size-3.5" />
              New Supplier PO
            </Button>
          </div>
        }
      />

      <Tabs
        value={tab}
        onValueChange={setTab}
        orientation="vertical"
        className="grid gap-4 lg:grid-cols-12 lg:items-start"
      >
        <Card className="rounded-md border-border bg-card p-2 shadow-none lg:col-span-3">
          <TabsList className="flex h-auto w-full flex-col items-stretch gap-1 bg-transparent p-0">
            <TabsTrigger
              value="levels"
              className="w-full justify-start gap-2 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <Boxes className="size-3.5" />
              Inventory Levels
            </TabsTrigger>
            <TabsTrigger
              value="pos"
              className="w-full justify-start gap-2 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <PackagePlus className="size-3.5" />
              Supplier POs
            </TabsTrigger>
            <TabsTrigger
              value="grns"
              className="w-full justify-start gap-2 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <ClipboardCheck className="size-3.5" />
              Goods Receipts (GRN)
            </TabsTrigger>
            <TabsTrigger
              value="movements"
              className="w-full justify-start gap-2 rounded-sm px-3 py-2 text-xs data-[state=active]:bg-sidebar-accent data-[state=active]:text-sidebar-accent-foreground data-[state=active]:shadow-none"
            >
              <ScrollText className="size-3.5" />
              Stock Ledger
            </TabsTrigger>
          </TabsList>
        </Card>

        <div className="min-w-0 lg:col-span-9">
          <TabsContent value="levels" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardContent className="space-y-3 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search SKU, product, or warehouse..."
                      value={invSearch}
                      onChange={(e) => {
                        setInvSearch(e.target.value);
                        setInvPage(1);
                      }}
                      className="h-9 rounded-md pl-8 text-xs"
                    />
                  </div>
                  <div className="w-full sm:w-56">
                    <SearchableSelect
                      options={[
                        { value: "", label: "All Warehouses" },
                        ...warehouseOptions,
                      ]}
                      value={invWarehouse}
                      onValueChange={(v) => {
                        setInvWarehouse(v);
                        setInvPage(1);
                      }}
                      placeholder="All Warehouses"
                    />
                  </div>
                  <label className="flex items-center gap-2 whitespace-nowrap text-xs font-medium">
                    <Checkbox
                      checked={lowStockOnly}
                      onCheckedChange={(c) => {
                        setLowStockOnly(Boolean(c));
                        setInvPage(1);
                      }}
                    />
                    Low stock
                  </label>
                </div>
                <div className="overflow-hidden rounded-md border border-border">
                  <Table>
                    <TableHeader className="bg-muted/40">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="px-3 text-xs">
                          SKU / Product
                        </TableHead>
                        <TableHead className="px-3 text-xs">
                          Warehouse
                        </TableHead>
                        <TableHead className="px-3 text-xs">On Hand</TableHead>
                        <TableHead className="px-3 text-xs">Reserved</TableHead>
                        <TableHead className="px-3 text-xs">
                          Available
                        </TableHead>
                        <TableHead className="px-3 text-xs">
                          Reorder Pt
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                  <TableBody>
                    {loadingInv ? (
                      <TableEmptyRow colSpan={6} message="Loading stock..." />
                    ) : (invData?.data ?? []).length === 0 ? (
                      <TableEmptyRow
                        colSpan={6}
                        message="No inventory records yet. Use Adjust Stock or receive a Supplier PO."
                      />
                    ) : (
                      (invData?.data ?? []).map((row) => (
                        <TableRow key={row.id}>
                          <TableCell>
                            <p className="font-mono text-xs font-medium">
                              {row.sku}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {row.product_name} ({row.variant_name})
                            </p>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm">{row.warehouse_name}</p>
                            <p className="text-xs text-muted-foreground">
                              {row.warehouse_code}
                            </p>
                          </TableCell>
                          <TableCell>
                            {row.on_hand} {row.unit_code}
                          </TableCell>
                          <TableCell>{row.reserved}</TableCell>
                          <TableCell className="font-medium">
                            {row.available}{" "}
                            {row.is_low_stock && (
                              <Badge variant="destructive" className="ml-1">
                                Low
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setReorderTarget(row);
                                setReorderValue(row.reorder_point ?? "");
                              }}
                            >
                              {row.reorder_point ?? "Set"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pos" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="text-sm font-semibold">
                  Supplier Purchase Orders
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                <div className="overflow-hidden rounded-md border border-border">
                  <Table>
                    <TableHeader className="bg-muted/40">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="px-3 text-xs">
                          PO Number
                        </TableHead>
                        <TableHead className="px-3 text-xs">
                          Supplier / Warehouse
                        </TableHead>
                        <TableHead className="px-3 text-xs">Total</TableHead>
                        <TableHead className="px-3 text-xs">Status</TableHead>
                        <TableHead className="px-3 text-right text-xs">
                          Action
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                  <TableBody>
                    {loadingPo ? (
                      <TableEmptyRow colSpan={5} message="Loading POs..." />
                    ) : (poData?.data ?? []).length === 0 ? (
                      <TableEmptyRow
                        colSpan={5}
                        message="No supplier purchase orders yet."
                      />
                    ) : (
                      (poData?.data ?? []).map((po) => (
                        <TableRow key={po.id}>
                          <TableCell>
                            <p className="font-mono text-sm font-medium">
                              {po.po_number}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {po.items_count} item(s) · {po.receipts_count} GRN
                            </p>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm">{po.supplier_name}</p>
                            <p className="text-xs text-muted-foreground">
                              → {po.warehouse_name}
                            </p>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm font-medium">
                              {po.currency_code} {po.total}
                            </p>
                            {po.currency_code !== po.base_currency_code && (
                              <p className="text-xs text-muted-foreground">
                                Base: {po.base_currency_code} {po.base_total}
                              </p>
                            )}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={po.status} />
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={
                                po.status === "cancelled" ||
                                po.status === "received"
                              }
                              onClick={() => openGrnModal(po)}
                            >
                              Receive Goods
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
                {poData?.meta && poData.meta.total_pages > 1 && (
                  <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
                    <span>
                      Page {poData.meta.page} of {poData.meta.total_pages}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-md text-xs"
                        disabled={poData.meta.page <= 1}
                        onClick={() => setPoPage((p) => p - 1)}
                      >
                        Prev
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-md text-xs"
                        disabled={poData.meta.page >= poData.meta.total_pages}
                        onClick={() => setPoPage((p) => p + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="grns" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="text-sm font-semibold">
                  Goods Receipt Notes (GRN)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                <div className="overflow-hidden rounded-md border border-border">
                  <Table>
                    <TableHeader className="bg-muted/40">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="px-3 text-xs">
                          GRN Number
                        </TableHead>
                        <TableHead className="px-3 text-xs">
                          PO / Supplier
                        </TableHead>
                        <TableHead className="px-3 text-xs">
                          Warehouse
                        </TableHead>
                        <TableHead className="px-3 text-xs">Items</TableHead>
                        <TableHead className="px-3 text-xs">
                          Received At
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                  <TableBody>
                    {loadingGrn ? (
                      <TableEmptyRow colSpan={5} message="Loading GRNs..." />
                    ) : (grnData?.data ?? []).length === 0 ? (
                      <TableEmptyRow
                        colSpan={5}
                        message="No goods receipts recorded yet."
                      />
                    ) : (
                      (grnData?.data ?? []).map((grn) => (
                        <TableRow key={grn.id}>
                          <TableCell className="font-mono text-sm font-medium">
                            {grn.grn_number}
                          </TableCell>
                          <TableCell>
                            <p className="font-mono text-xs">{grn.po_number}</p>
                            <p className="text-xs text-muted-foreground">
                              {grn.supplier_name}
                            </p>
                          </TableCell>
                          <TableCell>{grn.warehouse_name}</TableCell>
                          <TableCell>
                            {grn.items.map((i) => (
                              <p key={i.id} className="text-xs">
                                {i.sku}: +{i.accepted_qty} acc
                                {Number(i.rejected_qty) > 0
                                  ? ` / ${i.rejected_qty} rej`
                                  : ""}
                              </p>
                            ))}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {new Date(grn.received_at).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
                {grnData?.meta && grnData.meta.total_pages > 1 && (
                  <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
                    <span>
                      Page {grnData.meta.page} of {grnData.meta.total_pages}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-md text-xs"
                        disabled={grnData.meta.page <= 1}
                        onClick={() => setGrnPage((p) => p - 1)}
                      >
                        Prev
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-md text-xs"
                        disabled={grnData.meta.page >= grnData.meta.total_pages}
                        onClick={() => setGrnPage((p) => p + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="movements" className="mt-0">
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border px-4 py-3">
                <CardTitle className="text-sm font-semibold">
                  Stock Movement Audit Ledger
                </CardTitle>
                <div className="w-56">
                  <SearchableSelect
                    options={[
                      { value: "", label: "All Warehouses" },
                      ...warehouseOptions,
                    ]}
                    value={movWarehouse}
                    onValueChange={(v) => {
                      setMovWarehouse(v);
                      setMovPage(1);
                    }}
                    placeholder="All Warehouses"
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                <div className="overflow-hidden rounded-md border border-border">
                  <Table>
                    <TableHeader className="bg-muted/40">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="px-3 text-xs">SKU</TableHead>
                        <TableHead className="px-3 text-xs">
                          Warehouse
                        </TableHead>
                        <TableHead className="px-3 text-xs">
                          On-Hand Δ
                        </TableHead>
                        <TableHead className="px-3 text-xs">
                          Reserved Δ
                        </TableHead>
                        <TableHead className="px-3 text-xs">Reason</TableHead>
                        <TableHead className="px-3 text-xs">When</TableHead>
                      </TableRow>
                    </TableHeader>
                  <TableBody>
                    {loadingMov ? (
                      <TableEmptyRow colSpan={6} message="Loading ledger..." />
                    ) : (movData?.data ?? []).length === 0 ? (
                      <TableEmptyRow
                        colSpan={6}
                        message="No stock movements recorded yet."
                      />
                    ) : (
                      (movData?.data ?? []).map((m) => (
                        <TableRow key={m.id}>
                          <TableCell className="font-mono text-xs">
                            {m.sku}
                          </TableCell>
                          <TableCell className="text-sm">
                            {m.warehouse_name}
                          </TableCell>
                          <TableCell
                            className={
                              Number(m.on_hand_delta) >= 0
                                ? "font-medium text-success"
                                : "font-medium text-destructive"
                            }
                          >
                            {Number(m.on_hand_delta) > 0 ? "+" : ""}
                            {m.on_hand_delta}
                          </TableCell>
                          <TableCell>{m.reserved_delta}</TableCell>
                          <TableCell className="text-xs">
                            {m.reason ?? "—"}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {new Date(m.created_at).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
                {movData?.meta && movData.meta.total_pages > 1 && (
                  <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
                    <span>
                      Page {movData.meta.page} of {movData.meta.total_pages}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-md text-xs"
                        disabled={movData.meta.page <= 1}
                        onClick={() => setMovPage((p) => p - 1)}
                      >
                        Prev
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-md text-xs"
                        disabled={movData.meta.page >= movData.meta.total_pages}
                        onClick={() => setMovPage((p) => p + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>

      {/* Adjust Stock Drawer */}
      <Sheet open={adjustOpen} onOpenChange={setAdjustOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">Manual Stock Adjustment</SheetTitle>
            <SheetDescription className="text-xs">
              Updates inventory level and writes an immutable audit entry in
              stock movements.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleAdjust} className="space-y-4 p-4">
            <div className="space-y-2">
              <Label>Warehouse *</Label>
              <SearchableSelect
                options={warehouseOptions}
                value={adjWarehouse}
                onValueChange={setAdjWarehouse}
                placeholder="Select warehouse..."
              />
            </div>
            <div className="space-y-2">
              <Label>Listing Variant (SKU) *</Label>
              <SearchableSelect
                options={variantOptions}
                value={adjVariant}
                onValueChange={setAdjVariant}
                placeholder="Select SKU..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>On-Hand Delta</Label>
                <Input
                  value={adjOnHand}
                  onChange={(e) => setAdjOnHand(e.target.value)}
                  placeholder="e.g. 10 or -2"
                />
              </div>
              <div className="space-y-2">
                <Label>Reserved Delta</Label>
                <Input
                  value={adjReserved}
                  onChange={(e) => setAdjReserved(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Reason *</Label>
              <Input
                value={adjReason}
                onChange={(e) => setAdjReason(e.target.value)}
                placeholder="e.g. Opening stock / Cycle count"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setAdjustOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                disabled={adjustMutation.isPending}
              >
                {adjustMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Apply Adjustment
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Reorder Point Drawer */}
      <Sheet
        open={Boolean(reorderTarget)}
        onOpenChange={(open) => {
          if (!open) setReorderTarget(null);
        }}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-sm">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">Update Reorder Point</SheetTitle>
            <SheetDescription className="text-xs">
              {reorderTarget?.sku} @ {reorderTarget?.warehouse_name}
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveReorder} className="space-y-4 p-4">
            <div className="space-y-2">
              <Label>Reorder Point (leave blank to clear)</Label>
              <Input
                value={reorderValue}
                onChange={(e) => setReorderValue(e.target.value)}
                placeholder="e.g. 10"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setReorderTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                disabled={reorderMutation.isPending}
              >
                Save
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Create Supplier PO Drawer */}
      <Sheet open={poOpen} onOpenChange={setPoOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              New Supplier Purchase Order
            </SheetTitle>
            <SheetDescription className="text-xs">
              Record inbound stock order with currency &amp; FX snapshot.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleCreatePo} className="space-y-4 p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Supplier *</Label>
                <SearchableSelect
                  options={supplierOptions}
                  value={poSupplier}
                  onValueChange={setPoSupplier}
                  placeholder="Select supplier..."
                />
              </div>
              <div className="space-y-2">
                <Label>Destination Warehouse *</Label>
                <SearchableSelect
                  options={warehouseOptions}
                  value={poWarehouse}
                  onValueChange={setPoWarehouse}
                  placeholder="Select warehouse..."
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Currency *</Label>
                <SearchableSelect
                  options={currencyOptions}
                  value={poCurrency}
                  onValueChange={setPoCurrency}
                  placeholder="Currency..."
                />
              </div>
              <div className="space-y-2">
                <Label>FX Rate (optional)</Label>
                <Input
                  value={poExchangeRate}
                  onChange={(e) => setPoExchangeRate(e.target.value)}
                  placeholder="Auto / 1"
                />
              </div>
              <div className="space-y-2">
                <Label>Expected On</Label>
                <Input
                  type="date"
                  value={poExpectedOn}
                  onChange={(e) => setPoExpectedOn(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Line Items *</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPoItems((prev) => [
                      ...prev,
                      {
                        listing_variant_id: variantOptions[0]?.value ?? "",
                        quantity: "1",
                        unit_cost: "0",
                      },
                    ])
                  }
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  Add Line
                </Button>
              </div>
              {poItems.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-[1fr_90px_110px_auto] items-center gap-2"
                >
                  <SearchableSelect
                    options={variantOptions}
                    value={item.listing_variant_id}
                    onValueChange={(v) =>
                      setPoItems((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, listing_variant_id: v } : row,
                        ),
                      )
                    }
                    placeholder="Select SKU..."
                  />
                  <Input
                    value={item.quantity}
                    placeholder="Qty"
                    onChange={(e) =>
                      setPoItems((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, quantity: e.target.value } : row,
                        ),
                      )
                    }
                  />
                  <Input
                    value={item.unit_cost}
                    placeholder="Unit cost"
                    onChange={(e) =>
                      setPoItems((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, unit_cost: e.target.value } : row,
                        ),
                      )
                    }
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() =>
                      setPoItems((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Input
                value={poNotes}
                onChange={(e) => setPoNotes(e.target.value)}
                placeholder="Optional PO notes"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setPoOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                disabled={createPoMutation.isPending}
              >
                {createPoMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Create PO
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      {/* Receive Goods (GRN) Drawer */}
      <Sheet
        open={Boolean(grnTarget)}
        onOpenChange={(open) => {
          if (!open) setGrnTarget(null);
        }}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">
              Receive Goods — {grnTarget?.po_number}
            </SheetTitle>
            <SheetDescription className="text-xs">
              received_qty must equal accepted_qty + rejected_qty. Accepted
              quantities increment warehouse on_hand atomically.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleCreateGrn} className="space-y-4 p-4">
            <div className="grid grid-cols-[1fr_90px_90px_90px] gap-2 px-1 text-xs font-medium text-muted-foreground">
              <span>SKU (Remaining)</span>
              <span>Received</span>
              <span>Accepted</span>
              <span>Rejected</span>
            </div>
            {grnItems.map((item, idx) => (
              <div
                key={item.supplier_purchase_order_item_id}
                className="grid grid-cols-[1fr_90px_90px_90px] items-center gap-2"
              >
                <span className="truncate text-xs">
                  {item.label} (rem {item.remaining})
                </span>
                <Input
                  value={item.received_qty}
                  onChange={(e) =>
                    setGrnItems((prev) =>
                      prev.map((row, i) =>
                        i === idx
                          ? { ...row, received_qty: e.target.value }
                          : row,
                      ),
                    )
                  }
                />
                <Input
                  value={item.accepted_qty}
                  onChange={(e) =>
                    setGrnItems((prev) =>
                      prev.map((row, i) =>
                        i === idx
                          ? { ...row, accepted_qty: e.target.value }
                          : row,
                      ),
                    )
                  }
                />
                <Input
                  value={item.rejected_qty}
                  onChange={(e) =>
                    setGrnItems((prev) =>
                      prev.map((row, i) =>
                        i === idx
                          ? { ...row, rejected_qty: e.target.value }
                          : row,
                      ),
                    )
                  }
                />
              </div>
            ))}
            <div className="space-y-2">
              <Label>GRN Notes</Label>
              <Input
                value={grnNotes}
                onChange={(e) => setGrnNotes(e.target.value)}
                placeholder="Optional inspection note"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setGrnTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                disabled={createGrnMutation.isPending}
              >
                {createGrnMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Post GRN
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
