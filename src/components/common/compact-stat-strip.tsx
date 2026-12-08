import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export interface CompactStatItem {
  label: string;
  value: string;
  unit: string;
  icon: LucideIcon;
}

export function CompactStatStrip({ items }: { items: CompactStatItem[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card
            key={item.label}
            className="rounded-md border-border bg-card py-3 shadow-none"
          >
            <CardContent className="flex items-center gap-3 px-3.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-sm border border-border bg-muted text-muted-foreground">
                <Icon className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[11px] text-muted-foreground">
                  {item.label}
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-base font-semibold tracking-tight text-foreground tabular-nums">
                    {item.value}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {item.unit}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
