import * as React from "react";
import { Loader2 } from "lucide-react";
import { SellerListingDetailView } from "@/features/sellers/components/seller-listing-detail-view";

async function ListingDetailContent({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  const { listingId } = await params;
  return <SellerListingDetailView listingId={listingId} />;
}

export default function SellerListingDetailPage({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <ListingDetailContent params={params} />
    </React.Suspense>
  );
}
