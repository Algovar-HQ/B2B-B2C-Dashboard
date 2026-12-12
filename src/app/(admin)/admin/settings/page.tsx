import { ModulePlaceholder } from "@/components/common/module-placeholder";

export default function AdminSettingsPage() {
  return (
    <ModulePlaceholder
      title="Platform Settings"
      description="Configure global platform settings: general metadata, localization & base currency, checkout rules, commission defaults, security policy, and maintenance mode."
      endpoints={[
        "GET /api/v1/admin/settings",
        "GET /api/v1/admin/settings/:key",
        "PUT /api/v1/admin/settings/:key",
        "PATCH /api/v1/admin/settings",
      ]}
      roles={["super_admin", "platform_admin"]}
    />
  );
}
