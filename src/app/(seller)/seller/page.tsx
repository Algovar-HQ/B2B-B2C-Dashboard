import { CreditCard, FileCheck2, ShieldCheck, Store } from "lucide-react";
import { ChartCard } from "@/components/charts/chart-card";
import {
  OverviewAreaChart,
  type OverviewSeriesPoint,
} from "@/components/charts/overview-area-chart";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const sellerChartData: OverviewSeriesPoint[] = [
  { label: "Mon", primary: 12000, secondary: 8400 },
  { label: "Tue", primary: 15800, secondary: 10200 },
  { label: "Wed", primary: 14100, secondary: 11800 },
  { label: "Thu", primary: 21500, secondary: 14900 },
  { label: "Fri", primary: 24300, secondary: 17100 },
  { label: "Sat", primary: 19600, secondary: 13200 },
  { label: "Sun", primary: 26800, secondary: 18900 },
];

const sellerSummaryCards = [
  {
    title: "Store Status",
    value: "Pending",
    hint: "Connect GET /api/v1/sellers/mine",
    icon: Store,
    status: "pending_review",
  },
  {
    title: "KYC Documents",
    value: "0 / 4",
    hint: "Trade license, TIN, ID, Bank proof",
    icon: FileCheck2,
    status: "submitted",
  },
  {
    title: "Team Members",
    value: "—",
    hint: "Owner, Manager, Staff roles",
    icon: ShieldCheck,
    status: "active",
  },
  {
    title: "Payout Setup",
    value: "—",
    hint: "Bank & MFS payout methods",
    icon: CreditCard,
    status: "draft",
  },
];

export default function SellerOverviewPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Seller Store Overview"
        description="Monitor store onboarding, KYC compliance, team access, and commercial readiness."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {sellerSummaryCards.map((item) => {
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
        title="B2B & B2C Volume Preview"
        description="Sample Recharts series using global theme variables (ready for orders & revenue endpoints)."
      >
        <OverviewAreaChart
          data={sellerChartData}
          primaryLabel="B2B Volume"
          secondaryLabel="B2C Volume"
        />
      </ChartCard>
    </div>
  );
}
