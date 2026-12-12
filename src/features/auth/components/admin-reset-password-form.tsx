"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, KeyRound, LockKeyhole, Mail } from "lucide-react";
import { useResetPassword } from "@/features/auth/hooks/use-auth";
import { resetPasswordSchema } from "@/features/auth/schemas/auth.schema";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminResetPasswordForm() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";

  const resetMutation = useResetPassword();
  const [email, setEmail] = React.useState(initialEmail);
  const [code, setCode] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<{
    email?: string;
    code?: string;
    new_password?: string;
    confirm_password?: string;
  }>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [doneMessage, setDoneMessage] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setDoneMessage(null);

    const parsed = resetPasswordSchema.safeParse({
      email,
      code,
      new_password: newPassword,
      confirm_password: confirmPassword,
    });

    if (!parsed.success) {
      const nextErrors: typeof fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof typeof fieldErrors;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      const res = await resetMutation.mutateAsync({
        email: parsed.data.email,
        code: parsed.data.code,
        new_password: parsed.data.new_password,
      });
      setCode("");
      setNewPassword("");
      setConfirmPassword("");
      setDoneMessage(
        res.message ||
          "Your password has been reset and all active sessions were revoked.",
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Unable to reset password. Please check your OTP and try again.");
      }
    }
  };

  return (
    <Card className="w-full max-w-md rounded-md border-border bg-card">
      <CardHeader className="space-y-1">
        <CardTitle className="text-xl font-semibold">
          Set New Admin Password
        </CardTitle>
        <CardDescription className="text-xs">
          Enter the 6-digit OTP sent to your email along with your new password.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {formError ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {formError}
          </div>
        ) : null}

        {doneMessage ? (
          <div className="space-y-3 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs">
            <div className="flex items-start gap-2 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              <p>{doneMessage}</p>
            </div>
            <Button asChild className="w-full rounded-md" size="sm">
              <Link href="/admin/login">Continue to Admin Sign In</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="reset-email">Admin Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@marketplace.local"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.email)}
                  className="rounded-md pl-9"
                />
              </div>
              {fieldErrors.email ? (
                <p className="text-xs text-destructive">{fieldErrors.email}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reset-code">6-Digit OTP Code</Label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id="reset-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.code)}
                  className="rounded-md pl-9 font-mono"
                />
              </div>
              {fieldErrors.code ? (
                <p className="text-xs text-destructive">{fieldErrors.code}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reset-new-password">New Password</Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id="reset-new-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.new_password)}
                  className="rounded-md pl-9"
                />
              </div>
              {fieldErrors.new_password ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.new_password}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reset-confirm-password">Confirm New Password</Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id="reset-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.confirm_password)}
                  className="rounded-md pl-9"
                />
              </div>
              {fieldErrors.confirm_password ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.confirm_password}
                </p>
              ) : null}
            </div>

            <Button
              type="submit"
              disabled={resetMutation.isPending}
              className="w-full rounded-md"
            >
              {resetMutation.isPending ? "Resetting..." : "Reset Password"}
            </Button>
          </form>
        )}

        <div className="pt-1 text-xs">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to Admin Sign In
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
