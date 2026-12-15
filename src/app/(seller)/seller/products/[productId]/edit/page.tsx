import { Suspense } from "react";
import { SellerProductEditor } from "@/features/sellers/components/seller-product-editor";

async function EditSellerProductContent({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  return <SellerProductEditor productId={productId} />;
}

export default function EditSellerProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-xs text-muted-foreground">
          Loading product editor...
        </div>
      }
    >
      <EditSellerProductContent params={params} />
    </Suspense>
  );
}
