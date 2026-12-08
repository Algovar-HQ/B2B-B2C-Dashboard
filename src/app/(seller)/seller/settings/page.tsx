import { ModulePlaceholder } from "@/components/common/module-placeholder";

export default function SellerSettingsPage() {
  return (
    <ModulePlaceholder
      title="Account & Security Settings"
      description="Manage personal profile, password, MFA authentication, and active sessions."
      endpoints={[
        "GET /api/v1/users/me",
        "PATCH /api/v1/users/me",
        "POST /api/v1/auth/password/change",
        "POST /api/v1/auth/mfa/setup",
        "GET /api/v1/auth/sessions",
      ]}
      roles={["seller", "seller_owner", "seller_manager", "seller_staff"]}
    />
  );
}
