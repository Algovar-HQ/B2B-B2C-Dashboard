"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  KeyRound,
  LockKeyhole,
  Mail,
  Phone,
  RefreshCw,
  User,
} from "lucide-react";
import { ApiError } from "@/lib/api/errors";
import { authApi } from "@/features/auth/api/auth.api";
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
import { Badge } from "@/components/ui/badge";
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

export function SellerRegisterForm() {
  const router = useRouter();
  const { setAuthenticatedUser } = useAuthContext();

  const registerMutation = useSellerRegister();
  const verifyMutation = useVerifyRegistration();
  const resendMutation = useResendRegistrationOtp();

  const [step, setStep] = React.useState<"details" | "verify">("details");
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [termsAccepted, setTermsAccepted] = React.useState(true);

  const [pendingEmail, setPendingEmail] = React.useState("");
  const [otpCode, setOtpCode] = React.useState("");
  const [infoMessage, setInfoMessage] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {},
  );

  const handleRegisterSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setFormError(null);
    setInfoMessage(null);
    setFieldErrors({});

    const parsed = sellerRegisterSchema.safeParse({
      full_name: fullName,
      email,
      phone,
      password,
      locale: "en",
      account_type: "seller",
      marketing_opt_in: false,
      terms_accepted: termsAccepted,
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
      setInfoMessage(result.message);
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
    setFormError(null);
    setInfoMessage(null);
    try {
      const res = await resendMutation.mutateAsync({ email: pendingEmail });
      setInfoMessage(res.message);
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Could not resend verification code.");
      }
    }
  };

  return (
    <Card className="w-full max-w-md rounded-md border-border bg-card shadow-none">
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between">
          <Badge variant="info" className="rounded-sm">
            {step === "details" ? "Step 1 of 2 · Seller Account" : "Step 2 of 2 · Verify Email"}
          </Badge>
          <span className="text-[11px] text-muted-foreground">
            Next: Store Onboarding
          </span>
        </div>
        <CardTitle className="text-xl font-semibold tracking-tight">
          {step === "details"
            ? "Create a Seller Account"
            : "Verify your email address"}
        </CardTitle>
        <CardDescription className="text-xs">
          {step === "details"
            ? "Register your seller account first, then create your storefront and submit KYC."
            : `Enter the 6-digit verification code sent to ${pendingEmail}.`}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {formError ? (
          <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {formError}
          </div>
        ) : null}

        {infoMessage ? (
          <div className="mb-4 flex items-start gap-2 rounded-md border border-success/30 bg-success/10 px-3 py-2 text-xs text-success">
            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
            <span>{infoMessage}</span>
          </div>
        ) : null}

        {step === "details" ? (
          <form onSubmit={handleRegisterSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="full_name" className="text-xs font-medium">
                Full name
              </Label>
              <div className="relative">
                <User className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id="full_name"
                  type="text"
                  autoComplete="name"
                  placeholder="Tariq Hasan"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.full_name)}
                  className="rounded-md pl-9"
                />
              </div>
              {fieldErrors.full_name ? (
                <p className="text-xs text-destructive">
                  {fieldErrors.full_name}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg_email" className="text-xs font-medium">
                Business email
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id="reg_email"
                  type="email"
                  autoComplete="email"
                  placeholder="owner@store.com"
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
              <Label htmlFor="phone" className="text-xs font-medium">
                Phone number <span className="text-muted-foreground">(optional)</span>
              </Label>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+8801712345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.phone)}
                  className="rounded-md pl-9"
                />
              </div>
              {fieldErrors.phone ? (
                <p className="text-xs text-destructive">{fieldErrors.phone}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg_password" className="text-xs font-medium">
                Password
              </Label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id="reg_password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Min 8 chars, letters & numbers"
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

            <label className="flex cursor-pointer items-start gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 size-3.5 rounded-xs border border-input accent-primary"
              />
              <span>
                I accept the platform Seller Terms of Service and compliance
                policy.
              </span>
            </label>
            {fieldErrors.terms_accepted ? (
              <p className="text-xs text-destructive">
                {fieldErrors.terms_accepted}
              </p>
            ) : null}

            <Button
              type="submit"
              disabled={registerMutation.isPending}
              className="w-full rounded-md"
            >
              {registerMutation.isPending
                ? "Sending verification code..."
                : "Continue with email verification"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifySubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="otp_code" className="text-xs font-medium">
                6-digit verification code
              </Label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  id="otp_code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.code)}
                  className="rounded-md pl-9 font-mono tracking-widest"
                />
              </div>
              {fieldErrors.code ? (
                <p className="text-xs text-destructive">{fieldErrors.code}</p>
              ) : null}
            </div>

            <Button
              type="submit"
              disabled={verifyMutation.isPending}
              className="w-full rounded-md"
            >
              {verifyMutation.isPending
                ? "Verifying..."
                : "Verify & continue to Store Onboarding"}
            </Button>

            <div className="flex items-center justify-between pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setStep("details")}
                className="rounded-md text-xs"
              >
                Edit details
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={resendMutation.isPending}
                onClick={handleResend}
                className="rounded-md text-xs"
              >
                <RefreshCw className="size-3.5" />
                <span>
                  {resendMutation.isPending ? "Resending..." : "Resend code"}
                </span>
              </Button>
            </div>
          </form>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
        <span>Already have an account?</span>
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </CardFooter>
    </Card>
  );
}
