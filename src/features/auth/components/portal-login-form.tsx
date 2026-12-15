"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  KeyRound,
  LockKeyhole,
  LogOut,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Store,
} from "lucide-react";
import { adminProfileApi } from "@/features/admin-profile/api/admin-profile.api";
import { authApi } from "@/features/auth/api/auth.api";
import {
  useCurrentUser,
  useLogin,
  useLogout,
  useVerifyMfaChallenge,
} from "@/features/auth/hooks/use-auth";
import {
  loginSchema,
  mfaVerifyChallengeSchema,
} from "@/features/auth/schemas/auth.schema";
import { ApiError } from "@/lib/api/errors";
import { canAccessPortal } from "@/lib/auth/permissions";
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

interface PortalLoginFormProps {
  portal: "admin" | "seller";
}

export function PortalLoginForm({ portal }: PortalLoginFormProps) {
  const router = useRouter();
  const isAdmin = portal === "admin";
  const PortalIcon = isAdmin ? ShieldCheck : Store;

  const currentUserQuery = useCurrentUser(true);
  const loginMutation = useLogin();
  const verifyMfaMutation = useVerifyMfaChallenge();
  const logoutMutation = useLogout();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [mfaToken, setMfaToken] = React.useState<string | null>(null);
  const [mfaCode, setMfaCode] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<{
    email?: string;
    password?: string;
    code?: string;
  }>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isVerifyingPortal, setIsVerifyingPortal] = React.useState(false);

  // If already authenticated in the matching portal, redirect immediately.
  React.useEffect(() => {
    const me = currentUserQuery.data;
    if (!me) return;

    if (canAccessPortal(portal, me.roles)) {
      if (isAdmin) {
        adminProfileApi
          .getProfile()
          .then((adminProfile) => {
            if (adminProfile.staff_status === "active") {
              router.replace("/admin");
            }
          })
          .catch(() => undefined);
      } else {
        router.replace("/seller");
      }
    }
  }, [currentUserQuery.data, isAdmin, portal, router]);

  const validateAndEnterPortal = async () => {
    setIsVerifyingPortal(true);
    try {
      const me = await authApi.getMe();

      if (!canAccessPortal(portal, me.roles)) {
        await authApi.logout();
        setFormError(
          isAdmin
            ? "Access denied: this account is not an Admin / Platform Staff account."
            : "Access denied: this account does not have Seller Portal access.",
        );
        return;
      }

      if (isAdmin) {
        const adminProfile = await adminProfileApi.getProfile();
        if (adminProfile.staff_status !== "active") {
          await authApi.logout();
          setFormError("Access denied: your platform staff account is not active.");
          return;
        }
        router.replace("/admin");
        return;
      }

      router.replace("/seller");
    } catch (error) {
      await authApi.logout().catch(() => undefined);
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Unable to verify portal access for this account.");
      }
    } finally {
      setIsVerifyingPortal(false);
    }
  };

  const handleLoginSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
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
      if (result.mfa_required) {
        const token = result.mfa_token;
        if (!token) {
          setFormError("MFA challenge token was not returned by the server.");
          return;
        }
        setMfaToken(token);
        setMfaCode("");
        return;
      }

      await validateAndEnterPortal();
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Unable to sign in. Please verify backend availability.");
      }
    }
  };

  const handleMfaSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    if (!mfaToken) {
      setFormError("MFA session expired. Please sign in again.");
      return;
    }

    const parsed = mfaVerifyChallengeSchema.safeParse({
      mfa_token: mfaToken,
      code: mfaCode,
    });
    if (!parsed.success) {
      setFieldErrors({
        code: parsed.error.issues[0]?.message ?? "Invalid MFA code",
      });
      return;
    }

    try {
      await verifyMfaMutation.mutateAsync({
        mfa_token: mfaToken,
        code: parsed.data.code,
      });
      await validateAndEnterPortal();
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Invalid MFA code. Please try again.");
      }
    }
  };

  const signedInOtherPortal =
    Boolean(currentUserQuery.data) &&
    !canAccessPortal(portal, currentUserQuery.data?.roles);

  const isBusy =
    loginMutation.isPending ||
    verifyMfaMutation.isPending ||
    isVerifyingPortal;

  return (
    <Card className="w-full max-w-md rounded-md border-border bg-card">
      <CardHeader className="space-y-2">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
            <PortalIcon className="size-5" />
          </div>
          <div>
            <CardTitle className="text-xl font-semibold">
              {isAdmin ? "Admin Portal Sign In" : "Seller Portal Sign In"}
            </CardTitle>
            <CardDescription className="text-xs">
              {isAdmin
                ? "Restricted to authorized Platform Staff & Administrators."
                : "Sign in to manage your seller store, KYC, and orders."}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {signedInOtherPortal ? (
          <div className="space-y-3 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div className="space-y-1">
                <p className="font-medium text-foreground">
                  Signed in with a different portal account
                </p>
                <p className="text-muted-foreground">
                  You are currently signed in as{" "}
                  <span className="font-medium text-foreground">
                    {currentUserQuery.data?.email}
                  </span>
                  , which does not have access to the{" "}
                  {isAdmin ? "Admin" : "Seller"} portal.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={logoutMutation.isPending}
                onClick={async () => {
                  await logoutMutation.mutateAsync();
                }}
              >
                <LogOut className="size-3.5" />
                Sign out &amp; switch account
              </Button>
              <Button type="button" size="sm" variant="ghost" asChild>
                <Link href={isAdmin ? "/seller" : "/admin"}>
                  Return to your portal
                </Link>
              </Button>
            </div>
          </div>
        ) : null}

        {formError ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {formError}
          </div>
        ) : null}

        {mfaToken ? (
          <form onSubmit={handleMfaSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="mfa-code">Authenticator or Backup Code</Label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id="mfa-code"
                  type="text"
                  autoComplete="one-time-code"
                  placeholder="123456"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.code)}
                  className="rounded-md pl-9 font-mono"
                />
              </div>
              {fieldErrors.code ? (
                <p className="text-xs text-destructive">{fieldErrors.code}</p>
              ) : null}
            </div>

            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={isBusy}
                className="flex-1 rounded-md"
              >
                {isBusy ? "Verifying..." : "Verify MFA & Sign In"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setMfaToken(null);
                  setMfaCode("");
                  setFormError(null);
                }}
              >
                Back
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor={`${portal}-email`}>Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id={`${portal}-email`}
                  type="email"
                  autoComplete="email"
                  placeholder={
                    isAdmin
                      ? "admin@marketplace.local"
                      : "seller@marketplace.local"
                  }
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
                <Label htmlFor={`${portal}-password`}>Password</Label>
                {isAdmin ? (
                  <Link
                    href="/admin/forgot-password"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                ) : null}
              </div>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id={`${portal}-password`}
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
                <p className="text-xs text-destructive">
                  {fieldErrors.password}
                </p>
              ) : null}
            </div>

            <Button
              type="submit"
              disabled={isBusy}
              className="w-full rounded-md"
            >
              {isBusy
                ? "Signing in..."
                : isAdmin
                  ? "Sign in to Admin Portal"
                  : "Sign in to Seller Portal"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
