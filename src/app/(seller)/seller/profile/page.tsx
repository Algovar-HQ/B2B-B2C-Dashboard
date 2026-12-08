import { ModulePlaceholder } from "@/components/common/module-placeholder";

export default function SellerProfilePage() {
  return (
    <ModulePlaceholder
      title="Store Profile & Policies"
      description="Update store identity, contact details, return policies, and shipping policies."
      endpoints={[
        "GET /api/v1/sellers/:id",
        "PATCH /api/v1/sellers/:id",
        "GET /api/v1/sellers/:id/policies",
        "POST /api/v1/sellers/:id/policies",
      ]}
      roles={["seller_owner", "seller_manager", "seller_staff"]}
    />
  );
}
