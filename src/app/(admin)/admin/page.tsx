import { Building2, FileCheck2, Store, Users } from "lucide-react";
import { ChartCard } from "@/components/charts/chart-card";
import {
  OverviewAreaChart,
  type OverviewSeriesPoint,
} from "@/components/charts/overview-area-chart";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const adminChartData: OverviewSeriesPoint[] = [
  { label: "Mon", primary: 14, secondary: 8 },
  { label: "Tue", primary: 22, secondary: 12 },
  { label: "Wed", primary: 19, secondary: 15 },
  { label: "Thu", primary: 28, secondary: 18 },
  { label: "Fri", primary: 35, secondary: 21 },
  { label: "Sat", primary: 26, secondary: 17 },
  { label: "Sun", primary: 31, secondary: 24 },
];

const kpiCards = [
  {
    title: "Total Users",
    value: "—",
    hint: "Connect GET /api/v1/users",
    icon: Users,
    status: "active",
  },
  {
    title: "Seller Stores",
    value: "—",
    hint: "Seller verification & status",
    icon: Store,
    status: "pending_review",
  },
  {
    title: "B2B Companies",
    value: "—",
    hint: "Corporate KYC pipeline",
    icon: Building2,
    status: "under_review",
  },
  {
    title: "KYC Documents",
    value: "—",
    hint: "Connect GET /api/v1/documents",
    icon: FileCheck2,
    status: "submitted",
  },
];

export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Super Admin Overview"
        description="Platform-wide users, verification queues, and compliance monitoring."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="rounded-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {item.title}
                </CardTitle>
                <Icon className="size-4 text-primary" />
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-2xl font-semibold tracking-tight">
                  {item.value}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    {item.hint}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <ChartCard
        title="Onboarding & Verification Throughput"
        description="Sample Recharts visualization using global CSS variable tokens (ready for live metrics)."
      >
        <OverviewAreaChart
          data={adminChartData}
          primaryLabel="Seller Verifications"
          secondaryLabel="B2B Company Reviews"
        />
      </ChartCard>
    </div>
  );
}
