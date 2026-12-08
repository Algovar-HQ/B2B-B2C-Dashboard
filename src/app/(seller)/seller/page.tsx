import {
  Calendar,
  CreditCard,
  FileCheck2,
  Package,
  ShoppingBag,
  Store,
  Tag,
  Truck,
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
import { SellerOverviewStatus } from "@/features/sellers/components/seller-overview-status";
import { Button } from "@/components/ui/button";

const todaySellerItems: TodayMetricItem[] = [
  {
    label: "Orders received",
    value: "230",
    caption: "All B2B & B2C orders, excluding open",
    icon: ShoppingBag,
    tone: "primary",
  },
  {
    label: "Delivered",
    value: "198",
    caption: "All sales (inc. tax), before returns",
    icon: Truck,
    tone: "success",
  },
  {
    label: "Money received",
    value: "৳12,989.00",
    caption: "Refunds · Reports · Payouts",
    icon: CreditCard,
    tone: "info",
  },
];

const compactSellerStats: CompactStatItem[] = [
  { label: "Products", value: "45", unit: "Listed", icon: Package },
  { label: "SKUs", value: "119", unit: "variants", icon: Tag },
  { label: "Team", value: "12", unit: "total", icon: Users },
  { label: "KYC Docs", value: "4", unit: "Verified", icon: FileCheck2 },
];

const sellerTrendTabs: MetricTrendTab[] = [
  {
    key: "revenue",
    label: "Revenue",
    value: "$128,420",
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
    key: "orders",
    label: "Orders",
    value: "1,824",
    delta: "+12.1%",
    series: [
      { label: "Sep 1", current: 32, previous: 54 },
      { label: "Sep 6", current: 28, previous: 61 },
      { label: "Sep 11", current: 78, previous: 112 },
      { label: "Sep 16", current: 69, previous: 105 },
      { label: "Sep 21", current: 84, previous: 118 },
      { label: "Sep 30", current: 58, previous: 92 },
    ],
  },
  {
    key: "aov",
    label: "Avg. order value",
    value: "$70.41",
    delta: "+5.6%",
    series: [
      { label: "Sep 1", current: 54, previous: 62 },
      { label: "Sep 6", current: 58, previous: 66 },
      { label: "Sep 11", current: 72, previous: 78 },
      { label: "Sep 16", current: 68, previous: 74 },
      { label: "Sep 21", current: 74, previous: 80 },
      { label: "Sep 30", current: 70, previous: 76 },
    ],
  },
];

const sellerBreakdownItems: BreakdownItem[] = [
  { label: "Website (B2C)", sharePercent: 58.0, value: "$74,480" },
  { label: "B2B Wholesale", sharePercent: 18.0, value: "$23,120" },
  { label: "Marketplace", sharePercent: 13.0, value: "$16,690" },
  { label: "Direct RFQ", sharePercent: 7.0, value: "$8,990" },
  { label: "Physical Store", sharePercent: 4.0, value: "$5,140" },
];

export default function SellerOverviewPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Dashboard"
        description="Seller Storefront · Last 30 days · Compared with previous period (sample layout preview)"
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8 rounded-md text-xs">
              <Store className="size-3.5 text-muted-foreground" />
              <span>Storefront</span>
            </Button>
            <Button variant="outline" size="sm" className="h-8 rounded-md text-xs">
              <Calendar className="size-3.5 text-muted-foreground" />
              <span>Last 30 days</span>
            </Button>
          </div>
        }
      />

      <SellerOverviewStatus />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <TodaySummaryCard items={todaySellerItems} />
          <CompactStatStrip items={compactSellerStats} />
        </div>
        <div className="lg:col-span-4">
          <AttentionCard
            count={4}
            subject="Pending KYC steps"
            description="Complete store verification documents and payout setup to unlock live settlements."
            actionLabel="Complete verifications"
            actionHref="/seller/verifications"
          />
        </div>
      </div>

      <SellerOverviewStatus />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <MetricTrendCard tabs={sellerTrendTabs} />
        </div>
        <div className="lg:col-span-4">
          <ChannelBreakdownCard
            title="Sales by channel"
            periodLabel="Last 30 days"
            metricCaption="Net sales"
            headlineValue="$128,420"
            items={sellerBreakdownItems}
            footerLabel="Manage store profile"
            footerHref="/seller/profile"
          />
        </div>
      </div>
    </div>
  );
}
