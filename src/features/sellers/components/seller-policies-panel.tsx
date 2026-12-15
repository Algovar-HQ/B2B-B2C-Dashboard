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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <FileText className="size-4" />
            Versioned Store Policies
          </CardTitle>
          <CardDescription>
            Each published policy creates an immutable versioned snapshot for buyer transparency.
          </CardDescription>
        </div>
        {canEdit ? (
          <Button onClick={() => setOpen(true)}>
            <Plus className="mr-2 size-4" />
            Publish Policy
          </Button>
        ) : null}
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Version</TableHead>
              <TableHead>Return Window</TableHead>
              <TableHead>Content</TableHead>
              <TableHead>Effective From</TableHead>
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
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Publish Store Policy</DialogTitle>
            <DialogDescription>
              Publishing increments the version number automatically for the selected policy type.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePublish} className="space-y-4">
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

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={createMutation.isPending}>
                Publish Version
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
