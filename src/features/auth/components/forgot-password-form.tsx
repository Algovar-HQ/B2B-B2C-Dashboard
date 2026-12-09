"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { ApiError } from "@/lib/api/errors";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { OtpInput } from "@/features/auth/components/otp-input";
import {
  useForgotPassword,
  useResetPassword,
} from "@/features/auth/hooks/use-auth";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/features/auth/schemas/auth.schema";
import { Button } from "@/components/ui/button";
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
  const [showPassword, setShowPassword] = React.useState(false);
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
    <AuthShell
      title={step === "request" ? "Reset your password" : "Set a new password"}
      description={
        step === "request"
          ? "Enter your account email and we will send a 6-digit recovery code."
          : `Enter the 6-digit code sent to ${email} and choose a new password.`
      }
    >
      <div className="space-y-4">
        {errorMsg ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {errorMsg}
          </div>
        ) : null}

        {infoMsg ? (
          <div className="flex items-start gap-2 rounded-md border border-success/30 bg-success/10 px-3 py-2 text-xs text-success">
            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
            <span>{infoMsg}</span>
          </div>
        ) : null}

        {step === "request" ? (
          <form onSubmit={handleRequest} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="reset_email" className="text-xs font-medium">
                Email <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
                <Input
                  id="reset_email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 rounded-md pl-9 text-sm"
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={forgotMutation.isPending}
              className="h-10 w-full rounded-md text-sm font-medium"
            >
              {forgotMutation.isPending ? "Sending code..." : "Send reset code"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Verification code</Label>
              <OtpInput
                value={code}
                onChange={setCode}
                disabled={resetMutation.isPending}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="new_password" className="text-xs font-medium">
                New password <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
                <Input
                  id="new_password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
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
            </div>

            <Button
              type="submit"
              disabled={resetMutation.isPending || code.length < 6}
              className="h-10 w-full rounded-md text-sm font-medium"
            >
              {resetMutation.isPending ? "Updating..." : "Reset password"}
            </Button>
          </form>
        )}

        <div className="border-t border-border pt-3 text-center text-xs">
          <Link href="/login" className="font-medium text-primary hover:underline">
            Back to Log In
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
