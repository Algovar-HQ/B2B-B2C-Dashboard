import { Badge } from "@/components/ui/badge";

type StatusVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "success"
  | "warning"
  | "info";

const STATUS_VARIANT_MAP: Record<string, StatusVariant> = {
  active: "success",
  approved: "success",
  verified: "success",
  completed: "success",
  pending: "warning",
  pending_review: "warning",
  under_review: "info",
  submitted: "info",
  draft: "secondary",
  inactive: "secondary",
  suspended: "destructive",
  rejected: "destructive",
  revoked: "destructive",
  locked: "destructive",
};

export function StatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const normalized = status.toLowerCase();
  const variant = STATUS_VARIANT_MAP[normalized] ?? "outline";
  const display = label ?? status.replace(/_/g, " ");

  return (
    <Badge variant={variant} className="capitalize rounded-sm">
      {display}
    </Badge>
  );
}
