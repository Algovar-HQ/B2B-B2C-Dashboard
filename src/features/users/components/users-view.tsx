"use client";

import * as React from "react";
import {
  KeyRound,
  LockOpen,
  Search,
  ShieldAlert,
  UserCheck,
  UserX,
} from "lucide-react";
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
  const [notice, setNotice] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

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

  const activeUserId = selectedUserId ?? items[0]?.id ?? null;
  const userDetailQuery = useUserDetail(activeUserId, Boolean(activeUserId));
  const selectedUser =
    userDetailQuery.data ??
    items.find((item) => item.id === activeUserId) ??
    null;

  const currentRoles = draftRoles ?? selectedUser?.roles ?? [];

  const assignRolesMutation = useAssignUserRoles();
  const updateStatusMutation = useUpdateUserStatus();
  const unlockMutation = useUnlockUser();
  const resetMfaMutation = useResetUserMfa();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  };

  const handleSelectUser = (id: string) => {
    setSelectedUserId(id);
    setDraftRoles(null);
    setNotice(null);
  };

  const handleSaveRoles = async () => {
    if (!selectedUser || currentRoles.length === 0) return;
    setNotice(null);
    try {
      await assignRolesMutation.mutateAsync({
        id: selectedUser.id,
        roles: currentRoles,
      });
      setDraftRoles(null);
      setNotice({
        type: "success",
        text: `Updated roles for ${selectedUser.email ?? selectedUser.full_name}.`,
      });
    } catch (err) {
      setNotice({ type: "error", text: formatError(err) });
    }
  };

  const handleToggleStatus = async () => {
    if (!selectedUser) return;
    setNotice(null);
    try {
      const nextActive = !selectedUser.is_active;
      await updateStatusMutation.mutateAsync({
        id: selectedUser.id,
        isActive: nextActive,
      });
      setNotice({
        type: "success",
        text: nextActive
          ? "User account activated."
          : "User account deactivated and sessions revoked.",
      });
    } catch (err) {
      setNotice({ type: "error", text: formatError(err) });
    }
  };

  const handleUnlock = async () => {
    if (!selectedUser) return;
    setNotice(null);
    try {
      await unlockMutation.mutateAsync(selectedUser.id);
      setNotice({
        type: "success",
        text: "Cleared login lockout counters for user.",
      });
    } catch (err) {
      setNotice({ type: "error", text: formatError(err) });
    }
  };

  const handleResetMfa = async () => {
    if (!selectedUser) return;
    setNotice(null);
    try {
      await resetMfaMutation.mutateAsync(selectedUser.id);
      setNotice({
        type: "success",
        text: "MFA disabled, backup codes cleared, and active sessions revoked.",
      });
    } catch (err) {
      setNotice({ type: "error", text: formatError(err) });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users & Account Administration"
        description="Search marketplace accounts, inspect profile security posture, assign roles, unlock accounts, and reset MFA."
      />

      {notice ? (
        <div
          className={
            notice.type === "error"
              ? "rounded-md border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
              : "rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-300"
          }
        >
          {notice.text}
        </div>
      ) : null}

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

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.length === 0 ? (
                    <TableEmptyRow colSpan={4} />
                  ) : (
                    items.map((user) => {
                      const isSelected = selectedUser?.id === user.id;
                      return (
                        <TableRow
                          key={user.id}
                          onClick={() => handleSelectUser(user.id)}
                          className={
                            isSelected
                              ? "cursor-pointer bg-muted/60"
                              : "cursor-pointer"
                          }
                        >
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
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">
              {selectedUser ? selectedUser.full_name : "Account Details"}
            </CardTitle>
            <CardDescription className="text-xs">
              {selectedUser
                ? `${selectedUser.email ?? "No email"} · ID #${selectedUser.id}`
                : "Select a user row to inspect or manage account controls."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {!selectedUser ? (
              <p className="text-sm text-muted-foreground">
                No user selected.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 rounded-md border border-border/60 bg-muted/20 p-3 text-xs">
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
                    <div className="text-muted-foreground">Email Verified</div>
                    <div className="font-medium">
                      {selectedUser.email_verified_at ? "Verified" : "Unverified"}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Phone</div>
                    <div className="font-medium">
                      {selectedUser.phone ?? "—"}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Assigned Roles</Label>
                  <div className="grid gap-1.5 rounded-md border border-border p-3">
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
                          <span className="font-mono text-[11px] text-muted-foreground">
                            ({role.code})
                          </span>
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
                      Security & Recovery Actions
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
                          resetMfaMutation.isPending ||
                          !selectedUser.mfa_enabled
                        }
                        onClick={handleResetMfa}
                      >
                        <KeyRound className="size-3.5" />
                        Reset MFA
                      </Button>
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
