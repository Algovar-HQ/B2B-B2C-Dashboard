"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { useForgotPassword } from "@/features/auth/hooks/use-auth";
import { forgotPasswordSchema } from "@/features/auth/schemas/auth.schema";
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

export function AdminForgotPasswordForm() {
  const forgotMutation = useForgotPassword();
  const [email, setEmail] = React.useState("");
  const [fieldError, setFieldError] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [sentMessage, setSentMessage] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldError(null);
    setFormError(null);
    setSentMessage(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldError(
        parsed.error.issues[0]?.message ?? "Enter a valid email address",
      );
      return;
    }

    try {
      const res = await forgotMutation.mutateAsync({ email: parsed.data.email });
      setSentMessage(
        res.message ||
          "If an admin account exists for this email, a 6-digit reset OTP has been sent.",
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Unable to request password reset. Please try again.");
      }
    }
  };

  return (
    <Card className="w-full max-w-md rounded-md border-border bg-card">
      <CardHeader className="space-y-1">
        <CardTitle className="text-xl font-semibold">
          Reset Admin Password
        </CardTitle>
        <CardDescription className="text-xs">
          Enter your platform staff email to receive a 6-digit reset OTP code.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {formError ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {formError}
          </div>
        ) : null}

        {sentMessage ? (
          <div className="space-y-3 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs">
            <div className="flex items-start gap-2 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              <p>{sentMessage}</p>
            </div>
            <Button asChild className="w-full rounded-md" size="sm">
              <Link
                href={`/admin/reset-password?email=${encodeURIComponent(email.trim())}`}
              >
                Enter OTP &amp; Set New Password
              </Link>
            </Button>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="forgot-email">Admin Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
              <Input
                id="forgot-email"
                type="email"
                autoComplete="email"
                placeholder="admin@marketplace.local"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(fieldError)}
                className="rounded-md pl-9"
              />
            </div>
            {fieldError ? (
              <p className="text-xs text-destructive">{fieldError}</p>
            ) : null}
          </div>

          <Button
            type="submit"
            disabled={forgotMutation.isPending}
            className="w-full rounded-md"
          >
            {forgotMutation.isPending
              ? "Sending OTP..."
              : "Send Password Reset OTP"}
          </Button>
        </form>

        <div className="flex items-center justify-between pt-1 text-xs">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to Admin Sign In
          </Link>
          <Link
            href="/admin/reset-password"
            className="font-medium text-primary hover:underline"
          >
            Already have an OTP?
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
