import { ModulePlaceholder } from "@/components/common/module-placeholder";

export default function AdminCompaniesPage() {
  return (
    <ModulePlaceholder
      title="B2B Companies & Verification"
      description="Inspect corporate B2B buyer registrations and approve or reject business verification."
      endpoints={[
        "GET /api/v1/companies/:id",
        "PATCH /api/v1/companies/:id/verify",
      ]}
      roles={["super_admin", "platform_admin"]}
    />
  );
}
