"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

export interface TrendPoint {
  label: string;
  current: number;
  previous: number;
}

export interface MetricTrendTab {
  key: string;
  label: string;
  value: string;
  delta: string;
  series: TrendPoint[];
}

const TIMEFRAMES = ["7D", "30D", "90D", "12M"] as const;

interface MetricTrendCardProps {
  tabs: MetricTrendTab[];
  currentLegendLabel?: string;
  previousLegendLabel?: string;
  height?: number;
}

export function MetricTrendCard({
  tabs,
  currentLegendLabel = "Last 30 days",
  previousLegendLabel = "Previous period",
  height = 260,
}: MetricTrendCardProps) {
  const [activeKey, setActiveKey] = React.useState(tabs[0]?.key ?? "");
  const [timeframe, setTimeframe] =
    React.useState<(typeof TIMEFRAMES)[number]>("30D");

  const activeTab = tabs.find((tab) => tab.key === activeKey) ?? tabs[0];
  const chartId = React.useId().replace(/:/g, "");

  return (
    <Card className="rounded-md border-border bg-card py-0 shadow-none">
      {/* Top Metric Tabs + Timeframe Selector */}
      <div className="flex flex-col justify-between gap-3 border-b border-border px-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-stretch gap-6">
          {tabs.map((tab) => {
            const isActive = tab.key === activeTab?.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveKey(tab.key)}
                className={cn(
                  "cursor-pointer border-b-2 py-3.5 text-left transition-colors",
                  isActive
                    ? "border-primary"
                    : "border-transparent hover:border-border",
                )}
              >
                <p className="text-xs font-medium text-muted-foreground">
                  {tab.label}
                </p>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-lg font-semibold tracking-tight text-foreground tabular-nums">
                    {tab.value}
                  </span>
                  <span className="text-xs font-medium text-success tabular-nums">
                    {tab.delta}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="inline-flex w-fit items-center rounded-md border border-border bg-muted/60 p-0.5 mb-3 sm:mb-0">
          {TIMEFRAMES.map((tf) => {
            const selected = tf === timeframe;
            return (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={cn(
                  "cursor-pointer rounded-sm px-2.5 py-1 text-xs font-medium transition-colors",
                  selected
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tf}
              </button>
            );
          })}
        </div>
      </div>

      <CardContent className="space-y-4 p-4">
        {/* Hollow Circle Legend Markers matching reference chart */}
        <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span className="inline-flex items-center">
              <span className="h-0.5 w-2 bg-chart-2" />
              <span className="size-2 rounded-sm border-2 border-chart-2 bg-card" />
              <span className="h-0.5 w-2 bg-chart-2" />
            </span>
            {currentLegendLabel}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="inline-flex items-center">
              <span className="h-0.5 w-2 bg-chart-1" />
              <span className="size-2 rounded-sm border-2 border-chart-1 bg-card" />
              <span className="h-0.5 w-2 bg-chart-1" />
            </span>
            {previousLegendLabel}
          </span>
        </div>

        <div style={{ width: "100%", height }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={activeTab?.series ?? []}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id={`grad-primary-${chartId}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--chart-1)"
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--chart-1)"
                    stopOpacity={0.02}
                  />
                </linearGradient>
                <linearGradient
                  id={`grad-secondary-${chartId}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--chart-2)"
                    stopOpacity={0.24}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--chart-2)"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  borderColor: "var(--border)",
                  borderRadius: "var(--radius-md)",
                  color: "var(--popover-foreground)",
                  fontSize: "12px",
                }}
              />
              <Area
                type="linear"
                dataKey="previous"
                name={previousLegendLabel}
                stroke="var(--chart-1)"
                strokeWidth={2}
                fill={`url(#grad-primary-${chartId})`}
                dot={{
                  r: 3.5,
                  fill: "var(--card)",
                  stroke: "var(--chart-1)",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 5,
                  fill: "var(--card)",
                  stroke: "var(--chart-1)",
                  strokeWidth: 2,
                }}
              />
              <Area
                type="linear"
                dataKey="current"
                name={currentLegendLabel}
                stroke="var(--chart-2)"
                strokeWidth={2}
                fill={`url(#grad-secondary-${chartId})`}
                dot={{
                  r: 3.5,
                  fill: "var(--card)",
                  stroke: "var(--chart-2)",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 5,
                  fill: "var(--card)",
                  stroke: "var(--chart-2)",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
