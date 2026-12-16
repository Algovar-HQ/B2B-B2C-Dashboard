"use client";

import * as React from "react";
import {
  CheckCircle2,
  MailPlus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserCog,
  UserPlus,
  Users,
} from "lucide-react";
import { isSuperAdmin } from "@/lib/auth/permissions";
import { useAuthContext } from "@/providers/auth-provider";
import {
  useCreatePlatformInvitation,
  usePlatformInvitations,
  usePlatformStaffList,
  useRemovePlatformStaff,
  useRevokePlatformInvitation,
  useUpdatePlatformStaff,
} from "@/features/platform-staff/hooks/use-platform-staff";
import {
  createPlatformInvitationSchema,
  type PlatformInvitation,
  type PlatformRoleCode,
  type PlatformStaffMember,
  type PlatformStaffStatus,
  updatePlatformStaffSchema,
} from "@/features/platform-staff/schemas/platform-staff.schema";
import {
  DetailField,
  extractErrorMessage,
  formatDateTime,
  formatShortDate,
  QUEUE_SELECT_CLASS,
  QueueErrorBanner,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function getInvitationStatus(inv: PlatformInvitation): string {
  if (inv.revoked_at) return "revoked";
  if (inv.accepted_at) return "approved";
  if (new Date(inv.expires_at).getTime() <= Date.now()) return "inactive";
  return "pending";
}

function getInvitationLabel(inv: PlatformInvitation): string {
  if (inv.revoked_at) return "Revoked";
  if (inv.accepted_at) return "Accepted";
  if (new Date(inv.expires_at).getTime() <= Date.now()) return "Expired";
  return "Pending";
}

export function AdminPlatformStaffView() {
  const { user: currentUser } = useAuthContext();
  const actorIsSuperAdmin = isSuperAdmin(currentUser?.roles);

  const staffQuery = usePlatformStaffList();
  const invitationsQuery = usePlatformInvitations(actorIsSuperAdmin);
  const revokeMutation = useRevokePlatformInvitation();

  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [selectedStaffUserId, setSelectedStaffUserId] = React.useState<
    string | null
  >(null);
  const [inviteActionError, setInviteActionError] = React.useState<
    string | null
  >(null);

  const staffList = staffQuery.data ?? [];
  const selectedStaff =
    staffList.find((m) => m.user_id === selectedStaffUserId) ?? null;
  const invitationsList = invitationsQuery.data ?? [];

  const activeStaffCount = staffList.filter(
    (m) => m.status === "active",
  ).length;
  const superAdminCount = staffList.filter(
    (m) => m.role_code === "super_admin",
  ).length;
  const pendingInvitesCount = invitationsList.filter(
    (inv) => getInvitationStatus(inv) === "pending",
  ).length;

  const statItems: CompactStatItem[] = [
    {
      label: "Total Staff",
      value: staffQuery.data ? String(staffList.length) : "—",
      unit: "Members",
      icon: Users,
    },
    {
      label: "Active Admins",
      value: staffQuery.data ? String(activeStaffCount) : "—",
      unit: "Enabled",
      icon: CheckCircle2,
    },
    {
      label: "Super Admins",
      value: staffQuery.data ? String(superAdminCount) : "—",
      unit: "Full control",
      icon: ShieldCheck,
    },
    {
      label: "Pending Invites",
      value: actorIsSuperAdmin
        ? invitationsQuery.data
          ? String(pendingInvitesCount)
          : "—"
        : "Restricted",
      unit: actorIsSuperAdmin ? "Open tokens" : "super_admin only",
      icon: MailPlus,
    },
  ];

  async function handleRevokeInvitation(invitationId: string) {
    setInviteActionError(null);
    try {
      await revokeMutation.mutateAsync(invitationId);
    } catch (error) {
      setInviteActionError(
        extractErrorMessage(error, "Could not revoke invitation."),
      );
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Platform Staff & Invitations"
        description="View platform administrators, invite new platform staff (super_admin only), and manage staff roles or status."
        actions={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={staffQuery.isFetching || invitationsQuery.isFetching}
              onClick={() => {
                void staffQuery.refetch();
                if (actorIsSuperAdmin) {
                  void invitationsQuery.refetch();
                }
              }}
              className="rounded-md text-xs"
            >
              <RefreshCw
                className={
                  staffQuery.isFetching || invitationsQuery.isFetching
                    ? "size-3.5 animate-spin"
                    : "size-3.5"
                }
              />
              Refresh
            </Button>
            {actorIsSuperAdmin ? (
              <Button
                type="button"
                size="sm"
                onClick={() => setInviteOpen(true)}
                className="rounded-md text-xs"
              >
                <UserPlus className="size-3.5" />
                Invite Staff
              </Button>
            ) : null}
          </div>
        }
      />

      <CompactStatStrip items={statItems} />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardContent className="p-4">
          <Tabs defaultValue="staff" className="space-y-3">
            <TabsList className="rounded-md">
              <TabsTrigger value="staff" className="rounded-sm text-xs">
                Staff Members ({staffList.length})
              </TabsTrigger>
              <TabsTrigger value="invitations" className="rounded-sm text-xs">
                Invitations
                {actorIsSuperAdmin ? ` (${invitationsList.length})` : ""}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="staff" className="space-y-3">
              {staffQuery.isError ? (
                <QueueErrorBanner
                  error={staffQuery.error}
                  onRetry={() => void staffQuery.refetch()}
                />
              ) : null}

              <div className="overflow-hidden rounded-md border border-border">
                <Table>
                  <TableHeader className="bg-muted/40">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="px-3 text-xs">Member</TableHead>
                      <TableHead className="px-3 text-xs">Contact</TableHead>
                      <TableHead className="px-3 text-xs">Role</TableHead>
                      <TableHead className="px-3 text-xs">Status</TableHead>
                      <TableHead className="px-3 text-xs">Added</TableHead>
                      <TableHead className="px-3 text-right text-xs">
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {staffQuery.isLoading ? (
                      Array.from({ length: 4 }).map((_, idx) => (
                        <TableRow key={idx}>
                          <TableCell colSpan={6} className="px-3 py-3">
                            <Skeleton className="h-6 w-full rounded-sm" />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : staffList.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="px-3 py-10 text-center text-xs text-muted-foreground"
                        >
                          No platform staff members found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      staffList.map((member) => (
                        <TableRow key={member.user_id}>
                          <TableCell className="px-3 py-2.5">
                            <div className="space-y-0.5">
                              <p className="text-xs font-medium text-foreground">
                                {member.full_name}
                              </p>
                              <p className="font-mono text-[11px] text-muted-foreground">
                                User #{member.user_id}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="px-3 py-2.5 text-xs">
                            <p className="text-foreground">
                              {member.email ?? "—"}
                            </p>
                            <p className="font-mono text-[11px] text-muted-foreground">
                              {member.phone ?? "—"}
                            </p>
                          </TableCell>
                          <TableCell className="px-3 py-2.5">
                            <Badge
                              variant={
                                member.role_code === "super_admin"
                                  ? "default"
                                  : "info"
                              }
                              className="rounded-sm font-mono text-[11px]"
                            >
                              {member.role_code}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-3 py-2.5">
                            <StatusBadge status={member.status} />
                          </TableCell>
                          <TableCell className="px-3 py-2.5 text-xs text-muted-foreground tabular-nums">
                            {formatShortDate(member.created_at)}
                          </TableCell>
                          <TableCell className="px-3 py-2.5 text-right">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedStaffUserId(member.user_id)}
                              className="h-7 rounded-md px-2.5 text-xs"
                            >
                              <UserCog className="size-3.5" />
                              {actorIsSuperAdmin ? "Manage" : "Inspect"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="invitations" className="space-y-3">
              {!actorIsSuperAdmin ? (
                <div className="rounded-md border border-border bg-muted/30 p-4 text-xs text-muted-foreground">
                  Platform staff invitation management is restricted to{" "}
                  <span className="font-mono font-medium text-foreground">
                    super_admin
                  </span>{" "}
                  accounts.
                </div>
              ) : (
                <>
                  {inviteActionError ? (
                    <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                      {inviteActionError}
                    </p>
                  ) : null}

                  {invitationsQuery.isError ? (
                    <QueueErrorBanner
                      error={invitationsQuery.error}
                      onRetry={() => void invitationsQuery.refetch()}
                    />
                  ) : null}

                  <div className="overflow-hidden rounded-md border border-border">
                    <Table>
                      <TableHeader className="bg-muted/40">
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="px-3 text-xs">
                            Recipient
                          </TableHead>
                          <TableHead className="px-3 text-xs">Role</TableHead>
                          <TableHead className="px-3 text-xs">Status</TableHead>
                          <TableHead className="px-3 text-xs">
                            Expires
                          </TableHead>
                          <TableHead className="px-3 text-xs">
                            Created
                          </TableHead>
                          <TableHead className="px-3 text-right text-xs">
                            Action
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {invitationsQuery.isLoading ? (
                          Array.from({ length: 4 }).map((_, idx) => (
                            <TableRow key={idx}>
                              <TableCell colSpan={6} className="px-3 py-3">
                                <Skeleton className="h-6 w-full rounded-sm" />
                              </TableCell>
                            </TableRow>
                          ))
                        ) : invitationsList.length === 0 ? (
                          <TableRow>
                            <TableCell
                              colSpan={6}
                              className="px-3 py-10 text-center text-xs text-muted-foreground"
                            >
                              No platform staff invitations sent yet.
                            </TableCell>
                          </TableRow>
                        ) : (
                          invitationsList.map((inv) => {
                            const statusKey = getInvitationStatus(inv);
                            const isPending = statusKey === "pending";
                            return (
                              <TableRow key={inv.id}>
                                <TableCell className="px-3 py-2.5 text-xs">
                                  <p className="font-medium text-foreground">
                                    {inv.email ?? inv.phone ?? "—"}
                                  </p>
                                  <p className="font-mono text-[11px] text-muted-foreground">
                                    Invite #{inv.id}
                                  </p>
                                </TableCell>
                                <TableCell className="px-3 py-2.5">
                                  <Badge
                                    variant={
                                      inv.role_code === "super_admin"
                                        ? "default"
                                        : "info"
                                    }
                                    className="rounded-sm font-mono text-[11px]"
                                  >
                                    {inv.role_code}
                                  </Badge>
                                </TableCell>
                                <TableCell className="px-3 py-2.5">
                                  <StatusBadge
                                    status={statusKey}
                                    label={getInvitationLabel(inv)}
                                  />
                                </TableCell>
                                <TableCell className="px-3 py-2.5 text-xs text-muted-foreground tabular-nums">
                                  {formatDateTime(inv.expires_at)}
                                </TableCell>
                                <TableCell className="px-3 py-2.5 text-xs text-muted-foreground tabular-nums">
                                  {formatShortDate(inv.created_at)}
                                </TableCell>
                                <TableCell className="px-3 py-2.5 text-right">
                                  {isPending ? (
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      disabled={revokeMutation.isPending}
                                      onClick={() =>
                                        void handleRevokeInvitation(inv.id)
                                      }
                                      className="h-7 rounded-md border-destructive/30 px-2.5 text-xs text-destructive"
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
                  </div>
                </>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <InvitePlatformStaffSheet
        open={inviteOpen}
        onOpenChange={setInviteOpen}
      />

      <ManagePlatformStaffSheet
        member={selectedStaff}
        isSelf={
          Boolean(selectedStaff) && currentUser?.id === selectedStaff?.user_id
        }
        actorIsSuperAdmin={actorIsSuperAdmin}
        onClose={() => setSelectedStaffUserId(null)}
      />
    </div>
  );
}

function InvitePlatformStaffSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const createMutation = useCreatePlatformInvitation();

  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [roleCode, setRoleCode] =
    React.useState<PlatformRoleCode>("platform_admin");
  const [expiresInHours, setExpiresInHours] = React.useState("72");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const parsed = createPlatformInvitationSchema.safeParse({
      email,
      phone,
      role_code: roleCode,
      expires_in_hours: expiresInHours,
    });

    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? "Please check the invitation form.",
      );
      return;
    }

    try {
      const created = await createMutation.mutateAsync(parsed.data);
      setSuccessMessage(
        `Invitation #${created.id} sent to ${created.email ?? created.phone} (${created.role_code}).`,
      );
      setEmail("");
      setPhone("");
    } catch (error) {
      setFormError(extractErrorMessage(error, "Could not send invitation."));
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="text-base">Invite Platform Staff</SheetTitle>
          <SheetDescription className="text-xs">
            Send a single-step onboarding invitation to a new platform
            administrator (new accounts only).
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-4 p-4">
          <div className="space-y-1.5">
            <Label htmlFor="invite_email" className="text-xs">
              Email Address
            </Label>
            <Input
              id="invite_email"
              type="email"
              value={email}
              disabled={createMutation.isPending}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ops.admin@platform.com"
              className="h-9 rounded-md text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="invite_phone" className="text-xs">
              Phone Number (optional)
            </Label>
            <Input
              id="invite_phone"
              value={phone}
              disabled={createMutation.isPending}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+8801712345680"
              className="h-9 rounded-md font-mono text-xs"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="invite_role" className="text-xs">
                Role
              </Label>
              <select
                id="invite_role"
                value={roleCode}
                disabled={createMutation.isPending}
                onChange={(e) =>
                  setRoleCode(e.target.value as PlatformRoleCode)
                }
                className={`${QUEUE_SELECT_CLASS} w-full`}
              >
                <option value="platform_admin">platform_admin</option>
                <option value="super_admin">super_admin</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="invite_expiry" className="text-xs">
                Expires In (hours)
              </Label>
              <Input
                id="invite_expiry"
                type="number"
                min={1}
                max={720}
                value={expiresInHours}
                disabled={createMutation.isPending}
                onChange={(e) => setExpiresInHours(e.target.value)}
                className="h-9 rounded-md font-mono text-xs tabular-nums"
              />
            </div>
          </div>

          {formError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {formError}
            </div>
          ) : null}

          {successMessage ? (
            <div className="rounded-md border border-success/30 bg-success/15 px-3 py-2 text-xs text-success">
              {successMessage}
            </div>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="rounded-md text-xs"
            >
              Close
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={createMutation.isPending}
              className="rounded-md text-xs"
            >
              <MailPlus className="size-3.5" />
              {createMutation.isPending ? "Sending..." : "Send Invitation"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function ManagePlatformStaffSheet({
  member,
  isSelf,
  actorIsSuperAdmin,
  onClose,
}: {
  member: PlatformStaffMember | null;
  isSelf: boolean;
  actorIsSuperAdmin: boolean;
  onClose: () => void;
}) {
  return (
    <Sheet open={Boolean(member)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader className="border-b border-border">
          <div className="flex items-center gap-2 pr-6">
            <SheetTitle className="text-base">
              {member?.full_name ?? "Staff Member"}
            </SheetTitle>
            {member ? <StatusBadge status={member.status} /> : null}
          </div>
          <SheetDescription className="text-xs">
            {member
              ? `User #${member.user_id} · ${member.role_name}`
              : "Loading member..."}
          </SheetDescription>
        </SheetHeader>

        {member ? (
          <div className="space-y-5 p-4">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <DetailField label="Email" value={member.email} />
              <DetailField label="Phone" value={member.phone} mono />
              <DetailField label="Role Code" value={member.role_code} mono />
              <DetailField
                label="Updated"
                value={formatDateTime(member.updated_at)}
              />
            </div>

            <Separator />

            <ManagePlatformStaffForm
              key={member.user_id}
              member={member}
              isSelf={isSelf}
              actorIsSuperAdmin={actorIsSuperAdmin}
              onClose={onClose}
            />
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function ManagePlatformStaffForm({
  member,
  isSelf,
  actorIsSuperAdmin,
  onClose,
}: {
  member: PlatformStaffMember;
  isSelf: boolean;
  actorIsSuperAdmin: boolean;
  onClose: () => void;
}) {
  const updateMutation = useUpdatePlatformStaff();
  const removeMutation = useRemovePlatformStaff();

  const [roleCode, setRoleCode] = React.useState<PlatformRoleCode>(
    member.role_code === "super_admin" ? "super_admin" : "platform_admin",
  );
  const [status, setStatus] = React.useState<PlatformStaffStatus>(
    member.status === "inactive" || member.status === "suspended"
      ? member.status
      : "active",
  );
  const [confirmRemove, setConfirmRemove] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );

  const pending = updateMutation.isPending || removeMutation.isPending;

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const parsed = updatePlatformStaffSchema.safeParse({
      role_code: roleCode,
      status,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Invalid input.");
      return;
    }

    try {
      const updated = await updateMutation.mutateAsync({
        userId: member.user_id,
        payload: parsed.data,
      });
      setSuccessMessage(
        `Updated ${updated.full_name} (${updated.role_code} · ${updated.status}).`,
      );
    } catch (error) {
      setFormError(extractErrorMessage(error, "Could not update staff."));
    }
  }

  async function handleRemove() {
    setFormError(null);
    setSuccessMessage(null);
    try {
      await removeMutation.mutateAsync(member.user_id);
      onClose();
    } catch (error) {
      setFormError(
        extractErrorMessage(error, "Could not remove staff member."),
      );
    }
  }

  return (
    <div className="space-y-4">
      {!actorIsSuperAdmin ? (
        <p className="rounded-md border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          Read-only access: only <span className="font-mono">super_admin</span>{" "}
          can update or remove platform staff.
        </p>
      ) : null}

      <form onSubmit={handleSave} className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="staff_role_code" className="text-xs">
            Platform Role
          </Label>
          <select
            id="staff_role_code"
            value={roleCode}
            disabled={!actorIsSuperAdmin || pending || isSelf}
            onChange={(e) => setRoleCode(e.target.value as PlatformRoleCode)}
            className={`${QUEUE_SELECT_CLASS} w-full`}
          >
            <option value="platform_admin">platform_admin</option>
            <option value="super_admin">super_admin</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="staff_status" className="text-xs">
            Membership Status
          </Label>
          <select
            id="staff_status"
            value={status}
            disabled={!actorIsSuperAdmin || pending || isSelf}
            onChange={(e) => setStatus(e.target.value as PlatformStaffStatus)}
            className={`${QUEUE_SELECT_CLASS} w-full`}
          >
            <option value="active">active</option>
            <option value="inactive">inactive</option>
            <option value="suspended">suspended</option>
          </select>
        </div>

        {isSelf && actorIsSuperAdmin ? (
          <p className="text-[11px] text-muted-foreground">
            You cannot modify or remove your own platform staff membership.
          </p>
        ) : null}

        {formError ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {formError}
          </div>
        ) : null}

        {successMessage ? (
          <div className="rounded-md border border-success/30 bg-success/15 px-3 py-2 text-xs text-success">
            {successMessage}
          </div>
        ) : null}

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-md text-xs"
          >
            Close
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={!actorIsSuperAdmin || pending || isSelf}
            className="rounded-md text-xs"
          >
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>

      {actorIsSuperAdmin && !isSelf ? (
        <>
          <Separator />
          {!confirmRemove ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => setConfirmRemove(true)}
              className="w-full justify-start rounded-md border-destructive/30 text-xs text-destructive"
            >
              <Trash2 className="size-3.5" />
              Remove from Platform Staff
            </Button>
          ) : (
            <div className="space-y-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs">
              <p className="text-destructive">
                Remove <span className="font-semibold">{member.full_name}</span>{" "}
                from platform staff and revoke their platform sessions?
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pending}
                  onClick={() => setConfirmRemove(false)}
                  className="h-7 rounded-md text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={pending}
                  onClick={() => void handleRemove()}
                  className="h-7 rounded-md text-xs"
                >
                  {removeMutation.isPending ? "Removing..." : "Confirm Remove"}
                </Button>
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
