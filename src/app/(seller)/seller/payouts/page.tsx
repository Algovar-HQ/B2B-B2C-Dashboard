import { ModulePlaceholder } from "@/components/common/module-placeholder";

export default function SellerPayoutsPage() {
  return (
    <ModulePlaceholder
      title="Payout Methods"
      description="Configure verified bank accounts and mobile financial service (MFS) settlement methods."
      endpoints={[
        "GET /api/v1/sellers/:id/payout-methods",
        "POST /api/v1/sellers/:id/payout-methods",
      ]}
      roles={["seller_owner"]}
    />
  );
}
