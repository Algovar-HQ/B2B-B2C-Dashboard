"use client";

import * as React from "react";
import { FileText, Plus } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  useCreateSellerPolicyMutation,
  useSellerPoliciesQuery,
} from "@/features/sellers/api/sellers.api";
import { createSellerPolicySchema } from "@/features/sellers/schemas/sellers.schema";

const POLICY_TYPES = [
  { value: "return", label: "Return & Refund Policy" },
  { value: "shipping", label: "Shipping Policy" },
  { value: "warranty", label: "Warranty Policy" },
  { value: "b2b_terms", label: "B2B Wholesale Terms" },
];

export function SellerPoliciesPanel({
  sellerId,
  canEdit,
}: {
  sellerId: string;
  canEdit: boolean;
}) {
  const policiesQuery = useSellerPoliciesQuery(sellerId);
  const createMutation = useCreateSellerPolicyMutation(sellerId);

  const [open, setOpen] = React.useState(false);
  const [type, setType] = React.useState<"return" | "shipping" | "warranty" | "b2b_terms">(
    "return",
  );
  const [returnWindowDays, setReturnWindowDays] = React.useState("");
  const [content, setContent] = React.useState("");

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createSellerPolicySchema.safeParse({
      type,
      content,
      return_window_days: returnWindowDays,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid policy details.");
      return;
    }

    try {
      await createMutation.mutateAsync(parsed.data);
      toast.success("New policy version published.");
      setOpen(false);
      setContent("");
      setReturnWindowDays("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to publish policy.");
    }
  };

  const policies = policiesQuery.data ?? [];

  return (
    <Card className="rounded-md border-border bg-card py-0 shadow-none">
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border px-4 py-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <FileText className="size-4" />
            Versioned Store Policies
          </CardTitle>
          <CardDescription className="text-xs">
            Each published policy creates an immutable versioned snapshot for buyer transparency.
          </CardDescription>
        </div>
        {canEdit ? (
          <Button
            size="sm"
            className="rounded-md text-xs"
            onClick={() => setOpen(true)}
          >
            <Plus className="size-3.5" />
            Publish Policy
          </Button>
        ) : null}
      </CardHeader>
      <CardContent className="p-4">
        <div className="overflow-hidden rounded-md border border-border">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-3 text-xs">Type</TableHead>
                <TableHead className="px-3 text-xs">Version</TableHead>
                <TableHead className="px-3 text-xs">Return Window</TableHead>
                <TableHead className="px-3 text-xs">Content</TableHead>
                <TableHead className="px-3 text-xs">Effective From</TableHead>
              </TableRow>
            </TableHeader>
          <TableBody>
            {policies.length === 0 ? (
              <TableEmptyRow colSpan={5} message="No store policies published yet." />
            ) : (
              policies.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium capitalize">
                    {p.type.replace(/_/g, " ")}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">v{p.version}</Badge>
                  </TableCell>
                  <TableCell>
                    {p.return_window_days !== null ? `${p.return_window_days} days` : "—"}
                  </TableCell>
                  <TableCell className="max-w-md truncate text-muted-foreground">
                    {p.content}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(p.effective_from).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        </div>
      </CardContent>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">Publish Store Policy</SheetTitle>
            <SheetDescription className="text-xs">
              Publishing increments the version number automatically for the selected policy type.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handlePublish} className="space-y-4 p-4">
            <div className="space-y-1.5">
              <Label>Policy Type *</Label>
              <SearchableSelect
                value={type}
                onValueChange={(v) =>
                  setType(v as "return" | "shipping" | "warranty" | "b2b_terms")
                }
                options={POLICY_TYPES}
              />
            </div>

            {type === "return" ? (
              <div className="space-y-1.5">
                <Label htmlFor="return_window_days">Return Window (Days)</Label>
                <Input
                  id="return_window_days"
                  type="number"
                  min={0}
                  max={365}
                  placeholder="e.g. 14"
                  value={returnWindowDays}
                  onChange={(e) => setReturnWindowDays(e.target.value)}
                />
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="policy_content">Policy Content *</Label>
              <textarea
                id="policy_content"
                rows={5}
                className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Write clear terms for buyers..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={createMutation.isPending}
              >
                Publish Version
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </Card>
  );
}
