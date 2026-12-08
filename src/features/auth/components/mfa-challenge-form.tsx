"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { ApiError } from "@/lib/api/errors";
import { getDefaultPortalPath } from "@/lib/auth/permissions";
import { authApi } from "@/features/auth/api/auth.api";
import { useVerifyMfaChallenge } from "@/features/auth/hooks/use-auth";
import { mfaVerifyChallengeSchema } from "@/features/auth/schemas/auth.schema";
import { useAuthContext } from "@/providers/auth-provider";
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

export function MfaChallengeForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");

  const { pendingMfaToken, setAuthenticatedUser } = useAuthContext();
  const mfaMutation = useVerifyMfaChallenge();

  const [code, setCode] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  if (!pendingMfaToken) {
    return (
      <Card className="w-full max-w-md rounded-md border-border bg-card shadow-none">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            MFA Session Required
          </CardTitle>
          <CardDescription className="text-xs">
            Your MFA challenge token is missing or expired. Sign in again to
            request a new challenge.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild className="w-full rounded-md">
            <Link href="/login">Back to Sign In</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    const parsed = mfaVerifyChallengeSchema.safeParse({
      mfa_token: pendingMfaToken,
      code,
    });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Invalid verification code");
      return;
    }

    try {
      const result = await mfaMutation.mutateAsync(parsed.data);
      const user = result.user ?? (await authApi.getMe());
      setAuthenticatedUser(user);

      if (
        nextParam &&
        nextParam.startsWith("/") &&
        !nextParam.startsWith("//")
      ) {
        router.push(nextParam);
        return;
      }

      router.push(getDefaultPortalPath(user.roles));
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMsg(error.message);
      } else {
        setErrorMsg("Unable to verify MFA code.");
      }
    }
  };

  return (
    <Card className="w-full max-w-md rounded-md border-border bg-card shadow-none">
      <CardHeader className="space-y-1">
        <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
          <ShieldCheck className="size-5" />
        </div>
        <CardTitle className="pt-2 text-xl font-semibold">
          Two-Factor Authentication
        </CardTitle>
        <CardDescription className="text-xs">
          Enter the 6-digit code from your authenticator app or a backup
          recovery code.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {errorMsg ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {errorMsg}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="mfa_code" className="text-xs font-medium">
              Authentication code
            </Label>
            <Input
              id="mfa_code"
              type="text"
              placeholder="123456 or A1B2-C3D4"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="rounded-md font-mono tracking-wider"
            />
          </div>

          <Button
            type="submit"
            disabled={mfaMutation.isPending}
            className="w-full rounded-md"
          >
            {mfaMutation.isPending ? "Verifying..." : "Verify & Continue"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
