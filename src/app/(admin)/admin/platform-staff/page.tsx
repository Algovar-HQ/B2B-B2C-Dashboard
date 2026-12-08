import { ModulePlaceholder } from "@/components/common/module-placeholder";

export default function AdminPlatformStaffPage() {
  return (
    <ModulePlaceholder
      title="Platform Staff & Invitations"
      description="Invite platform administrators, revoke pending invitations, and manage staff roles."
      endpoints={[
        "GET /api/v1/platform-staff",
        "PATCH /api/v1/platform-staff/:userId",
        "DELETE /api/v1/platform-staff/:userId",
        "GET /api/v1/platform-staff/invitations",
        "POST /api/v1/platform-staff/invitations",
        "DELETE /api/v1/platform-staff/invitations/:invitationId",
      ]}
      roles={["super_admin", "platform_admin"]}
    />
  );
}
