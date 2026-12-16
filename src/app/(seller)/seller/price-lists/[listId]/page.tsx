import * as React from "react";
import { Loader2 } from "lucide-react";
import { SellerPriceListDetailView } from "@/features/sellers/components/seller-price-list-detail-view";

async function PriceListDetailContent({
  params,
}: {
  params: Promise<{ listId: string }>;
}) {
  const { listId } = await params;
  return <SellerPriceListDetailView listId={listId} />;
}

export default function SellerPriceListDetailPage({
  params,
}: {
  params: Promise<{ listId: string }>;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <PriceListDetailContent params={params} />
    </React.Suspense>
  );
}
