"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, KeyRound, LockKeyhole, Mail } from "lucide-react";
import { ApiError } from "@/lib/api/errors";
import {
  useForgotPassword,
  useResetPassword,
} from "@/features/auth/hooks/use-auth";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/features/auth/schemas/auth.schema";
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

export function ForgotPasswordForm() {
  const router = useRouter();
  const forgotMutation = useForgotPassword();
  const resetMutation = useResetPassword();

  const [step, setStep] = React.useState<"request" | "reset">("request");
  const [email, setEmail] = React.useState("");
  const [code, setCode] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [infoMsg, setInfoMsg] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleRequest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Enter a valid email");
      return;
    }

    try {
      const res = await forgotMutation.mutateAsync(parsed.data);
      setEmail(parsed.data.email);
      setInfoMsg(res.message);
      setStep("reset");
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMsg(error.message);
      } else {
        setErrorMsg("Unable to send reset code.");
      }
    }
  };

  const handleReset = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const parsed = resetPasswordSchema.safeParse({
      email,
      code,
      new_password: newPassword,
    });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Check your reset inputs");
      return;
    }

    try {
      const res = await resetMutation.mutateAsync(parsed.data);
      setInfoMsg(res.message);
      router.push("/login");
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMsg(error.message);
      } else {
        setErrorMsg("Unable to reset password.");
      }
    }
  };

  return (
    <Card className="w-full max-w-md rounded-md border-border bg-card shadow-none">
      <CardHeader className="space-y-1">
        <CardTitle className="text-xl font-semibold">
          {step === "request" ? "Reset your password" : "Set a new password"}
        </CardTitle>
        <CardDescription className="text-xs">
          {step === "request"
            ? "Enter your account email and we will send a 6-digit recovery code."
            : `Enter the 6-digit code sent to ${email} and choose a new password.`}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {errorMsg ? (
          <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {errorMsg}
          </div>
        ) : null}

        {infoMsg ? (
          <div className="mb-4 flex items-start gap-2 rounded-md border border-success/30 bg-success/10 px-3 py-2 text-xs text-success">
            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
            <span>{infoMsg}</span>
          </div>
        ) : null}

        {step === "request" ? (
          <form onSubmit={handleRequest} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="reset_email" className="text-xs font-medium">
                Email
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id="reset_email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-md pl-9"
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={forgotMutation.isPending}
              className="w-full rounded-md"
            >
              {forgotMutation.isPending ? "Sending code..." : "Send reset code"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="reset_code" className="text-xs font-medium">
                6-digit code
              </Label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id="reset_code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="rounded-md pl-9 font-mono tracking-widest"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="new_password" className="text-xs font-medium">
                New password
              </Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id="new_password"
                  type="password"
                  placeholder="Min 8 chars, letters & numbers"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="rounded-md pl-9"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={resetMutation.isPending}
              className="w-full rounded-md"
            >
              {resetMutation.isPending ? "Updating..." : "Reset password"}
            </Button>
          </form>
        )}
      </CardContent>

      <CardFooter className="border-t border-border pt-4 text-xs">
        <Link href="/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </CardFooter>
    </Card>
  );
}
