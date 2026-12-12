"use client";

import * as React from "react";
import {
  Eye,
  KeyRound,
  LockOpen,
  MailCheck,
  MailQuestion,
  Search,
  ShieldAlert,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableEmptyRow,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import {
  useAssignUserRoles,
  useResetUserMfa,
  useSendUserPasswordReset,
  useSendUserVerificationEmail,
  useUnlockUser,
  useUpdateUserStatus,
  useUserDetail,
  useUsersList,
} from "@/features/users/hooks/use-users";
import { ApiError } from "@/lib/api/errors";
import { hasAllPermissions } from "@/lib/auth/permissions";

const ASSIGNABLE_ROLES = [
  { code: "customer", label: "Customer (B2C)" },
  { code: "b2b_buyer", label: "B2B Buyer" },
  { code: "seller", label: "Seller" },
  { code: "seller_owner", label: "Seller Owner" },
  { code: "platform_admin", label: "Platform Admin" },
  { code: "super_admin", label: "Super Admin" },
] as const;

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  if (err instanceof Error) return err.message;
  return "Request failed. Please try again.";
}

export function UsersView() {
  const { data: currentUser } = useCurrentUser();
  const canWrite = hasAllPermissions(currentUser?.permissions, ["users:write"]);

  const [page, setPage] = React.useState(1);
  const [searchInput, setSearchInput] = React.useState("");
  const [appliedSearch, setAppliedSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [roleFilter, setRoleFilter] = React.useState<string>("");
  const [selectedUserId, setSelectedUserId] = React.useState<string | null>(
    null,
  );
  const [draftRoles, setDraftRoles] = React.useState<string[] | null>(null);
  const [errorText, setErrorText] = React.useState<string | null>(null);

  const usersQuery = useUsersList({
    page,
    limit: 20,
    search: appliedSearch || undefined,
    is_active:
      statusFilter === "active"
        ? true
        : statusFilter === "inactive"
          ? false
          : undefined,
    role: roleFilter || undefined,
  });

  const items = usersQuery.data?.items ?? [];
  const meta = usersQuery.data?.meta;

  const userDetailQuery = useUserDetail(
    selectedUserId,
    Boolean(selectedUserId),
  );
  const selectedUser =
    userDetailQuery.data ??
    items.find((item) => item.id === selectedUserId) ??
    null;

  const currentRoles = draftRoles ?? selectedUser?.roles ?? [];

  const assignRolesMutation = useAssignUserRoles();
  const updateStatusMutation = useUpdateUserStatus();
  const unlockMutation = useUnlockUser();
  const resetMfaMutation = useResetUserMfa();
  const sendVerificationMutation = useSendUserVerificationEmail();
  const sendPasswordResetMutation = useSendUserPasswordReset();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  };

  const handleOpenUser = (id: string) => {
    setSelectedUserId(id);
    setDraftRoles(null);
    setErrorText(null);
  };

  const handleSaveRoles = async () => {
    if (!selectedUser || currentRoles.length === 0) return;
    setErrorText(null);
    try {
      await assignRolesMutation.mutateAsync({
        id: selectedUser.id,
        roles: currentRoles,
      });
      setDraftRoles(null);
      toast.success(
        `Updated roles for ${selectedUser.email ?? selectedUser.full_name}.`,
      );
    } catch (err) {
      setErrorText(formatError(err));
    }
  };

  const handleToggleStatus = async () => {
    if (!selectedUser) return;
    setErrorText(null);
    try {
      const nextActive = !selectedUser.is_active;
      await updateStatusMutation.mutateAsync({
        id: selectedUser.id,
        isActive: nextActive,
      });
      toast.success(
        nextActive
          ? "User account activated."
          : "User account deactivated and sessions revoked.",
      );
    } catch (err) {
      setErrorText(formatError(err));
    }
  };

  const handleUnlock = async () => {
    if (!selectedUser) return;
    setErrorText(null);
    try {
      await unlockMutation.mutateAsync(selectedUser.id);
      toast.success("Cleared login lockout counters for user.");
    } catch (err) {
      setErrorText(formatError(err));
    }
  };

  const handleResetMfa = async () => {
    if (!selectedUser) return;
    setErrorText(null);
    try {
      await resetMfaMutation.mutateAsync(selectedUser.id);
      toast.success(
        "MFA disabled, backup codes cleared, and active sessions revoked.",
      );
    } catch (err) {
      setErrorText(formatError(err));
    }
  };

  const handleSendVerificationEmail = async () => {
    if (!selectedUser) return;
    setErrorText(null);
    try {
      const res = await sendVerificationMutation.mutateAsync(selectedUser.id);
      toast.success(res.message || "Verification email sent.");
    } catch (err) {
      setErrorText(formatError(err));
    }
  };

  const handleSendPasswordReset = async () => {
    if (!selectedUser) return;
    setErrorText(null);
    try {
      const res = await sendPasswordResetMutation.mutateAsync(selectedUser.id);
      toast.success(res.message || "Password reset email sent.");
    } catch (err) {
      setErrorText(formatError(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users & Account Administration"
        description="Search marketplace accounts, inspect user details, assign roles, and manage security or email recovery actions."
      />

      <Card>
        <CardContent className="pt-6">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-wrap items-end gap-3"
          >
            <div className="min-w-56 flex-1 space-y-1.5">
              <Label htmlFor="users-search">Search name, email, or phone</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                <Input
                  id="users-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search users..."
                  className="pl-8"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="users-status-filter">Status</Label>
              <select
                id="users-status-filter"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="users-role-filter">Role</Label>
              <select
                id="users-role-filter"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
              >
                <option value="">All roles</option>
                {ASSIGNABLE_ROLES.map((role) => (
                  <option key={role.code} value={role.code}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" variant="secondary">
              Filter
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">Marketplace Users</CardTitle>
            <CardDescription className="text-xs">
              {meta ? `${meta.total} total accounts` : "Loading accounts..."}
            </CardDescription>
          </div>
          {meta && meta.total_pages > 1 ? (
            <div className="flex items-center gap-2 text-xs">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-muted-foreground">
                Page {meta.page} of {meta.total_pages}
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={page >= meta.total_pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          ) : null}
        </CardHeader>
        <CardContent className="p-0">
          {usersQuery.isLoading ? (
            <div className="space-y-2 p-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>MFA</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableEmptyRow colSpan={5} />
                ) : (
                  items.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="font-medium">{user.full_name}</div>
                        <div className="text-xs text-muted-foreground">
                          {user.email ?? user.phone ?? `ID #${user.id}`}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {user.roles.map((role) => (
                            <Badge
                              key={role}
                              variant="secondary"
                              className="font-mono text-[10px]"
                            >
                              {role}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          status={user.is_active ? "active" : "inactive"}
                        />
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={user.mfa_enabled ? "default" : "outline"}
                          className="text-[10px]"
                        >
                          {user.mfa_enabled ? "Enabled" : "Off"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenUser(user.id)}
                        >
                          <Eye className="size-3.5" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(selectedUserId)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedUserId(null);
            setDraftRoles(null);
            setErrorText(null);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {selectedUser ? selectedUser.full_name : "Account Details"}
            </DialogTitle>
            <DialogDescription>
              {selectedUser
                ? `${selectedUser.email ?? "No email"} · User ID #${selectedUser.id}`
                : "Loading user information..."}
            </DialogDescription>
          </DialogHeader>

          {errorText ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {errorText}
            </div>
          ) : null}

          {!selectedUser ? (
            <Skeleton className="h-48 w-full" />
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3 rounded-md border border-border/60 bg-muted/20 p-3 text-xs">
                <div>
                  <div className="text-muted-foreground">Account Status</div>
                  <div className="mt-0.5">
                    <StatusBadge
                      status={selectedUser.is_active ? "active" : "inactive"}
                    />
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground">Email Verification</div>
                  <div className="mt-0.5 font-medium">
                    {selectedUser.email_verified_at
                      ? "Verified"
                      : "Unverified"}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground">Phone</div>
                  <div className="font-medium">
                    {selectedUser.phone ?? "—"}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground">Phone Verified</div>
                  <div className="font-medium">
                    {selectedUser.phone_verified_at ? "Verified" : "Unverified"}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground">Country / Locale</div>
                  <div className="font-medium">
                    {selectedUser.country_code ?? "—"} · {selectedUser.locale}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground">Timezone</div>
                  <div className="font-medium">
                    {selectedUser.timezone ?? "—"}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground">MFA Status</div>
                  <div className="font-medium">
                    {selectedUser.mfa_enabled ? "Enabled" : "Off"}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground">Last Login</div>
                  <div className="font-medium">
                    {selectedUser.last_login_at
                      ? new Date(selectedUser.last_login_at).toLocaleString()
                      : "Never"}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground">Joined</div>
                  <div className="font-medium">
                    {new Date(selectedUser.created_at).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground">Phone Country</div>
                  <div className="font-mono font-medium">
                    {selectedUser.phone_country_code ?? "—"}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Assigned Roles</Label>
                <div className="grid gap-1.5 rounded-md border border-border p-3 sm:grid-cols-2">
                  {ASSIGNABLE_ROLES.map((role) => {
                    const checked = currentRoles.includes(role.code);
                    const checkboxId = `user-role-${role.code}`;
                    return (
                      <label
                        key={role.code}
                        htmlFor={checkboxId}
                        className="flex cursor-pointer items-center gap-2.5 rounded-sm p-1 text-xs hover:bg-muted/60"
                      >
                        <Checkbox
                          id={checkboxId}
                          checked={checked}
                          disabled={!canWrite}
                          onCheckedChange={(value) => {
                            const isChecked = value === true;
                            const next = isChecked
                              ? [...currentRoles, role.code]
                              : currentRoles.filter((r) => r !== role.code);
                            setDraftRoles(next);
                          }}
                        />
                        <span className="font-medium">{role.label}</span>
                      </label>
                    );
                  })}
                </div>
                {canWrite ? (
                  <div className="flex justify-end pt-1">
                    <Button
                      type="button"
                      size="sm"
                      disabled={
                        assignRolesMutation.isPending ||
                        currentRoles.length === 0
                      }
                      onClick={handleSaveRoles}
                    >
                      {assignRolesMutation.isPending
                        ? "Saving..."
                        : "Save Roles"}
                    </Button>
                  </div>
                ) : null}
              </div>

              {canWrite ? (
                <div className="space-y-2 border-t border-border/60 pt-4">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <ShieldAlert className="size-3.5" />
                    Account, Security & Email Actions
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={
                        selectedUser.is_active ? "destructive" : "default"
                      }
                      disabled={updateStatusMutation.isPending}
                      onClick={handleToggleStatus}
                    >
                      {selectedUser.is_active ? (
                        <>
                          <UserX className="size-3.5" />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <UserCheck className="size-3.5" />
                          Activate
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={unlockMutation.isPending}
                      onClick={handleUnlock}
                    >
                      <LockOpen className="size-3.5" />
                      Unlock Account
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={
                        resetMfaMutation.isPending || !selectedUser.mfa_enabled
                      }
                      onClick={handleResetMfa}
                    >
                      <KeyRound className="size-3.5" />
                      Reset MFA
                    </Button>
                    {!selectedUser.email_verified_at && selectedUser.email ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={sendVerificationMutation.isPending}
                        onClick={handleSendVerificationEmail}
                      >
                        <MailCheck className="size-3.5" />
                        {sendVerificationMutation.isPending
                          ? "Sending..."
                          : "Send Verification Email"}
                      </Button>
                    ) : null}
                    {selectedUser.email && selectedUser.is_active ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={sendPasswordResetMutation.isPending}
                        onClick={handleSendPasswordReset}
                      >
                        <MailQuestion className="size-3.5" />
                        {sendPasswordResetMutation.isPending
                          ? "Sending..."
                          : "Send Password Reset"}
                      </Button>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
