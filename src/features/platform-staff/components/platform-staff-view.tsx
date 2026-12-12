"use client";

import * as React from "react";
import { Pencil, Plus, Shield, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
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
  DialogFooter,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import type {
  AdminRole,
  PlatformInvitation,
  PlatformStaffMember,
} from "@/features/platform-staff/api/platform-staff.api";
import {
  useAdminPermissions,
  useAdminRoles,
  useCreateAdminRole,
  useCreatePlatformInvitation,
  useDeleteAdminRole,
  usePlatformInvitations,
  usePlatformStaffList,
  useRemovePlatformStaff,
  useReplaceRolePermissions,
  useRevokePlatformInvitation,
  useUpdateAdminRole,
  useUpdatePlatformStaff,
} from "@/features/platform-staff/hooks/use-platform-staff";
import { platformInvitationSchema } from "@/features/platform-staff/schemas/platform-staff.schema";
import { ApiError } from "@/lib/api/errors";
import { isSuperAdmin } from "@/lib/auth/permissions";

function formatError(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.details?.[0]?.message;
    return detail ? `${err.message}: ${detail}` : err.message;
  }
  if (err instanceof Error) return err.message;
  return "Request failed. Please try again.";
}

export function PlatformStaffView() {
  const { data: currentUser } = useCurrentUser(true);
  const superAdmin = isSuperAdmin(currentUser?.roles);

  const staffQuery = usePlatformStaffList();
  const invitationsQuery = usePlatformInvitations(superAdmin);
  const permissionsQuery = useAdminPermissions(true);
  const rolesQuery = useAdminRoles("platform", true);

  const updateStaffMutation = useUpdatePlatformStaff();
  const removeStaffMutation = useRemovePlatformStaff();
  const createInviteMutation = useCreatePlatformInvitation();
  const revokeInviteMutation = useRevokePlatformInvitation();
  const createRoleMutation = useCreateAdminRole();
  const updateRoleMutation = useUpdateAdminRole();
  const replacePermsMutation = useReplaceRolePermissions();
  const deleteRoleMutation = useDeleteAdminRole();

  const [staffNotice, setStaffNotice] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [nowMs] = React.useState(() => Date.now());
  const [editingStaff, setEditingStaff] =
    React.useState<PlatformStaffMember | null>(null);
  const [editRoleCode, setEditRoleCode] = React.useState<string>("platform_admin");
  const [editStatus, setEditStatus] = React.useState<
    "active" | "inactive" | "suspended"
  >("active");
  const [removingStaff, setRemovingStaff] =
    React.useState<PlatformStaffMember | null>(null);
  const [revokingInvite, setRevokingInvite] =
    React.useState<PlatformInvitation | null>(null);
  const [deletingRole, setDeletingRole] = React.useState<AdminRole | null>(
    null,
  );

  const [inviteEmail, setInviteEmail] = React.useState("");
  const [inviteRoleCode, setInviteRoleCode] = React.useState<
    "super_admin" | "platform_admin"
  >("platform_admin");
  const [inviteNotice, setInviteNotice] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Roles & Permissions state
  const [newRoleCode, setNewRoleCode] = React.useState("");
  const [newRoleName, setNewRoleName] = React.useState("");
  const [newRoleDescription, setNewRoleDescription] = React.useState("");
  const [selectedRoleId, setSelectedRoleId] = React.useState<string | null>(
    null,
  );
  const [roleDraft, setRoleDraft] = React.useState<{
    roleId: string;
    name: string;
    description: string;
    permissions: string[];
  } | null>(null);
  const [roleNotice, setRoleNotice] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const roles = React.useMemo(() => rolesQuery.data ?? [], [rolesQuery.data]);
  const allPermissions = permissionsQuery.data ?? [];

  const activeRole: AdminRole | null = React.useMemo(() => {
    if (roles.length === 0) return null;
    if (selectedRoleId) {
      const found = roles.find((r) => r.id === selectedRoleId);
      if (found) return found;
    }
    return roles[0] ?? null;
  }, [roles, selectedRoleId]);

  const currentRoleName =
    roleDraft && activeRole && roleDraft.roleId === activeRole.id
      ? roleDraft.name
      : activeRole?.name ?? "";
  const currentRoleDescription =
    roleDraft && activeRole && roleDraft.roleId === activeRole.id
      ? roleDraft.description
      : activeRole?.description ?? "";
  const currentRolePermissions =
    roleDraft && activeRole && roleDraft.roleId === activeRole.id
      ? roleDraft.permissions
      : activeRole?.permissions ?? [];

  const updateActiveRoleDraft = (
    patch: Partial<{
      name: string;
      description: string;
      permissions: string[];
    }>,
  ) => {
    if (!activeRole) return;
    setRoleDraft((prev) => {
      const base =
        prev && prev.roleId === activeRole.id
          ? prev
          : {
              roleId: activeRole.id,
              name: activeRole.name,
              description: activeRole.description ?? "",
              permissions: activeRole.permissions,
            };
      return { ...base, ...patch };
    });
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteNotice(null);

    const parsed = platformInvitationSchema.safeParse({
      email: inviteEmail,
      role_code: inviteRoleCode,
    });
    if (!parsed.success) {
      setInviteNotice({
        type: "error",
        text: parsed.error.issues[0]?.message ?? "Invalid invitation input",
      });
      return;
    }

    try {
      await createInviteMutation.mutateAsync(parsed.data);
      setInviteEmail("");
      toast.success(`Invitation sent to ${parsed.data.email}.`);
    } catch (err) {
      setInviteNotice({ type: "error", text: formatError(err) });
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoleNotice(null);
    try {
      const created = await createRoleMutation.mutateAsync({
        scope: "platform",
        code: newRoleCode.trim().toLowerCase(),
        name: newRoleName.trim(),
        description: newRoleDescription.trim() || null,
      });
      setNewRoleCode("");
      setNewRoleName("");
      setNewRoleDescription("");
      setSelectedRoleId(created.id);
      setRoleDraft(null);
      toast.success(`Created role "${created.code}".`);
    } catch (err) {
      setRoleNotice({ type: "error", text: formatError(err) });
    }
  };

  const handleSaveRoleDetailsAndPermissions = async () => {
    if (!activeRole) return;
    setRoleNotice(null);
    try {
      await updateRoleMutation.mutateAsync({
        roleId: activeRole.id,
        payload: {
          name: currentRoleName.trim(),
          description: currentRoleDescription.trim() || null,
        },
      });
      await replacePermsMutation.mutateAsync({
        roleId: activeRole.id,
        permissionCodes: currentRolePermissions,
      });
      setRoleDraft(null);
      toast.success(`Saved role "${activeRole.code}" and permissions.`);
    } catch (err) {
      setRoleNotice({ type: "error", text: formatError(err) });
    }
  };

  const handleDeleteRole = async () => {
    if (!deletingRole) return;
    setRoleNotice(null);
    try {
      await deleteRoleMutation.mutateAsync(deletingRole.id);
      if (selectedRoleId === deletingRole.id) {
        setSelectedRoleId(null);
        setRoleDraft(null);
      }
      toast.success(`Deleted role "${deletingRole.code}".`);
      setDeletingRole(null);
    } catch (err) {
      setRoleNotice({ type: "error", text: formatError(err) });
      setDeletingRole(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Staff & RBAC"
        description="Manage platform staff members, onboarding invitations, and RBAC roles & permission matrices."
      />

      <Tabs defaultValue="staff" className="space-y-4">
        <TabsList>
          <TabsTrigger value="staff">Platform Staff</TabsTrigger>
          {superAdmin ? (
            <TabsTrigger value="invitations">Staff Invitations</TabsTrigger>
          ) : null}
          <TabsTrigger value="roles">Roles &amp; Permissions</TabsTrigger>
        </TabsList>

        <TabsContent value="staff" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Platform Staff Members</CardTitle>
              <CardDescription>
                View active and suspended platform staff. Super Admins can
                update roles, status, or remove staff access.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {staffNotice ? (
                <div
                  className={`rounded-lg border px-3 py-2 text-xs ${
                    staffNotice.type === "success"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-destructive/30 bg-destructive/10 text-destructive"
                  }`}
                >
                  {staffNotice.text}
                </div>
              ) : null}

              {staffQuery.isLoading ? (
                <Skeleton className="h-40 w-full" />
              ) : staffQuery.isError ? (
                <p className="text-xs text-destructive">
                  {formatError(staffQuery.error)}
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Staff Member</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(staffQuery.data ?? []).length === 0 ? (
                      <TableEmptyRow colSpan={4} />
                    ) : (
                      (staffQuery.data ?? []).map((member) => (
                      <TableRow key={member.user_id}>
                        <TableCell>
                          <div className="font-medium text-foreground">
                            {member.full_name}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {member.email || "—"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {member.role_name}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={member.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          {superAdmin && member.role_code !== "super_admin" ? (
                            <div className="inline-flex items-center justify-end gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                title="Edit staff"
                                aria-label="Edit staff"
                                onClick={() => {
                                  setEditingStaff(member);
                                  setEditRoleCode(member.role_code);
                                  setEditStatus(
                                    (member.status as
                                      | "active"
                                      | "inactive"
                                      | "suspended") || "active",
                                  );
                                }}
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              {member.user_id !== currentUser?.id ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  title="Remove platform staff"
                                  aria-label="Remove platform staff"
                                  onClick={() => setRemovingStaff(member)}
                                >
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
                              ) : null}
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {superAdmin ? (
          <TabsContent value="invitations" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Invite Platform Staff</CardTitle>
                <CardDescription>
                  Send a single-step onboarding invitation to a new platform
                  administrator email.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleCreateInvite}
                  className="flex flex-col gap-3 sm:flex-row sm:items-end"
                >
                  <div className="flex-1 space-y-1.5">
                    <Label htmlFor="invite-email">Staff Email</Label>
                    <Input
                      id="invite-email"
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="ops.admin@company.com"
                      required
                    />
                  </div>
                  <div className="w-full space-y-1.5 sm:w-48">
                    <Label htmlFor="invite-role">Role</Label>
                    <select
                      id="invite-role"
                      value={inviteRoleCode}
                      onChange={(e) =>
                        setInviteRoleCode(
                          e.target.value as "super_admin" | "platform_admin",
                        )
                      }
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                    >
                      <option value="platform_admin">Platform Admin</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </div>
                  <Button type="submit" loading={createInviteMutation.isPending}>
                    {!createInviteMutation.isPending ? (
                      <UserPlus className="size-3.5" />
                    ) : null}
                    Send Invite
                  </Button>
                </form>

                {inviteNotice ? (
                  <div
                    className={`mt-3 rounded-lg border px-3 py-2 text-xs ${
                      inviteNotice.type === "success"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-destructive/30 bg-destructive/10 text-destructive"
                    }`}
                  >
                    {inviteNotice.text}
                  </div>
                ) : null}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Invitation History</CardTitle>
              </CardHeader>
              <CardContent>
                {invitationsQuery.isLoading ? (
                  <Skeleton className="h-32 w-full" />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Expires</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(invitationsQuery.data ?? []).length === 0 ? (
                        <TableEmptyRow colSpan={5} />
                      ) : (
                        (invitationsQuery.data ?? []).map((inv) => {
                          const invStatus =
                            inv.status ??
                            (inv.revoked_at
                              ? "revoked"
                              : inv.accepted_at
                                ? "accepted"
                                : new Date(inv.expires_at).getTime() <= nowMs
                                  ? "expired"
                                  : "pending");
                          const roleLabel =
                            inv.role_name ??
                            roles.find((r) => r.code === inv.role_code)?.name ??
                            inv.role_code;

                          return (
                            <TableRow key={inv.id}>
                              <TableCell className="text-xs font-medium">
                                {inv.email || inv.phone || "—"}
                              </TableCell>
                              <TableCell className="text-xs">
                                {roleLabel}
                              </TableCell>
                              <TableCell>
                                <StatusBadge status={invStatus} />
                              </TableCell>
                              <TableCell className="text-xs text-muted-foreground">
                                {new Date(inv.expires_at).toLocaleDateString()}
                              </TableCell>
                              <TableCell className="text-right">
                                {invStatus === "pending" ? (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setRevokingInvite(inv)}
                                  >
                                    Revoke
                                  </Button>
                                ) : (
                                  <span className="text-xs text-muted-foreground">
                                    —
                                  </span>
                                )}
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
          </TabsContent>
        ) : null}

        <TabsContent value="roles" className="space-y-4">
          {roleNotice ? (
            <div
              className={`rounded-lg border px-3 py-2 text-xs ${
                roleNotice.type === "success"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-destructive/30 bg-destructive/10 text-destructive"
              }`}
            >
              {roleNotice.text}
            </div>
          ) : null}

          {superAdmin ? (
            <Card>
              <CardHeader>
                <CardTitle>Create Custom Role</CardTitle>
                <CardDescription>
                  Create custom roles (e.g. support_lead, finance_ops) and
                  assign granular permissions below.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleCreateRole}
                  className="grid gap-3 sm:grid-cols-3 sm:items-end"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="new-role-code">Code (snake_case)</Label>
                    <Input
                      id="new-role-code"
                      value={newRoleCode}
                      onChange={(e) => setNewRoleCode(e.target.value)}
                      placeholder="support_lead"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="new-role-name">Display Name</Label>
                    <Input
                      id="new-role-name"
                      value={newRoleName}
                      onChange={(e) => setNewRoleName(e.target.value)}
                      placeholder="Support Lead"
                      required
                    />
                  </div>
                  <Button type="submit" loading={createRoleMutation.isPending}>
                    {!createRoleMutation.isPending ? (
                      <Plus className="size-3.5" />
                    ) : null}
                    Add Role
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : null}

          <div className="grid gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle className="text-base">Platform Staff Roles</CardTitle>
                <CardDescription className="text-xs">
                  Select a platform role to inspect or edit admin permissions.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {rolesQuery.isLoading ? (
                  <Skeleton className="h-48 w-full" />
                ) : (
                  roles.map((role) => {
                    const isSelected = activeRole?.id === role.id;
                    return (
                      <div
                        key={role.id}
                        className={`flex items-center justify-between rounded-md border px-3 py-2 text-xs transition-colors ${
                          isSelected
                            ? "border-primary bg-accent/60"
                            : "border-border hover:bg-muted/50"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRoleId(role.id);
                            setRoleDraft(null);
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex items-center gap-2 font-medium text-foreground">
                            <Shield className="size-3.5 text-primary" />
                            <span className="truncate">{role.name}</span>
                            {role.is_system ? (
                              <Badge variant="secondary" className="text-[10px]">
                                System
                              </Badge>
                            ) : null}
                          </div>
                          <div className="mt-0.5 text-[11px] text-muted-foreground">
                            {role.scope}:{role.code} · {role.permissions.length}{" "}
                            permissions
                          </div>
                        </button>
                        {superAdmin && !role.is_system ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setDeletingRole(role)}
                            aria-label={`Delete role ${role.code}`}
                          >
                            <Trash2 className="size-3.5 text-destructive" />
                          </Button>
                        ) : null}
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle className="text-base">
                  {activeRole
                    ? `Role Matrix: ${activeRole.name} (${activeRole.scope}:${activeRole.code})`
                    : "Role Matrix"}
                </CardTitle>
                <CardDescription className="text-xs">
                  {superAdmin
                    ? "Update role metadata and toggle permissions."
                    : "Read-only permission view (Super Admin required to modify)."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!activeRole ? (
                  <p className="text-xs text-muted-foreground">
                    Select a role to view its permissions.
                  </p>
                ) : (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="edit-role-name">Role Name</Label>
                        <Input
                          id="edit-role-name"
                          value={currentRoleName}
                          disabled={!superAdmin}
                          onChange={(e) =>
                            updateActiveRoleDraft({ name: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="edit-role-desc">Description</Label>
                        <Input
                          id="edit-role-desc"
                          value={currentRoleDescription}
                          disabled={!superAdmin}
                          onChange={(e) =>
                            updateActiveRoleDraft({
                              description: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Assigned Permissions</Label>
                      <div className="grid max-h-72 gap-2 overflow-y-auto rounded-md border p-3 sm:grid-cols-2">
                        {allPermissions.map((perm) => {
                          const checked = currentRolePermissions.includes(
                            perm.code,
                          );
                          const checkboxId = `role-perm-${perm.id}`;
                          return (
                            <label
                              key={perm.id}
                              htmlFor={checkboxId}
                              className="flex cursor-pointer items-start gap-2.5 rounded-sm p-1.5 text-xs hover:bg-muted/60"
                            >
                              <Checkbox
                                id={checkboxId}
                                checked={checked}
                                disabled={!superAdmin}
                                onCheckedChange={(value) => {
                                  const isChecked = value === true;
                                  const next = isChecked
                                    ? [...currentRolePermissions, perm.code]
                                    : currentRolePermissions.filter(
                                        (c) => c !== perm.code,
                                      );
                                  updateActiveRoleDraft({ permissions: next });
                                }}
                                className="mt-0.5"
                              />
                              <div className="min-w-0">
                                <div className="font-mono font-medium text-foreground">
                                  {perm.code}
                                </div>
                                <div className="text-[11px] text-muted-foreground">
                                  {perm.description}
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {superAdmin ? (
                      <div className="flex justify-end">
                        <Button
                          type="button"
                          loading={
                            updateRoleMutation.isPending ||
                            replacePermsMutation.isPending
                          }
                          onClick={handleSaveRoleDetailsAndPermissions}
                        >
                          Save Role & Permissions
                        </Button>
                      </div>
                    ) : null}
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog
        open={Boolean(editingStaff)}
        onOpenChange={(open) => {
          if (!open) setEditingStaff(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Platform Staff</DialogTitle>
            <DialogDescription>
              {editingStaff
                ? `Update role and status for ${editingStaff.full_name} (${editingStaff.email ?? "—"}).`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editingStaff) return;
              setStaffNotice(null);
              try {
                await updateStaffMutation.mutateAsync({
                  userId: editingStaff.user_id,
                  payload: {
                    role_code: editRoleCode,
                    status: editStatus,
                  },
                });
                toast.success(`Updated ${editingStaff.full_name}.`);
                setEditingStaff(null);
              } catch (err) {
                setStaffNotice({
                  type: "error",
                  text: formatError(err),
                });
              }
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="edit-staff-role">Role</Label>
              <select
                id="edit-staff-role"
                value={editRoleCode}
                onChange={(e) => setEditRoleCode(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
              >
                {(roles.length > 0
                  ? roles
                  : [
                      { code: "platform_admin", name: "Platform Admin" },
                      { code: "super_admin", name: "Super Admin" },
                    ]
                ).map((role) => (
                  <option key={role.code} value={role.code}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-staff-status">Status</Label>
              <select
                id="edit-staff-status"
                value={editStatus}
                onChange={(e) =>
                  setEditStatus(
                    e.target.value as "active" | "inactive" | "suspended",
                  )
                }
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
              >
                <option value="active">active</option>
                <option value="inactive">inactive</option>
                <option value="suspended">suspended</option>
              </select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingStaff(null)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={updateStaffMutation.isPending}>
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(removingStaff)}
        onOpenChange={(open) => {
          if (!open) setRemovingStaff(null);
        }}
        title="Remove Platform Staff"
        description={
          removingStaff
            ? `Are you sure you want to remove ${removingStaff.full_name} (${removingStaff.email ?? "—"}) from platform staff?`
            : ""
        }
        confirmLabel="Remove Staff"
        loading={removeStaffMutation.isPending}
        onConfirm={async () => {
          if (!removingStaff) return;
          setStaffNotice(null);
          try {
            await removeStaffMutation.mutateAsync(removingStaff.user_id);
            toast.success(
              `Removed ${removingStaff.full_name} from platform staff.`,
            );
          } catch (err) {
            setStaffNotice({ type: "error", text: formatError(err) });
          } finally {
            setRemovingStaff(null);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(revokingInvite)}
        onOpenChange={(open) => {
          if (!open) setRevokingInvite(null);
        }}
        title="Revoke Staff Invitation"
        description={
          revokingInvite
            ? `Are you sure you want to revoke the pending invitation for ${revokingInvite.email || revokingInvite.phone || "this recipient"}?`
            : ""
        }
        confirmLabel="Revoke Invitation"
        loading={revokeInviteMutation.isPending}
        onConfirm={async () => {
          if (!revokingInvite) return;
          setInviteNotice(null);
          try {
            await revokeInviteMutation.mutateAsync(revokingInvite.id);
            toast.success("Invitation revoked.");
          } catch (err) {
            setInviteNotice({ type: "error", text: formatError(err) });
          } finally {
            setRevokingInvite(null);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingRole)}
        onOpenChange={(open) => {
          if (!open) setDeletingRole(null);
        }}
        title="Delete Custom Role"
        description={
          deletingRole
            ? `Are you sure you want to delete role "${deletingRole.name}" (${deletingRole.code})? This cannot be undone.`
            : ""
        }
        confirmLabel="Delete Role"
        loading={deleteRoleMutation.isPending}
        onConfirm={handleDeleteRole}
      />
    </div>
  );
}
