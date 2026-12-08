import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export interface BreakdownItem {
  label: string;
  sharePercent: number;
  value: string;
}

interface ChannelBreakdownCardProps {
  title: string;
  periodLabel: string;
  metricCaption: string;
  headlineValue: string;
  items: BreakdownItem[];
  footerLabel: string;
  footerHref: string;
}

const SEGMENT_OPACITIES = [1, 0.72, 0.5, 0.34, 0.22];

export function ChannelBreakdownCard({
  title,
  periodLabel,
  metricCaption,
  headlineValue,
  items,
  footerLabel,
  footerHref,
}: ChannelBreakdownCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between rounded-md border-border bg-card py-4 shadow-none">
      <div className="space-y-4">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 px-4 py-0">
          <CardTitle className="text-sm font-medium text-foreground">
            {title}
          </CardTitle>
          <span className="text-xs text-muted-foreground">{periodLabel}</span>
        </CardHeader>

        <CardContent className="space-y-4 px-4">
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">{metricCaption}</p>
            <p className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
              {headlineValue}
            </p>
            {/* Segmented horizontal bar using global --chart-1 variable */}
            <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-sm bg-muted">
              {items.map((item, idx) => (
                <div
                  key={item.label}
                  style={{
                    width: `${item.sharePercent}%`,
                    backgroundColor: "var(--chart-1)",
                    opacity: SEGMENT_OPACITIES[idx] ?? 0.2,
                  }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            {items.map((item, idx) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="size-2 shrink-0 rounded-xs"
                    style={{
                      backgroundColor: "var(--chart-1)",
                      opacity: SEGMENT_OPACITIES[idx] ?? 0.2,
                    }}
                  />
                  <span className="truncate font-medium text-foreground">
                    {item.label}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-4 tabular-nums">
                  <span className="text-muted-foreground">
                    {item.sharePercent.toFixed(1)}%
                  </span>
                  <span className="w-16 text-right font-medium text-foreground">
                    {item.value}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </div>

      <div className="space-y-3 px-4 pt-4">
        <Separator />
        <div className="flex justify-end">
          <Link
            href={footerHref}
            className="text-xs font-medium text-primary hover:underline"
          >
            {footerLabel}
          </Link>
        </div>
      </div>
    </Card>
  );
}
