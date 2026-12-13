import { Suspense } from "react";
import { CategorySchemaView } from "@/features/admin-taxonomy/components/category-schema-view";

async function CategorySchemaContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CategorySchemaView categoryId={id} />;
}

export default function AdminCategorySchemaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-muted-foreground">Loading schema...</div>}>
      <CategorySchemaContent params={params} />
    </Suspense>
  );
}
