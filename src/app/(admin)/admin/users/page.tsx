import { ModulePlaceholder } from "@/components/common/module-placeholder";

export default function AdminUsersPage() {
  return (
    <ModulePlaceholder
      title="Users & RBAC Management"
      description="Inspect accounts, assign roles, update account status, unlock locked users, and reset MFA."
      endpoints={[
        "GET /api/v1/users",
        "GET /api/v1/users/:id",
        "PATCH /api/v1/users/:id/roles",
        "PATCH /api/v1/users/:id/status",
        "POST /api/v1/users/:id/unlock",
        "POST /api/v1/users/:id/mfa/reset",
      ]}
      roles={["super_admin", "platform_admin"]}
    />
  );
}
