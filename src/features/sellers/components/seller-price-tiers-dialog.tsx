"use client";

import * as React from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ListingVariantDto } from "../api/seller-listings.api";
import { usePriceTiers, useReplacePriceTiers } from "../api/seller-pricing.api";

interface TierDraft {
  min_qty: string;
  unit_price: string;
}

export function SellerPriceTiersDialog({
  sellerId,
  variant,
  open,
  onOpenChange,
}: {
  sellerId: string | undefined;
  variant: ListingVariantDto | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const tiersQuery = usePriceTiers(
    open ? sellerId : undefined,
    open ? variant?.id : undefined,
  );
  const replaceTiers = useReplacePriceTiers(sellerId, variant?.id);
  const [rows, setRows] = React.useState<TierDraft[]>([]);
  const hydratedRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!open || !variant) {
      hydratedRef.current = null;
      return;
    }
    if (tiersQuery.data && hydratedRef.current !== variant.id) {
      hydratedRef.current = variant.id;
      setRows(
        tiersQuery.data.map((t) => ({
          min_qty: t.min_qty,
          unit_price: t.unit_price,
        })),
      );
    }
  }, [open, variant, tiersQuery.data]);

  const handleAddRow = () => {
    const lastQty = rows.length > 0 ? Number(rows[rows.length - 1].min_qty) : 0;
    const nextQty = lastQty >= 10 ? String(lastQty * 2) : "10";
    setRows((prev) => [
      ...prev,
      {
        min_qty: nextQty,
        unit_price: variant?.wholesale_price ?? variant?.retail_price ?? "",
      },
    ]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cleaned = rows.map((r) => ({
        min_qty: r.min_qty.trim(),
        unit_price: r.unit_price.trim(),
      }));
      await replaceTiers.mutateAsync(cleaned);
      toast.success("Quantity price tiers saved.");
      onOpenChange(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save price tiers.",
      );
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="text-base">
            Quantity-Break Price Tiers
          </SheetTitle>
          <SheetDescription className="text-xs">
            {variant
              ? `${variant.product_variant_name} (${variant.sku}) · Currency: ${variant.currency_code} (${variant.currency_minor_unit} decimals). Enter tiers in strictly ascending min_qty order.`
              : "Configure wholesale volume pricing breaks."}
          </SheetDescription>
        </SheetHeader>

        <div className="p-4">
          {tiersQuery.isLoading ? (
            <div className="flex h-32 items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                {rows.length === 0 ? (
                  <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                    No volume tiers configured. Add a tier to offer discounted
                    unit prices for larger orders.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-[1fr_1fr_auto] gap-2 px-1 text-xs font-medium text-muted-foreground">
                      <Label>Min Qty ({variant?.unit_code})</Label>
                      <Label>Unit Price ({variant?.currency_code})</Label>
                      <span className="w-8" />
                    </div>
                    {rows.map((row, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-[1fr_1fr_auto] items-center gap-2"
                      >
                        <Input
                          value={row.min_qty}
                          placeholder="e.g. 10"
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, min_qty: e.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                        <Input
                          value={row.unit_price}
                          placeholder="e.g. 125.00"
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, unit_price: e.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() =>
                            setRows((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </>
                )}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={handleAddRow}
              >
                <Plus className="size-3.5" />
                Add Tier
              </Button>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-md text-xs"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="rounded-md text-xs"
                  disabled={replaceTiers.isPending}
                >
                  {replaceTiers.isPending && (
                    <Loader2 className="size-3.5 animate-spin" />
                  )}
                  Save Tiers
                </Button>
              </div>
            </form>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
