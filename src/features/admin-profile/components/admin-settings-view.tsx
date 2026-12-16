"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  Copy,
  KeyRound,
  LogOut,
  MonitorSmartphone,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCog,
} from "lucide-react";
import { toast } from "sonner";
import {
  QUEUE_SELECT_CLASS,
  QueueErrorBanner,
} from "@/components/common/admin-queue-controls";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  COUNTRY_OPTIONS,
  getTimezoneOptions,
  PHONE_COUNTRY_OPTIONS,
} from "@/lib/data/intl-options";
import {
  useAdminProfile,
  useAdminSecurityStatus,
  useAdminSessions,
  useChangePassword,
  useDeleteAdminAvatar,
  useDisableMfa,
  useEnableMfa,
  useLogoutAllSessions,
  useRevokeSession,
  useSetupMfa,
  useUpdateAdminProfile,
  useUploadAdminAvatar,
} from "@/features/admin-profile/hooks/use-admin-profile";
import {
  changePasswordSchema,
  mfaCodeSchema,
  mfaDisableSchema,
  updateAdminProfileSchema,
} from "@/features/admin-profile/schemas/admin-profile.schema";
import { ApiError } from "@/lib/api/errors";
import { tokenStorage } from "@/lib/auth/token-storage";
import { env } from "@/lib/env";

function resolveAvatarUrl(avatarUrl: string | null | undefined): string | undefined {
  if (!avatarUrl) return undefined;
  if (avatarUrl.startsWith("http://") || avatarUrl.startsWith("https://")) {
    return avatarUrl;
  }
  try {
    const apiOrigin = new URL(env.NEXT_PUBLIC_API_URL).origin;
    return `${apiOrigin}${avatarUrl.startsWith("/") ? "" : "/"}${avatarUrl}`;
  } catch {
    return avatarUrl;
  }
}

function getInitials(name: string | null | undefined, email: string | null | undefined): string {
  const source = name?.trim() || email?.trim() || "AD";
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong. Please try again.";
}

export function AdminSettingsView() {
  const router = useRouter();
  const profileQuery = useAdminProfile();
  const profile = profileQuery.data;

  const securityStatusQuery = useAdminSecurityStatus(Boolean(profile?.mfa_enabled));
  const sessionsQuery = useAdminSessions();

  const updateProfileMutation = useUpdateAdminProfile();
  const uploadAvatarMutation = useUploadAdminAvatar();
  const deleteAvatarMutation = useDeleteAdminAvatar();
  const changePasswordMutation = useChangePassword();
  const setupMfaMutation = useSetupMfa();
  const enableMfaMutation = useEnableMfa();
  const disableMfaMutation = useDisableMfa();
  const revokeSessionMutation = useRevokeSession();
  const logoutAllMutation = useLogoutAllSessions();

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Profile form state (draft overrides until saved)
  const [profileDraft, setProfileDraft] = React.useState<{
    fullName: string;
    phone: string;
    locale: "en" | "bn";
    countryCode: string;
    phoneCountryCode: string;
    timezone: string;
  } | null>(null);

  const fullName = profileDraft?.fullName ?? profile?.full_name ?? "";
  const phone = profileDraft?.phone ?? profile?.phone ?? "";
  const locale: "en" | "bn" =
    profileDraft?.locale ?? (profile?.locale === "bn" ? "bn" : "en");
  const countryCode = profileDraft?.countryCode ?? profile?.country_code ?? "";
  const phoneCountryCode =
    profileDraft?.phoneCountryCode ?? profile?.phone_country_code ?? "";
  const timezone = profileDraft?.timezone ?? profile?.timezone ?? "";

  const updateDraft = (
    patch: Partial<{
      fullName: string;
      phone: string;
      locale: "en" | "bn";
      countryCode: string;
      phoneCountryCode: string;
      timezone: string;
    }>,
  ) => {
    setProfileDraft((prev) => ({
      fullName: prev?.fullName ?? profile?.full_name ?? "",
      phone: prev?.phone ?? profile?.phone ?? "",
      locale: prev?.locale ?? (profile?.locale === "bn" ? "bn" : "en"),
      countryCode: prev?.countryCode ?? profile?.country_code ?? "",
      phoneCountryCode:
        prev?.phoneCountryCode ?? profile?.phone_country_code ?? "",
      timezone: prev?.timezone ?? profile?.timezone ?? "",
      ...patch,
    }));
  };

  const [avatarNotice, setAvatarNotice] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmRemoveAvatar, setConfirmRemoveAvatar] = React.useState(false);

  const [profileNotice, setProfileNotice] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [passwordNotice, setPasswordNotice] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // MFA state
  const [mfaSetupData, setMfaSetupData] = React.useState<{
    secret: string;
    otpauth_uri: string;
  } | null>(null);
  const [mfaEnableCode, setMfaEnableCode] = React.useState("");
  const [backupCodes, setBackupCodes] = React.useState<string[] | null>(null);
  const [disablePassword, setDisablePassword] = React.useState("");
  const [disableCode, setDisableCode] = React.useState("");
  const [mfaNotice, setMfaNotice] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Sessions state
  const [sessionsNotice, setSessionsNotice] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileNotice(null);

    const parsed = updateAdminProfileSchema.safeParse({
      full_name: fullName,
      phone,
      locale,
      country_code: countryCode,
      phone_country_code: phoneCountryCode,
      timezone,
    });

    if (!parsed.success) {
      setProfileNotice({
        type: "error",
        text: parsed.error.issues[0]?.message ?? "Invalid profile details",
      });
      return;
    }

    try {
      await updateProfileMutation.mutateAsync(parsed.data);
      setProfileDraft(null);
      toast.success("Admin profile updated successfully.");
    } catch (err) {
      setProfileNotice({ type: "error", text: formatError(err) });
    }
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (!allowedTypes.has(file.type)) {
      setAvatarNotice({
        type: "error",
        text: "Only JPEG, PNG, or WebP images are allowed.",
      });
      return;
    }

    const maxBytes = 2 * 1024 * 1024;
    if (file.size > maxBytes) {
      setAvatarNotice({
        type: "error",
        text: "Profile image must be 2 MB or smaller.",
      });
      return;
    }

    setAvatarNotice(null);
    try {
      await uploadAvatarMutation.mutateAsync(file);
      toast.success("Avatar updated successfully.");
    } catch (err) {
      setAvatarNotice({ type: "error", text: formatError(err) });
    }
  };

  const handleDeleteAvatar = async () => {
    setAvatarNotice(null);
    try {
      await deleteAvatarMutation.mutateAsync();
      toast.success("Avatar removed.");
    } catch (err) {
      setAvatarNotice({ type: "error", text: formatError(err) });
    } finally {
      setConfirmRemoveAvatar(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordNotice(null);

    const parsed = changePasswordSchema.safeParse({
      current_password: currentPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    });

    if (!parsed.success) {
      setPasswordNotice({
        type: "error",
        text: parsed.error.issues[0]?.message ?? "Invalid password input",
      });
      return;
    }

    try {
      const res = await changePasswordMutation.mutateAsync({
        current_password: parsed.data.current_password,
        new_password: parsed.data.new_password,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success(
        res.message || "Password changed and other sessions revoked.",
      );
    } catch (err) {
      setPasswordNotice({ type: "error", text: formatError(err) });
    }
  };

  const handleStartMfaSetup = async () => {
    setMfaNotice(null);
    setBackupCodes(null);
    try {
      const data = await setupMfaMutation.mutateAsync();
      setMfaSetupData(data);
    } catch (err) {
      setMfaNotice({ type: "error", text: formatError(err) });
    }
  };

  const handleEnableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setMfaNotice(null);

    const parsed = mfaCodeSchema.safeParse({ code: mfaEnableCode });
    if (!parsed.success) {
      setMfaNotice({
        type: "error",
        text: parsed.error.issues[0]?.message ?? "Enter a 6-digit code",
      });
      return;
    }

    try {
      const res = await enableMfaMutation.mutateAsync(parsed.data.code);
      setBackupCodes(res.backup_codes);
      setMfaSetupData(null);
      setMfaEnableCode("");
      toast.success(
        "TOTP MFA is now enabled. Save your backup codes securely.",
      );
    } catch (err) {
      setMfaNotice({ type: "error", text: formatError(err) });
    }
  };

  const handleDisableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setMfaNotice(null);

    const parsed = mfaDisableSchema.safeParse({
      password: disablePassword,
      code: disableCode,
    });
    if (!parsed.success) {
      setMfaNotice({
        type: "error",
        text: parsed.error.issues[0]?.message ?? "Invalid MFA disable input",
      });
      return;
    }

    try {
      const res = await disableMfaMutation.mutateAsync(parsed.data);
      setDisablePassword("");
      setDisableCode("");
      setBackupCodes(null);
      toast.success(res.message || "TOTP MFA has been disabled.");
    } catch (err) {
      setMfaNotice({ type: "error", text: formatError(err) });
    }
  };

  const handleRevokeSession = async (sessionId: string, isCurrent: boolean) => {
    setSessionsNotice(null);
    try {
      await revokeSessionMutation.mutateAsync(sessionId);
      if (isCurrent) {
        tokenStorage.clear();
        router.replace("/login");
        return;
      }
      toast.success("Session revoked.");
    } catch (err) {
      setSessionsNotice({ type: "error", text: formatError(err) });
    }
  };

  const handleLogoutAll = async () => {
    setSessionsNotice(null);
    try {
      await logoutAllMutation.mutateAsync();
      tokenStorage.clear();
      router.replace("/login");
    } catch (err) {
      setSessionsNotice({ type: "error", text: formatError(err) });
    }
  };

  if (profileQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-72 rounded-md" />
        <Skeleton className="h-96 w-full rounded-md" />
      </div>
    );
  }

  if (profileQuery.isError || !profile) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Admin Account & Security"
          description="Manage your platform staff profile, MFA posture, password, and active sessions."
        />
        <QueueErrorBanner
          error={profileQuery.error}
          onRetry={() => void profileQuery.refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Admin Account & Security"
        description="Manage your platform staff profile, TOTP MFA posture, password, and active device sessions."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-md text-xs"
              onClick={() => {
                void profileQuery.refetch();
                void sessionsQuery.refetch();
              }}
              disabled={profileQuery.isFetching || sessionsQuery.isFetching}
            >
              <RefreshCw
                className={`size-3.5 ${
                  profileQuery.isFetching || sessionsQuery.isFetching
                    ? "animate-spin"
                    : ""
                }`}
              />
              Refresh
            </Button>
            <Badge variant="outline" className="gap-1.5">
              <UserCog className="size-3.5" />
              {profile.staff_role_name}
            </Badge>
            <StatusBadge status={profile.staff_status} />
          </div>
        }
      />

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList className="rounded-md">
          <TabsTrigger value="profile" className="rounded-sm text-xs">
            Profile & Avatar
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-sm text-xs">
            Security & MFA
          </TabsTrigger>
          <TabsTrigger value="sessions" className="rounded-sm text-xs">
            Active Sessions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm font-semibold">
                Avatar & Staff Identity
              </CardTitle>
              <CardDescription className="text-xs">
                Upload a profile image (JPEG, PNG, or WebP, max 2 MB;
                automatically compressed to WebP) and review your assigned
                platform role.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
              {avatarNotice ? (
                <div
                  className={`rounded-md border px-3 py-2 text-xs ${
                    avatarNotice.type === "success"
                      ? "border-success/30 bg-success/10 text-success"
                      : "border-destructive/30 bg-destructive/10 text-destructive"
                  }`}
                >
                  {avatarNotice.text}
                </div>
              ) : null}

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                <Avatar className="size-16 border">
                  <AvatarImage
                    src={resolveAvatarUrl(profile.avatar_url)}
                    alt={profile.full_name ?? "Admin"}
                  />
                  <AvatarFallback className="text-sm font-semibold">
                    {getInitials(profile.full_name, profile.email)}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <div className="font-medium text-foreground">
                    {profile.full_name || "Platform Admin"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {profile.email ?? "No email set"}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <Badge variant="secondary" className="text-[11px]">
                      {profile.staff_role_code}
                    </Badge>
                    {profile.mfa_enabled ? (
                      <Badge variant="success" className="gap-1 text-[11px]">
                        <ShieldCheck className="size-3" />
                        MFA Enabled
                      </Badge>
                    ) : (
                      <Badge variant="warning" className="gap-1 text-[11px]">
                        <ShieldAlert className="size-3" />
                        MFA Not Enabled
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleAvatarFileChange}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  loading={uploadAvatarMutation.isPending}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {!uploadAvatarMutation.isPending ? (
                    <Camera className="size-3.5" />
                  ) : null}
                  Upload Avatar
                </Button>
                {profile.avatar_url ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmRemoveAvatar(true)}
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                    Remove
                  </Button>
                ) : null}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm font-semibold">
                Profile Details
              </CardTitle>
              <CardDescription className="text-xs">
                Update your display name, contact phone, locale, country, and timezone.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                {profileNotice ? (
                  <div
                    className={`rounded-md border px-3 py-2 text-xs ${
                      profileNotice.type === "success"
                        ? "border-success/30 bg-success/10 text-success"
                        : "border-destructive/30 bg-destructive/10 text-destructive"
                    }`}
                  >
                    {profileNotice.text}
                  </div>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="admin-full-name">Full Name</Label>
                    <Input
                      id="admin-full-name"
                      value={fullName}
                      onChange={(e) => updateDraft({ fullName: e.target.value })}
                      placeholder="Alex Morgan"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="admin-email">Email Address</Label>
                    <Input
                      id="admin-email"
                      value={profile.email ?? ""}
                      disabled
                      className="bg-muted/50"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="admin-phone">Phone Number</Label>
                    <Input
                      id="admin-phone"
                      value={phone}
                      onChange={(e) => updateDraft({ phone: e.target.value })}
                      placeholder="+1 555 010 9988"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="admin-locale">Preferred Locale</Label>
                    <select
                      id="admin-locale"
                      value={locale}
                      onChange={(e) =>
                        updateDraft({ locale: e.target.value === "bn" ? "bn" : "en" })
                      }
                      className={QUEUE_SELECT_CLASS}
                    >
                      <option value="en">English (en)</option>
                      <option value="bn">Bengali (bn)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="admin-country">Country</Label>
                    <SearchableSelect
                      id="admin-country"
                      value={countryCode}
                      onValueChange={(val) => updateDraft({ countryCode: val })}
                      options={COUNTRY_OPTIONS}
                      placeholder="Select country..."
                      searchPlaceholder="Search country or ISO code..."
                      emptyText="No country found."
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="admin-phone-country">Phone Country Code</Label>
                    <SearchableSelect
                      id="admin-phone-country"
                      value={phoneCountryCode}
                      onValueChange={(val) =>
                        updateDraft({ phoneCountryCode: val })
                      }
                      options={PHONE_COUNTRY_OPTIONS}
                      placeholder="Select phone country code..."
                      searchPlaceholder="Search country or dial code (+1, +44)..."
                      emptyText="No calling code found."
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="admin-timezone">Timezone</Label>
                    <SearchableSelect
                      id="admin-timezone"
                      value={timezone}
                      onValueChange={(val) => updateDraft({ timezone: val })}
                      options={getTimezoneOptions()}
                      placeholder="Select timezone..."
                      searchPlaceholder="Search city, region, or UTC offset..."
                      emptyText="No timezone found."
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" loading={updateProfileMutation.isPending}>
                    Save Profile
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                {profile.mfa_enabled ? (
                  <ShieldCheck className="size-4 text-success" />
                ) : (
                  <ShieldAlert className="size-4 text-warning" />
                )}
                Two-Factor Authentication (TOTP MFA)
              </CardTitle>
              <CardDescription className="text-xs">
                Sensitive admin endpoints require TOTP MFA enabled on your platform staff account.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
              {mfaNotice ? (
                <div
                  className={`rounded-md border px-3 py-2 text-xs ${
                    mfaNotice.type === "success"
                      ? "border-success/30 bg-success/10 text-success"
                      : "border-destructive/30 bg-destructive/10 text-destructive"
                  }`}
                >
                  {mfaNotice.text}
                </div>
              ) : null}

              {profile.mfa_enabled ? (
                <div className="space-y-4">
                  <div className="grid gap-3 rounded-md border bg-muted/30 p-3 text-xs sm:grid-cols-3">
                    <div>
                      <div className="text-muted-foreground">MFA Status</div>
                      <div className="mt-0.5 flex items-center gap-1 font-medium text-success">
                        <CheckCircle2 className="size-3.5" />
                        Protected
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Active Sessions</div>
                      <div className="mt-0.5 font-medium">
                        {securityStatusQuery.data?.active_sessions_count ?? "—"}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Last Password Change</div>
                      <div className="mt-0.5 font-medium">
                        {securityStatusQuery.data?.password_changed_at
                          ? new Date(
                              securityStatusQuery.data.password_changed_at,
                            ).toLocaleDateString()
                          : "—"}
                      </div>
                    </div>
                  </div>

                  {backupCodes && backupCodes.length > 0 ? (
                    <div className="space-y-2 rounded-md border border-warning/30 bg-warning/10 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium">
                          One-Time Backup Codes (store safely)
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="rounded-md text-xs"
                          onClick={() =>
                            navigator.clipboard?.writeText(backupCodes.join("\n"))
                          }
                        >
                          <Copy className="size-3.5" />
                          Copy
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 font-mono text-xs sm:grid-cols-4">
                        {backupCodes.map((code) => (
                          <div
                            key={code}
                            className="rounded-sm border bg-background px-2 py-1 text-center"
                          >
                            {code}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <form
                    onSubmit={handleDisableMfa}
                    className="space-y-3 rounded-md border p-3"
                  >
                    <div className="text-xs font-medium text-foreground">
                      Disable TOTP MFA
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label htmlFor="mfa-disable-password">Current Password</Label>
                        <Input
                          id="mfa-disable-password"
                          type="password"
                          value={disablePassword}
                          onChange={(e) => setDisablePassword(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="mfa-disable-code">TOTP or Backup Code</Label>
                        <Input
                          id="mfa-disable-code"
                          value={disableCode}
                          onChange={(e) => setDisableCode(e.target.value)}
                          placeholder="123456"
                          required
                        />
                      </div>
                    </div>
                    <Button
                      type="submit"
                      variant="destructive"
                      size="sm"
                      disabled={disableMfaMutation.isPending}
                    >
                      {disableMfaMutation.isPending ? "Disabling..." : "Disable MFA"}
                    </Button>
                  </form>
                </div>
              ) : (
                <div className="space-y-4">
                  {!mfaSetupData ? (
                    <div className="flex flex-col gap-3 rounded-md border border-warning/30 bg-warning/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-1">
                        <div className="text-sm font-medium text-foreground">
                          MFA is not enabled on your admin account
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Enable TOTP authentication using Google Authenticator, 1Password, or Authy.
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        className="rounded-md text-xs"
                        loading={setupMfaMutation.isPending}
                        onClick={handleStartMfaSetup}
                      >
                        <KeyRound className="size-3.5" />
                        Setup TOTP MFA
                      </Button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleEnableMfa}
                      className="space-y-4 rounded-md border p-4"
                    >
                      <div className="space-y-1">
                        <div className="text-sm font-medium">
                          1. Add this secret to your authenticator app
                        </div>
                        <div className="flex items-center gap-2">
                          <code className="rounded-sm bg-muted px-2 py-1 font-mono text-xs">
                            {mfaSetupData.secret}
                          </code>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              navigator.clipboard?.writeText(mfaSetupData.secret)
                            }
                          >
                            <Copy className="size-3.5" />
                          </Button>
                        </div>
                        <p className="break-all text-[11px] text-muted-foreground">
                          URI: {mfaSetupData.otpauth_uri}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="mfa-verify-code">
                          2. Enter 6-digit verification code
                        </Label>
                        <div className="flex items-center gap-2">
                          <Input
                            id="mfa-verify-code"
                            value={mfaEnableCode}
                            onChange={(e) => setMfaEnableCode(e.target.value)}
                            placeholder="123456"
                            maxLength={6}
                            className="max-w-44 font-mono"
                            required
                          />
                          <Button
                            type="submit"
                            size="sm"
                            className="rounded-md text-xs"
                            loading={enableMfaMutation.isPending}
                          >
                            Verify & Enable
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setMfaSetupData(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm font-semibold">
                Change Password
              </CardTitle>
              <CardDescription className="text-xs">
                Updating your password revokes all other active sessions.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              <form onSubmit={handleChangePassword} className="space-y-4">
                {passwordNotice ? (
                  <div
                    className={`rounded-md border px-3 py-2 text-xs ${
                      passwordNotice.type === "success"
                        ? "border-success/30 bg-success/10 text-success"
                        : "border-destructive/30 bg-destructive/10 text-destructive"
                    }`}
                  >
                    {passwordNotice.text}
                  </div>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="current-password">Current Password</Label>
                    <Input
                      id="current-password"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="new-password">New Password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="confirm-password">Confirm New Password</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" loading={changePasswordMutation.isPending}>
                    Update Password
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-4">
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">
                  Active Device Sessions
                </CardTitle>
                <CardDescription className="text-xs">
                  Review signed-in devices and revoke any unrecognized session.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="rounded-md text-xs"
                loading={logoutAllMutation.isPending}
                onClick={handleLogoutAll}
              >
                <LogOut className="size-3.5" />
                Log Out All Devices
              </Button>
            </CardHeader>
            <CardContent className="space-y-3 p-4">
              {sessionsNotice ? (
                <div
                  className={`rounded-md border px-3 py-2 text-xs ${
                    sessionsNotice.type === "success"
                      ? "border-success/30 bg-success/10 text-success"
                      : "border-destructive/30 bg-destructive/10 text-destructive"
                  }`}
                >
                  {sessionsNotice.text}
                </div>
              ) : null}

              {sessionsQuery.isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-14 w-full rounded-md" />
                  <Skeleton className="h-14 w-full rounded-md" />
                </div>
              ) : sessionsQuery.data && sessionsQuery.data.length > 0 ? (
                <div className="divide-y rounded-md border border-border">
                  {sessionsQuery.data.map((session) => (
                    <div
                      key={session.id}
                      className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3">
                        <MonitorSmartphone className="mt-0.5 size-4 text-muted-foreground" />
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 text-xs font-medium">
                            <span>{session.ip_address || "Unknown IP"}</span>
                            {session.is_current ? (
                              <Badge variant="success" className="text-[10px]">
                                Current Session
                              </Badge>
                            ) : null}
                          </div>
                          <div className="line-clamp-1 text-[11px] text-muted-foreground">
                            {session.user_agent || "Unknown client"}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            Expires {new Date(session.expires_at).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={revokeSessionMutation.isPending}
                        onClick={() =>
                          handleRevokeSession(session.id, session.is_current)
                        }
                      >
                        Revoke
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No active sessions found.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={confirmRemoveAvatar}
        onOpenChange={setConfirmRemoveAvatar}
        title="Remove Profile Avatar"
        description="Are you sure you want to remove your profile image?"
        confirmLabel="Remove Avatar"
        loading={deleteAvatarMutation.isPending}
        onConfirm={handleDeleteAvatar}
      />
    </div>
  );
}
