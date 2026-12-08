import { ModulePlaceholder } from "@/components/common/module-placeholder";

export default function AdminSettingsPage() {
  return (
    <ModulePlaceholder
      title="Admin Account & Security"
      description="Manage personal profile, password changes, MFA setup, and active device sessions."
      endpoints={[
        "GET /api/v1/users/me",
        "PATCH /api/v1/users/me",
        "POST /api/v1/auth/password/change",
        "POST /api/v1/auth/mfa/setup",
        "GET /api/v1/auth/sessions",
      ]}
      roles={["super_admin", "platform_admin"]}
    />
  );
}
