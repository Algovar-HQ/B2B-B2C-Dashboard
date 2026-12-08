import { ModulePlaceholder } from "@/components/common/module-placeholder";

export default function SellerTeamPage() {
  return (
    <ModulePlaceholder
      title="Store Team & Invitations"
      description="Invite managers and staff members to your store and manage role assignments."
      endpoints={[
        "GET /api/v1/sellers/:id/members",
        "PATCH /api/v1/sellers/:id/members/:memberId",
        "DELETE /api/v1/sellers/:id/members/:memberId",
        "GET /api/v1/sellers/:id/invitations",
        "POST /api/v1/sellers/:id/invitations",
        "DELETE /api/v1/sellers/:id/invitations/:invitationId",
      ]}
      roles={["seller_owner"]}
    />
  );
}
