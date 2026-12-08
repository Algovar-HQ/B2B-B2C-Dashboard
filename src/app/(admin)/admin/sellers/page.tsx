import { ModulePlaceholder } from "@/components/common/module-placeholder";

export default function AdminSellersPage() {
  return (
    <ModulePlaceholder
      title="Seller Stores & Approvals"
      description="Review seller store onboarding submissions, KYC status, and approve or reject verification."
      endpoints={[
        "GET /api/v1/sellers/:id",
        "GET /api/v1/sellers/:id/verifications",
        "PATCH /api/v1/sellers/:id/verify",
      ]}
      roles={["super_admin", "platform_admin"]}
    />
  );
}
