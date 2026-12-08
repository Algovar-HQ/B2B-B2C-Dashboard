import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

export type MetricTone = "primary" | "success" | "info" | "warning";

export interface TodayMetricItem {
  label: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  tone: MetricTone;
}

const TONE_CLASSES: Record<MetricTone, string> = {
  primary: "bg-primary/12 text-primary",
  success: "bg-success/12 text-success",
  info: "bg-info/12 text-info",
  warning: "bg-warning/15 text-warning-foreground dark:text-warning",
};

interface TodaySummaryCardProps {
  heading?: string;
  statusText?: string;
  items: TodayMetricItem[];
}

export function TodaySummaryCard({
  heading = "Today",
  statusText = "Live · updated just now",
  items,
}: TodaySummaryCardProps) {
  return (
    <Card className="rounded-md border-border bg-card py-4 shadow-none">
      <CardContent className="space-y-3 px-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-medium text-foreground">{heading}</h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-xs bg-success" />
            {statusText}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex flex-col justify-between rounded-md border border-border bg-background/60 p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-sm",
                      TONE_CLASSES[item.tone],
                    )}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    {item.label}
                  </span>
                </div>

                <div className="pt-3">
                  <p className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                    {item.value}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {item.caption}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
