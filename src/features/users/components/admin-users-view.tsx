"use client";

import * as React from "react";
import {
  CheckCircle2,
  KeyRound,
  LockOpen,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { hasAllPermissions, isSuperAdmin } from "@/lib/auth/permissions";
import type { UserProfile } from "@/types/api";
import { useAuthContext } from "@/providers/auth-provider";
import {
  useAssignUserRoles,
  useResetUserMfa,
  useUnlockUser,
  useUpdateUserStatus,
  useUserDetail,
  useUsersList,
} from "@/features/users/hooks/use-users";
import {
  ALL_ROLE_OPTIONS,
  assignRolesSchema,
  type ListUsersQuery,
  type RoleScope,
} from "@/features/users/schemas/users.schema";
import {
  DetailField,
  extractErrorMessage,
  formatDateTime,
  formatShortDate,
  QUEUE_SELECT_CLASS,
  QueueErrorBanner,
  QueuePagination,
  useDebouncedValue,
} from "@/components/common/admin-queue-controls";
import {
  CompactStatStrip,
  type CompactStatItem,
} from "@/components/common/compact-stat-strip";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ActiveFilter = "all" | "active" | "inactive";

export function AdminUsersView() {
  const { user: currentUser } = useAuthContext();
  const canWriteUsers = hasAllPermissions(currentUser?.permissions, [
    "users:write",
  ]);
  const actorIsSuperAdmin = isSuperAdmin(currentUser?.roles);

  const [page, setPage] = React.useState(1);
  const [activeFilter, setActiveFilter] = React.useState<ActiveFilter>("all");
  const [roleFilter, setRoleFilter] = React.useState<string>("all");
  const [searchInput, setSearchInput] = React.useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);

  const [selectedUserId, setSelectedUserId] = React.useState<string | null>(
    null,
  );

  const queryParams: ListUsersQuery = React.useMemo(
    () => ({
      page,
      limit: 20,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(activeFilter === "active"
        ? { is_active: true }
        : activeFilter === "inactive"
          ? { is_active: false }
          : {}),
      ...(roleFilter !== "all" ? { role: roleFilter } : {}),
    }),
    [page, debouncedSearch, activeFilter, roleFilter],
  );

  const listQuery = useUsersList(queryParams);
  const totalCountQuery = useUsersList({ page: 1, limit: 1 });
  const activeCountQuery = useUsersList({
    page: 1,
    limit: 1,
    is_active: true,
  });
  const inactiveCountQuery = useUsersList({
    page: 1,
    limit: 1,
    is_active: false,
  });
  const b2bCountQuery = useUsersList({
    page: 1,
    limit: 1,
    role: "b2b_buyer",
  });

  const statItems: CompactStatItem[] = [
    {
      label: "Total Users",
      value: String(totalCountQuery.data?.meta.total ?? "—"),
      unit: "Accounts",
      icon: Users,
    },
    {
      label: "Active Accounts",
      value: String(activeCountQuery.data?.meta.total ?? "—"),
      unit: "Enabled",
      icon: UserCheck,
    },
    {
      label: "Deactivated",
      value: String(inactiveCountQuery.data?.meta.total ?? "—"),
      unit: "Suspended",
      icon: UserX,
    },
    {
      label: "B2B Buyers",
      value: String(b2bCountQuery.data?.meta.total ?? "—"),
      unit: "Business roles",
      icon: Shield,
    },
  ];

  const selectedFromList =
    listQuery.data?.items.find((u) => u.id === selectedUserId) ?? null;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Users & RBAC Management"
        description="Inspect accounts, assign roles, update account status, clear login lockouts, and reset MFA."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={listQuery.isFetching}
            onClick={() => {
              void listQuery.refetch();
              void totalCountQuery.refetch();
              void activeCountQuery.refetch();
              void inactiveCountQuery.refetch();
              void b2bCountQuery.refetch();
            }}
            className="rounded-md text-xs"
          >
            <RefreshCw
              className={
                listQuery.isFetching ? "size-3.5 animate-spin" : "size-3.5"
              }
            />
            Refresh
          </Button>
        }
      />

      <CompactStatStrip items={statItems} />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Tabs
              value={activeFilter}
              onValueChange={(next) => {
                setActiveFilter(next as ActiveFilter);
                setPage(1);
              }}
            >
              <TabsList className="rounded-md">
                <TabsTrigger value="all" className="rounded-sm text-xs">
                  All
                </TabsTrigger>
                <TabsTrigger value="active" className="rounded-sm text-xs">
                  Active
                </TabsTrigger>
                <TabsTrigger value="inactive" className="rounded-sm text-xs">
                  Inactive
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-56 flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search name, email, phone..."
                  className="h-9 rounded-md pl-8 text-xs"
                  aria-label="Search users"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by role"
                className={QUEUE_SELECT_CLASS}
              >
                <option value="all">All Roles</option>
                {ALL_ROLE_OPTIONS.map((role) => (
                  <option key={role.code} value={role.code}>
                    {role.label} ({role.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {listQuery.isError ? (
            <QueueErrorBanner
              error={listQuery.error}
              onRetry={() => void listQuery.refetch()}
            />
          ) : null}

          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 text-xs">User</TableHead>
                  <TableHead className="px-3 text-xs">Contact</TableHead>
                  <TableHead className="px-3 text-xs">Roles</TableHead>
                  <TableHead className="px-3 text-xs">MFA</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-xs">Last Login</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {listQuery.isLoading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <TableRow key={idx}>
                      <TableCell colSpan={7} className="px-3 py-3">
                        <Skeleton className="h-6 w-full rounded-sm" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : !listQuery.data || listQuery.data.items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="px-3 py-10 text-center text-xs text-muted-foreground"
                    >
                      No users match the current filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  listQuery.data.items.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell className="px-3 py-2.5">
                        <div className="space-y-0.5">
                          <p className="text-xs font-medium text-foreground">
                            {account.full_name}
                          </p>
                          <p className="font-mono text-[11px] text-muted-foreground">
                            #{account.id}
                            {account.country_code
                              ? ` · ${account.country_code}`
                              : ""}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs">
                        <p className="text-foreground">
                          {account.email ?? "—"}
                        </p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {account.phone ?? "—"}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <div className="flex flex-wrap gap-1">
                          {account.roles.length === 0 ? (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          ) : (
                            account.roles.map((role) => (
                              <Badge
                                key={role}
                                variant={
                                  role === "super_admin"
                                    ? "default"
                                    : role === "platform_admin"
                                      ? "info"
                                      : "secondary"
                                }
                                className="rounded-sm font-mono text-[10px]"
                              >
                                {role}
                              </Badge>
                            ))
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <Badge
                          variant={account.mfa_enabled ? "success" : "outline"}
                          className="rounded-sm text-[11px]"
                        >
                          {account.mfa_enabled ? "Enabled" : "Off"}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <StatusBadge
                          status={account.is_active ? "active" : "inactive"}
                        />
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-xs text-muted-foreground tabular-nums">
                        {formatShortDate(account.last_login_at)}
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedUserId(account.id)}
                          className="h-7 rounded-md px-2.5 text-xs"
                        >
                          Manage
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            <QueuePagination
              meta={listQuery.data?.meta}
              isFetching={listQuery.isFetching}
              onPageChange={setPage}
            />
          </div>
        </CardContent>
      </Card>

      <UserManageSheet
        userId={selectedUserId}
        initialUser={selectedFromList}
        currentUserId={currentUser?.id ?? null}
        canWriteUsers={canWriteUsers}
        actorIsSuperAdmin={actorIsSuperAdmin}
        onClose={() => setSelectedUserId(null)}
      />
    </div>
  );
}

function UserManageSheet({
  userId,
  initialUser,
  currentUserId,
  canWriteUsers,
  actorIsSuperAdmin,
  onClose,
}: {
  userId: string | null;
  initialUser: UserProfile | null;
  currentUserId: string | null;
  canWriteUsers: boolean;
  actorIsSuperAdmin: boolean;
  onClose: () => void;
}) {
  const detailQuery = useUserDetail(userId);
  const account = detailQuery.data ?? initialUser;

  return (
    <Sheet open={Boolean(userId)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="border-b border-border">
          <div className="flex items-center gap-2 pr-6">
            <SheetTitle className="text-base">
              {account?.full_name ?? "User Account"}
            </SheetTitle>
            {account ? (
              <StatusBadge
                status={account.is_active ? "active" : "inactive"}
              />
            ) : null}
          </div>
          <SheetDescription className="text-xs">
            {account
              ? `User #${account.id} · Joined ${formatDateTime(account.created_at)}`
              : "Loading user profile..."}
          </SheetDescription>
        </SheetHeader>

        {account ? (
          <div className="space-y-5 p-4">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <DetailField label="Email" value={account.email} />
              <DetailField label="Phone" value={account.phone} mono />
              <DetailField
                label="Email Verified"
                value={formatDateTime(account.email_verified_at)}
              />
              <DetailField
                label="Phone Verified"
                value={formatDateTime(account.phone_verified_at)}
              />
              <DetailField
                label="Country / Locale"
                value={`${account.country_code ?? "—"} · ${account.locale}`}
                mono
              />
              <DetailField label="Timezone" value={account.timezone} mono />
              <DetailField
                label="Last Login"
                value={formatDateTime(account.last_login_at)}
              />
              <DetailField
                label="Referral Code"
                value={account.referral_code}
                mono
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-muted-foreground">
                Effective Permissions ({account.permissions.length})
              </p>
              <div className="flex flex-wrap gap-1 rounded-md border border-border bg-muted/20 p-2.5">
                {account.permissions.length === 0 ? (
                  <span className="text-xs text-muted-foreground">
                    No explicit permissions assigned.
                  </span>
                ) : (
                  account.permissions.map((perm) => (
                    <Badge
                      key={perm}
                      variant="outline"
                      className="rounded-sm font-mono text-[10px]"
                    >
                      {perm}
                    </Badge>
                  ))
                )}
              </div>
            </div>

            <Separator />

            <UserManageForm
              key={account.id}
              account={account}
              isSelf={currentUserId === account.id}
              canWriteUsers={canWriteUsers}
              actorIsSuperAdmin={actorIsSuperAdmin}
              onClose={onClose}
            />
          </div>
        ) : (
          <div className="space-y-3 p-4">
            <Skeleton className="h-24 w-full rounded-md" />
            <Skeleton className="h-24 w-full rounded-md" />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function UserManageForm({
  account,
  isSelf,
  canWriteUsers,
  actorIsSuperAdmin,
  onClose,
}: {
  account: UserProfile;
  isSelf: boolean;
  canWriteUsers: boolean;
  actorIsSuperAdmin: boolean;
  onClose: () => void;
}) {
  const assignRolesMutation = useAssignUserRoles();
  const updateStatusMutation = useUpdateUserStatus();
  const unlockMutation = useUnlockUser();
  const resetMfaMutation = useResetUserMfa();

  const [selectedRoles, setSelectedRoles] = React.useState<string[]>(
    account.roles,
  );
  const [scope, setScope] = React.useState<RoleScope | "auto">("auto");
  const [confirmMfaReset, setConfirmMfaReset] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = React.useState<string | null>(null);

  const targetIsSuperAdmin = account.roles.includes("super_admin");
  const canModifyTargetRoles =
    canWriteUsers && (actorIsSuperAdmin || !targetIsSuperAdmin);

  const anyPending =
    assignRolesMutation.isPending ||
    updateStatusMutation.isPending ||
    unlockMutation.isPending ||
    resetMfaMutation.isPending;

  function toggleRole(code: string) {
    setSelectedRoles((prev) =>
      prev.includes(code) ? prev.filter((r) => r !== code) : [...prev, code],
    );
  }

  async function handleSaveRoles(event: React.FormEvent) {
    event.preventDefault();
    setActionError(null);
    setActionSuccess(null);

    const payload = {
      roles: selectedRoles,
      ...(scope !== "auto" ? { scope } : {}),
    };

    const parsed = assignRolesSchema.safeParse(payload);
    if (!parsed.success) {
      setActionError(
        parsed.error.issues[0]?.message ?? "Select at least one valid role.",
      );
      return;
    }

    try {
      const updated = await assignRolesMutation.mutateAsync({
        id: account.id,
        payload: parsed.data,
      });
      setSelectedRoles(updated.roles);
      setActionSuccess(`Roles updated for ${updated.full_name}.`);
    } catch (error) {
      setActionError(extractErrorMessage(error, "Failed to update roles."));
    }
  }

  async function handleToggleStatus() {
    setActionError(null);
    setActionSuccess(null);
    try {
      const updated = await updateStatusMutation.mutateAsync({
        id: account.id,
        payload: { is_active: !account.is_active },
      });
      setActionSuccess(
        `Account ${updated.is_active ? "activated" : "deactivated"} successfully.`,
      );
    } catch (error) {
      setActionError(extractErrorMessage(error, "Failed to update status."));
    }
  }

  async function handleUnlock() {
    setActionError(null);
    setActionSuccess(null);
    try {
      await unlockMutation.mutateAsync(account.id);
      setActionSuccess("Login lockout counters cleared.");
    } catch (error) {
      setActionError(extractErrorMessage(error, "Failed to unlock account."));
    }
  }

  async function handleResetMfa() {
    setActionError(null);
    setActionSuccess(null);
    try {
      await resetMfaMutation.mutateAsync(account.id);
      setConfirmMfaReset(false);
      setActionSuccess("MFA disabled, backup codes cleared, sessions revoked.");
    } catch (error) {
      setActionError(extractErrorMessage(error, "Failed to reset MFA."));
    }
  }

  return (
    <div className="space-y-5">
      {!canWriteUsers ? (
        <p className="rounded-md border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          Read-only access: your role does not include{" "}
          <span className="font-mono">users:write</span>.
        </p>
      ) : null}

      <form onSubmit={handleSaveRoles} className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Role Assignment
            </h3>
            <p className="text-xs text-muted-foreground">
              Replace assigned user roles. Only super_admin can assign or modify
              super_admin.
            </p>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {ALL_ROLE_OPTIONS.map((role) => {
            const disabled =
              !canModifyTargetRoles ||
              anyPending ||
              (role.code === "super_admin" && !actorIsSuperAdmin);
            const checked = selectedRoles.includes(role.code);

            return (
              <label
                key={role.code}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => toggleRole(role.code)}
                    className="size-3.5 rounded-xs accent-primary"
                  />
                  <span className="font-medium text-foreground">
                    {role.label}
                  </span>
                </span>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {role.scope}
                </span>
              </label>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="role_scope" className="text-xs">
              Scope filter
            </Label>
            <select
              id="role_scope"
              value={scope}
              disabled={!canModifyTargetRoles || anyPending}
              onChange={(e) => setScope(e.target.value as RoleScope | "auto")}
              className={QUEUE_SELECT_CLASS}
            >
              <option value="auto">Auto (match code)</option>
              <option value="platform">platform</option>
              <option value="company">company</option>
              <option value="seller">seller</option>
              <option value="customer">customer</option>
            </select>
          </div>

          <Button
            type="submit"
            size="sm"
            disabled={!canModifyTargetRoles || anyPending}
            className="rounded-md text-xs"
          >
            <CheckCircle2 className="size-3.5" />
            {assignRolesMutation.isPending ? "Saving..." : "Save Roles"}
          </Button>
        </div>
      </form>

      <Separator />

      <div className="space-y-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Account Security Actions
          </h3>
          <p className="text-xs text-muted-foreground">
            Manage account activation, brute-force lockouts, and MFA recovery.
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            type="button"
            variant={account.is_active ? "destructive" : "default"}
            size="sm"
            disabled={
              !canWriteUsers ||
              anyPending ||
              (isSelf && account.is_active) ||
              (!actorIsSuperAdmin && targetIsSuperAdmin)
            }
            onClick={() => void handleToggleStatus()}
            className="justify-start rounded-md text-xs"
          >
            {account.is_active ? (
              <>
                <UserX className="size-3.5" />
                Deactivate Account
              </>
            ) : (
              <>
                <UserCheck className="size-3.5" />
                Activate Account
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!canWriteUsers || anyPending}
            onClick={() => void handleUnlock()}
            className="justify-start rounded-md text-xs"
          >
            <LockOpen className="size-3.5" />
            Clear Login Lockout
          </Button>
        </div>

        {account.mfa_enabled ? (
          !confirmMfaReset ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!canWriteUsers || anyPending}
              onClick={() => setConfirmMfaReset(true)}
              className="w-full justify-start rounded-md border-destructive/30 text-xs text-destructive"
            >
              <KeyRound className="size-3.5" />
              Reset MFA & Revoke Sessions
            </Button>
          ) : (
            <div className="space-y-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs">
              <div className="flex items-start gap-2 text-destructive">
                <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                <p>
                  This will disable two-factor authentication, delete backup
                  codes, and revoke all active sessions for{" "}
                  <span className="font-semibold">{account.full_name}</span>.
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={anyPending}
                  onClick={() => setConfirmMfaReset(false)}
                  className="h-7 rounded-md text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={anyPending}
                  onClick={() => void handleResetMfa()}
                  className="h-7 rounded-md text-xs"
                >
                  {resetMfaMutation.isPending
                    ? "Resetting..."
                    : "Confirm MFA Reset"}
                </Button>
              </div>
            </div>
          )
        ) : (
          <p className="text-xs text-muted-foreground">
            MFA is currently disabled for this account.
          </p>
        )}
      </div>

      {actionError ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {actionError}
        </div>
      ) : null}

      {actionSuccess ? (
        <div className="rounded-md border border-success/30 bg-success/15 px-3 py-2 text-xs text-success">
          {actionSuccess}
        </div>
      ) : null}

      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          className="rounded-md text-xs"
        >
          Close
        </Button>
      </div>
    </div>
  );
}
