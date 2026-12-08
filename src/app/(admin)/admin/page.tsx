import {
  Building2,
  Calendar,
  CheckCircle2,
  PackageCheck,
  ShieldCheck,
  Store,
  UserPlus,
  Users,
} from "lucide-react";
import {
  MetricTrendCard,
  type MetricTrendTab,
} from "@/components/charts/metric-trend-card";
import { AttentionCard } from "@/components/common/attention-card";
import {
  ChannelBreakdownCard,
  type BreakdownItem,
} from "@/components/common/channel-breakdown-card";
import {
  CompactStatStrip,
  type CompactStatItem,
} from "@/components/common/compact-stat-strip";
import { PageHeader } from "@/components/common/page-header";
import {
  TodaySummaryCard,
  type TodayMetricItem,
} from "@/components/common/today-summary-card";
import { Button } from "@/components/ui/button";

const todayAdminItems: TodayMetricItem[] = [
  {
    label: "New users",
    value: "230",
    caption: "Customers, B2B buyers & sellers",
    icon: UserPlus,
    tone: "primary",
  },
  {
    label: "Verified stores",
    value: "198",
    caption: "Approved seller storefronts",
    icon: CheckCircle2,
    tone: "success",
  },
  {
    label: "Platform volume",
    value: "৳12,989.00",
    caption: "B2B & B2C settlement preview",
    icon: PackageCheck,
    tone: "info",
  },
];

const compactAdminStats: CompactStatItem[] = [
  { label: "Total Users", value: "1,420", unit: "Accounts", icon: Users },
  { label: "Seller Stores", value: "119", unit: "Active", icon: Store },
  { label: "B2B Companies", value: "45", unit: "Verified", icon: Building2 },
  { label: "Platform Staff", value: "12", unit: "Admins", icon: ShieldCheck },
];

const adminTrendTabs: MetricTrendTab[] = [
  {
    key: "verifications",
    label: "Verifications",
    value: "1,824",
    delta: "+18.4%",
    series: [
      { label: "Sep 1", current: 28, previous: 78 },
      { label: "Sep 6", current: 6, previous: 76 },
      { label: "Sep 11", current: 94, previous: 149 },
      { label: "Sep 16", current: 64, previous: 143 },
      { label: "Sep 21", current: 60, previous: 145 },
      { label: "Sep 30", current: 18, previous: 98 },
    ],
  },
  {
    key: "sellers",
    label: "New sellers",
    value: "342",
    delta: "+12.1%",
    series: [
      { label: "Sep 1", current: 18, previous: 42 },
      { label: "Sep 6", current: 24, previous: 51 },
      { label: "Sep 11", current: 46, previous: 68 },
      { label: "Sep 16", current: 39, previous: 61 },
      { label: "Sep 21", current: 52, previous: 74 },
      { label: "Sep 30", current: 44, previous: 59 },
    ],
  },
  {
    key: "documents",
    label: "Docs reviewed",
    value: "704",
    delta: "+5.6%",
    series: [
      { label: "Sep 1", current: 40, previous: 62 },
      { label: "Sep 6", current: 54, previous: 71 },
      { label: "Sep 11", current: 82, previous: 96 },
      { label: "Sep 16", current: 76, previous: 89 },
      { label: "Sep 21", current: 88, previous: 95 },
      { label: "Sep 30", current: 68, previous: 82 },
    ],
  },
];

const adminBreakdownItems: BreakdownItem[] = [
  { label: "Seller KYC", sharePercent: 48.0, value: "684" },
  { label: "B2B Companies", sharePercent: 22.0, value: "312" },
  { label: "Trade Licenses", sharePercent: 14.0, value: "198" },
  { label: "Tax Certificates", sharePercent: 10.0, value: "142" },
  { label: "Bank Proofs", sharePercent: 6.0, value: "84" },
];

export default function AdminOverviewPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Dashboard"
        description="Platform Admin · Last 30 days · Compared with previous period (sample layout preview)"
        actions={
          <Button variant="outline" size="sm" className="h-8 rounded-md text-xs">
            <Calendar className="size-3.5 text-muted-foreground" />
            <span>Last 30 days</span>
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <TodaySummaryCard items={todayAdminItems} />
          <CompactStatStrip items={compactAdminStats} />
        </div>
        <div className="lg:col-span-4">
          <AttentionCard
            count={10}
            subject="Pending KYC reviews"
            description="Review seller and B2B company verification documents waiting for approval."
            actionLabel="Review documents"
            actionHref="/admin/documents"
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <MetricTrendCard tabs={adminTrendTabs} />
        </div>
        <div className="lg:col-span-4">
          <ChannelBreakdownCard
            title="Verification queue"
            periodLabel="Last 30 days"
            metricCaption="Total submissions"
            headlineValue="1,420"
            items={adminBreakdownItems}
            footerLabel="View all documents"
            footerHref="/admin/documents"
          />
        </div>
      </div>
    </div>
  );
}
