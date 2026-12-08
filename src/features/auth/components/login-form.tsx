"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LockKeyhole, Mail } from "lucide-react";
import { ApiError } from "@/lib/api/errors";
import { getDefaultPortalPath } from "@/lib/auth/permissions";
import { authApi } from "@/features/auth/api/auth.api";
import { useLogin } from "@/features/auth/hooks/use-auth";
import { loginSchema } from "@/features/auth/schemas/auth.schema";
import { useAuthContext } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function isSafeInternalRedirect(nextPath: string | null): nextPath is string {
  return Boolean(
    nextPath &&
      nextPath.startsWith("/") &&
      !nextPath.startsWith("//") &&
      !nextPath.startsWith("/login"),
  );
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");

  const loginMutation = useLogin();
  const { setPendingMfaToken, setAuthenticatedUser } = useAuthContext();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "email" && !nextErrors.email) nextErrors.email = issue.message;
        if (key === "password" && !nextErrors.password) {
          nextErrors.password = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      const result = await loginMutation.mutateAsync(parsed.data);

      if (result.mfa_required && result.mfa_token) {
        setPendingMfaToken(result.mfa_token);
        const target = isSafeInternalRedirect(nextParam)
          ? `/mfa-verify?next=${encodeURIComponent(nextParam)}`
          : "/mfa-verify";
        router.push(target);
        return;
      }

      const user = result.user ?? (await authApi.getMe());
      setAuthenticatedUser(user);

      if (isSafeInternalRedirect(nextParam)) {
        router.push(nextParam);
        return;
      }

      router.push(getDefaultPortalPath(user.roles));
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Unable to sign in. Please verify backend availability.");
      }
    }
  };

  return (
    <Card className="w-full max-w-md rounded-md border-border bg-card shadow-none">
      <CardHeader className="space-y-1">
        <CardTitle className="text-xl font-semibold tracking-tight">
          Sign in to Control Center
        </CardTitle>
        <CardDescription className="text-xs">
          Access Super Admin or Seller workspace using your platform credentials.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {formError}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-medium">
              Email
            </Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="admin@company.com"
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
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-xs font-medium">
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(fieldErrors.password)}
                className="rounded-md pl-9"
              />
            </div>
            {fieldErrors.password ? (
              <p className="text-xs text-destructive">{fieldErrors.password}</p>
            ) : null}
          </div>

          <Button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full rounded-md"
          >
            {loginMutation.isPending ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <div className="flex w-full items-center justify-between">
          <span>Want to sell on our platform?</span>
          <Link
            href="/register"
            className="font-medium text-primary hover:underline"
          >
            Create seller account
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
