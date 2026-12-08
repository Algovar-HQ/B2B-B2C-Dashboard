import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface AttentionCardProps {
  title?: string;
  timeframeLabel?: string;
  count: string | number;
  subject: string;
  description: string;
  actionLabel: string;
  actionHref: string;
}

export function AttentionCard({
  title = "Needs attention",
  timeframeLabel = "All dates",
  count,
  subject,
  description,
  actionLabel,
  actionHref,
}: AttentionCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between rounded-md border-attention-border bg-attention py-4 text-attention-foreground shadow-none">
      <CardContent className="flex h-full flex-col justify-between gap-4 px-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
              <AlertCircle className="size-3.5 text-primary" />
              {title}
            </span>
            <span className="text-[11px] text-muted-foreground">
              {timeframeLabel}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                {count}
              </span>
              <span className="text-xs font-medium text-foreground">
                {subject}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
        </div>

        <Button
          asChild
          className="h-9 w-full rounded-md bg-primary text-xs font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
