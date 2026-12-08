import { ModulePlaceholder } from "@/components/common/module-placeholder";

export default function SellerOnboardingPage() {
  return (
    <ModulePlaceholder
      title="Store Onboarding"
      description="Create a seller storefront or view existing stores linked to your account."
      endpoints={["POST /api/v1/sellers", "GET /api/v1/sellers/mine"]}
      roles={["seller", "seller_owner", "super_admin", "platform_admin"]}
    />
  );
}
