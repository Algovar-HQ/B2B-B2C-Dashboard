"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, Mail, Phone, User } from "lucide-react";
import { env } from "@/lib/env";
import { ApiError } from "@/lib/api/errors";
import { authApi } from "@/features/auth/api/auth.api";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { OtpInput } from "@/features/auth/components/otp-input";
import {
  useResendRegistrationOtp,
  useSellerRegister,
  useVerifyRegistration,
} from "@/features/auth/hooks/use-auth";
import {
  sellerRegisterSchema,
  verifyRegistrationSchema,
} from "@/features/auth/schemas/auth.schema";
import { useAuthContext } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

const RESEND_COOLDOWN_SECONDS = 60;

export function SellerRegisterForm() {
  const router = useRouter();
  const { setAuthenticatedUser } = useAuthContext();

  const registerMutation = useSellerRegister();
  const verifyMutation = useVerifyRegistration();
  const resendMutation = useResendRegistrationOtp();

  const [step, setStep] = React.useState<"details" | "verify">("details");
  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);

  const [pendingEmail, setPendingEmail] = React.useState("");
  const [otpCode, setOtpCode] = React.useState("");
  const [resendSecondsLeft, setResendSecondsLeft] = React.useState(0);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {},
  );

  const googleOAuthUrl = `${env.NEXT_PUBLIC_API_URL.replace(/\/+$/, "")}/auth/oauth/google?account_type=seller`;

  React.useEffect(() => {
    if (resendSecondsLeft <= 0) return;
    const timer = setInterval(() => {
      setResendSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendSecondsLeft]);

  const handleRegisterSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = sellerRegisterSchema.safeParse({
      full_name: fullName,
      email,
      phone,
      password,
      locale: "en",
      account_type: "seller",
      marketing_opt_in: false,
      terms_accepted: true,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      const result = await registerMutation.mutateAsync(parsed.data);
      setPendingEmail(result.email);
      setOtpCode("");
      setResendSecondsLeft(RESEND_COOLDOWN_SECONDS);
      setStep("verify");
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Failed to start registration. Please try again.");
      }
    }
  };

  const handleVerifySubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = verifyRegistrationSchema.safeParse({
      email: pendingEmail,
      code: otpCode,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      const result = await verifyMutation.mutateAsync(parsed.data);
      const user = result.user ?? (await authApi.getMe());
      setAuthenticatedUser(user);
      router.push("/seller/onboarding");
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Unable to verify code. Please try again.");
      }
    }
  };

  const handleResend = async () => {
    if (resendSecondsLeft > 0 || resendMutation.isPending) return;
    setFormError(null);

    try {
      await resendMutation.mutateAsync({ email: pendingEmail });
      setResendSecondsLeft(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Could not resend verification code.");
      }
    }
  };

  if (step === "verify") {
    return (
      <AuthShell
        title="Verify your email"
        description={`Enter the 6-digit code sent to ${pendingEmail}`}
      >
        <form onSubmit={handleVerifySubmit} className="space-y-4" noValidate>
          {formError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {formError}
            </div>
          ) : null}

          <div className="space-y-2">
            <Label className="text-xs font-medium">Verification code</Label>
            <OtpInput
              value={otpCode}
              onChange={setOtpCode}
              disabled={verifyMutation.isPending}
              hasError={Boolean(fieldErrors.code)}
            />
            {fieldErrors.code ? (
              <p className="text-xs text-destructive">{fieldErrors.code}</p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Didn&apos;t get it?{" "}
              {resendSecondsLeft > 0 ? (
                <span className="font-medium text-primary/70 tabular-nums">
                  Resend in {resendSecondsLeft}s
                </span>
              ) : (
                <button
                  type="button"
                  disabled={resendMutation.isPending}
                  onClick={handleResend}
                  className="cursor-pointer font-medium text-primary hover:underline disabled:opacity-50"
                >
                  {resendMutation.isPending ? "Sending..." : "Resend code"}
                </button>
              )}
            </span>

            <span>
              Wrong email?{" "}
              <button
                type="button"
                onClick={() => {
                  setFormError(null);
                  setFieldErrors({});
                  setStep("details");
                }}
                className="cursor-pointer font-medium text-primary hover:underline"
              >
                Change it
              </button>
            </span>
          </div>

          <Button
            type="submit"
            disabled={verifyMutation.isPending || otpCode.length < 6}
            className="h-10 w-full rounded-md text-sm font-medium"
          >
            {verifyMutation.isPending
              ? "Verifying..."
              : "Verify & Create account"}
          </Button>

          <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
            By creating an account you agree to the{" "}
            <span className="font-medium text-primary">Terms of Service</span>{" "}
            and{" "}
            <span className="font-medium text-primary">Privacy Policy</span>.
          </p>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create your store"
      description="Start selling B2B wholesale and B2C retail from one place."
      footer={
        <div className="flex items-center justify-between">
          <span>Already have an account?</span>
          <Link
            href="/login"
            className="font-medium text-primary hover:underline"
          >
            Sign in
          </Link>
        </div>
      }
    >
      <form onSubmit={handleRegisterSubmit} className="space-y-4" noValidate>
        {formError ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {formError}
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="full_name" className="text-xs font-medium">
              Your name <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <User className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
              <Input
                id="full_name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                aria-invalid={Boolean(fieldErrors.full_name)}
                className="h-10 rounded-md pl-9 text-sm"
              />
            </div>
            {fieldErrors.full_name ? (
              <p className="text-xs text-destructive">
                {fieldErrors.full_name}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone" className="text-xs font-medium">
              Phone number
            </Label>
            <div className="relative">
              <Phone className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
              <Input
                id="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+8801712345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                aria-invalid={Boolean(fieldErrors.phone)}
                className="h-10 rounded-md pl-9 text-sm"
              />
            </div>
            {fieldErrors.phone ? (
              <p className="text-xs text-destructive">{fieldErrors.phone}</p>
            ) : null}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg_email" className="text-xs font-medium">
            Email <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
            <Input
              id="reg_email"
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
          ) : (
            <p className="text-[11px] text-muted-foreground">
              We&apos;ll send a 6-digit code to verify it.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg_password" className="text-xs font-medium">
            Password <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
            <Input
              id="reg_password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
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
          disabled={registerMutation.isPending}
          className="h-10 w-full rounded-md text-sm font-medium"
        >
          {registerMutation.isPending ? "Sending code..." : "Continue"}
        </Button>

        <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
          By creating an account you agree to the{" "}
          <span className="font-medium text-primary">Terms of Service</span> and{" "}
          <span className="font-medium text-primary">Privacy Policy</span>.
        </p>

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
