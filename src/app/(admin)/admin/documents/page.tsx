import { ModulePlaceholder } from "@/components/common/module-placeholder";

export default function AdminDocumentsPage() {
  return (
    <ModulePlaceholder
      title="KYC Document Review Queue"
      description="Inspect uploaded seller and company compliance documents and record review decisions."
      endpoints={[
        "GET /api/v1/documents/types",
        "GET /api/v1/documents",
        "GET /api/v1/documents/:id",
        "GET /api/v1/documents/:id/download",
        "PATCH /api/v1/documents/:id/review",
      ]}
      roles={["super_admin", "platform_admin"]}
    />
  );
}
