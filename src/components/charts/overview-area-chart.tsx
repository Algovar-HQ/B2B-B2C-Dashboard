"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface OverviewSeriesPoint {
  label: string;
  primary: number;
  secondary?: number;
}

interface OverviewAreaChartProps {
  data: OverviewSeriesPoint[];
  primaryLabel: string;
  secondaryLabel?: string;
  height?: number;
}

export function OverviewAreaChart({
  data,
  primaryLabel,
  secondaryLabel,
  height = 260,
}: OverviewAreaChartProps) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
        >
          <CartesianGrid
            stroke="var(--border)"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            stroke="var(--muted-foreground)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="var(--muted-foreground)"
            fontSize={12}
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
            type="monotone"
            dataKey="primary"
            name={primaryLabel}
            stroke="var(--chart-1)"
            fill="var(--chart-1)"
            fillOpacity={0.16}
            strokeWidth={2}
          />
          {secondaryLabel ? (
            <Area
              type="monotone"
              dataKey="secondary"
              name={secondaryLabel}
              stroke="var(--chart-2)"
              fill="var(--chart-2)"
              fillOpacity={0.12}
              strokeWidth={2}
            />
          ) : null}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
