"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { env } from "@/lib/env";
import { ApiError } from "@/lib/api/errors";
import { getDefaultPortalPath } from "@/lib/auth/permissions";
import { authApi } from "@/features/auth/api/auth.api";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { useLogin } from "@/features/auth/hooks/use-auth";
import { loginSchema } from "@/features/auth/schemas/auth.schema";
import { useAuthContext } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";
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

function GoogleMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4 shrink-0"
      fill="currentColor"
    >
      <path d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-1 2.3-2.1 3v2.5h3.4c2-1.8 3-4.5 3-7.3Z" />
      <path d="M12 22c2.7 0 5-.9 6.7-2.5l-3.4-2.5c-.9.6-2.1 1-3.3 1-2.6 0-4.8-1.7-5.6-4.1H2.9v2.6C4.6 19.9 8 22 12 22Z" />
      <path d="M6.4 13.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V7.5H2.9C2.3 8.8 2 10.4 2 12s.3 3.2.9 4.5l3.5-2.6Z" />
      <path d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8 2 4.6 4.1 2.9 7.5l3.5 2.6C7.2 7.7 9.4 6 12 6Z" />
    </svg>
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
  const [showPassword, setShowPassword] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = React.useState<string | null>(null);

  const googleOAuthUrl = `${env.NEXT_PUBLIC_API_URL.replace(/\/+$/, "")}/auth/oauth/google?account_type=seller`;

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
    <AuthShell
      title="Welcome back"
      description="Sign in to manage your Super Admin or Seller workspace."
      footer={
        <div className="flex items-center justify-between">
          <span>Want to sell on our platform?</span>
          <Link
            href="/register"
            className="font-medium text-primary hover:underline"
          >
            Create seller account
          </Link>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {formError}
          </div>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-medium">
            Email <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              className="h-10 rounded-md pl-9 text-sm"
            />
          </div>
          {fieldErrors.email ? (
            <p className="text-xs text-destructive">{fieldErrors.email}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-xs font-medium">
              Password <span className="text-destructive">*</span>
            </Label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              className="h-10 rounded-md pr-10 pl-9 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-2.5 right-2.5 cursor-pointer rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {fieldErrors.password ? (
            <p className="text-xs text-destructive">{fieldErrors.password}</p>
          ) : null}
        </div>

        <Button
          type="submit"
          disabled={loginMutation.isPending}
          className="h-10 w-full rounded-md text-sm font-medium"
        >
          {loginMutation.isPending ? "Signing in..." : "Log In"}
        </Button>

        <div className="relative flex items-center py-1">
          <div className="flex-1 border-t border-border" />
          <span className="px-3 text-[11px] text-muted-foreground">or</span>
          <div className="flex-1 border-t border-border" />
        </div>

        <Button
          type="button"
          variant="outline"
          asChild
          className="h-10 w-full rounded-md text-xs font-medium"
        >
          <a href={googleOAuthUrl}>
            <GoogleMark />
            <span>Continue with Google</span>
          </a>
        </Button>
      </form>
    </AuthShell>
  );
}
