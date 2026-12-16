import * as React from "react";
import { AdminResetPasswordForm } from "@/features/auth/components/admin-reset-password-form";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminResetPasswordPage() {
  return (
    <React.Suspense fallback={<Skeleton className="h-96 w-full max-w-md rounded-md" />}>
      <AdminResetPasswordForm />
    </React.Suspense>
  );
}
