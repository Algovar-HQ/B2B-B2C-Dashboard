import { ModulePlaceholder } from "@/components/common/module-placeholder";

export default function SellerVerificationsPage() {
  return (
    <ModulePlaceholder
      title="Seller KYC Verifications"
      description="Upload required business documents and submit your store for platform verification."
      endpoints={[
        "GET /api/v1/documents/types",
        "POST /api/v1/documents",
        "GET /api/v1/sellers/:id/verifications",
        "POST /api/v1/sellers/:id/verifications",
      ]}
      roles={["seller_owner", "seller_manager"]}
    />
  );
}
