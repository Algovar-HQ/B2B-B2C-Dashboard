"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, MailPlus, Pencil, Store, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  Table,
  TableBody,
  TableCell,
  TableEmptyRow,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useCreateSellerInvitationMutation,
  useMySellerQuery,
  useRemoveSellerMemberMutation,
  useRevokeSellerInvitationMutation,
  useSellerInvitationsQuery,
  useSellerMembersQuery,
  useUpdateSellerMemberMutation,
  type SellerInvitationDto,
  type SellerMemberDto,
} from "@/features/sellers/api/sellers.api";
import { createSellerInvitationSchema } from "@/features/sellers/schemas/sellers.schema";

const ROLE_OPTIONS = [
  { value: "seller_manager", label: "Seller Manager" },
  { value: "seller_staff", label: "Seller Staff" },
];

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

function errMsg(err: unknown, fallback: string) {
  return err instanceof Error ? err.message : fallback;
}

export function SellerTeamView() {
  const mySellerQuery = useMySellerQuery();
  const seller = mySellerQuery.data;
  const isOwner = seller?.my_role === "seller_owner";

  const membersQuery = useSellerMembersQuery(seller?.id);
  const invitationsQuery = useSellerInvitationsQuery(seller?.id);
  const createInviteMutation = useCreateSellerInvitationMutation(seller?.id);
  const revokeInviteMutation = useRevokeSellerInvitationMutation(seller?.id);
  const updateMemberMutation = useUpdateSellerMemberMutation(seller?.id);
  const removeMemberMutation = useRemoveSellerMemberMutation(seller?.id);

  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState<"seller_manager" | "seller_staff">(
    "seller_staff",
  );
  const [inviteError, setInviteError] = React.useState<string | null>(null);

  const [editingMember, setEditingMember] = React.useState<SellerMemberDto | null>(null);
  const [editRole, setEditRole] = React.useState<"seller_manager" | "seller_staff">(
    "seller_staff",
  );
  const [editStatus, setEditStatus] = React.useState<"active" | "suspended">("active");
  const [removingMember, setRemovingMember] = React.useState<SellerMemberDto | null>(null);
  const [revokingInvite, setRevokingInvite] = React.useState<SellerInvitationDto | null>(null);

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createSellerInvitationSchema.safeParse({
      email: inviteEmail,
      role_code: inviteRole,
    });
    if (!parsed.success) {
      setInviteError(parsed.error.issues[0]?.message ?? "Invalid invitation details");
      return;
    }
    setInviteError(null);
    try {
      await createInviteMutation.mutateAsync(parsed.data);
      toast.success(`Invitation sent to ${parsed.data.email}.`);
      setInviteOpen(false);
      setInviteEmail("");
      setInviteRole("seller_staff");
    } catch (err) {
      toast.error(errMsg(err, "Failed to send invitation."));
    }
  };

  const openEditMember = (member: SellerMemberDto) => {
    setEditingMember(member);
    setEditRole(
      member.role_code === "seller_manager" ? "seller_manager" : "seller_staff",
    );
    setEditStatus(member.status === "suspended" ? "suspended" : "active");
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    try {
      await updateMemberMutation.mutateAsync({
        memberId: editingMember.id,
        input: { role_code: editRole, status: editStatus },
      });
      toast.success("Team member updated.");
      setEditingMember(null);
    } catch (err) {
      toast.error(errMsg(err, "Failed to update team member."));
    }
  };

  const handleConfirmRemoveMember = async () => {
    if (!removingMember) return;
    try {
      await removeMemberMutation.mutateAsync(removingMember.id);
      toast.success("Team member removed.");
      setRemovingMember(null);
    } catch (err) {
      toast.error(errMsg(err, "Failed to remove team member."));
    }
  };

  const handleConfirmRevokeInvite = async () => {
    if (!revokingInvite) return;
    try {
      await revokeInviteMutation.mutateAsync(revokingInvite.id);
      toast.success("Invitation revoked.");
      setRevokingInvite(null);
    } catch (err) {
      toast.error(errMsg(err, "Failed to revoke invitation."));
    }
  };

  if (mySellerQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading store team...
      </div>
    );
  }

  if (!seller) {
    return (
      <Card className="rounded-md border-border bg-card shadow-none">
        <CardHeader>
          <CardTitle className="text-base">No Seller Store Found</CardTitle>
          <CardDescription className="text-xs">
            Create your seller store first before inviting team members.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="sm" className="rounded-md text-xs">
            <Link href="/seller/onboarding">
              <Store className="mr-1.5 size-3.5" />
              Go to Store Onboarding
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const members = membersQuery.data ?? [];
  const invitations = invitationsQuery.data ?? [];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Team & Invitations"
        description="Manage store team members, role assignments, and onboarding invitations."
        actions={
          isOwner ? (
            <Button
              size="sm"
              className="rounded-md text-xs"
              onClick={() => setInviteOpen(true)}
            >
              <MailPlus className="size-3.5" />
              Invite Member
            </Button>
          ) : null
        }
      />

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardHeader className="border-b border-border px-4 py-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Users className="size-4" />
            Store Team Members
          </CardTitle>
          <CardDescription className="text-xs">
            Active and suspended members belonging to {seller.store_name}.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4">
          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 text-xs">Name</TableHead>
                  <TableHead className="px-3 text-xs">Email</TableHead>
                  <TableHead className="px-3 text-xs">Role</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
            <TableBody>
              {members.length === 0 ? (
                <TableEmptyRow colSpan={5} message="No team members found." />
              ) : (
                members.map((member) => {
                  const isStoreOwner = member.role_code === "seller_owner";
                  return (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium">
                        {member.full_name}
                      </TableCell>
                      <TableCell>{member.email ?? "—"}</TableCell>
                      <TableCell>{member.role_name}</TableCell>
                      <TableCell>
                        <StatusBadge status={member.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        {isOwner && !isStoreOwner ? (
                          <div className="flex justify-end gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label="Edit team member"
                              onClick={() => openEditMember(member)}
                            >
                              <Pencil className="size-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label="Remove team member"
                              onClick={() => setRemovingMember(member)}
                            >
                              <Trash2 className="size-4 text-destructive" />
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-md border-border bg-card py-0 shadow-none">
        <CardHeader className="border-b border-border px-4 py-3">
          <CardTitle className="text-sm font-semibold">Invitations</CardTitle>
          <CardDescription className="text-xs">
            Pending and historical invitations for store managers and staff.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4">
          <div className="overflow-hidden rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-3 text-xs">Email</TableHead>
                  <TableHead className="px-3 text-xs">Role</TableHead>
                  <TableHead className="px-3 text-xs">Status</TableHead>
                  <TableHead className="px-3 text-xs">Expires</TableHead>
                  <TableHead className="px-3 text-right text-xs">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invitations.length === 0 ? (
                  <TableEmptyRow colSpan={5} message="No invitations found." />
                ) : (
                  invitations.map((invite) => (
                    <TableRow key={invite.id}>
                      <TableCell className="font-medium">{invite.email}</TableCell>
                      <TableCell>{invite.role_name}</TableCell>
                      <TableCell>
                        <StatusBadge status={invite.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(invite.expires_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        {isOwner && invite.status === "pending" ? (
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Revoke invitation"
                            onClick={() => setRevokingInvite(invite)}
                          >
                            <Trash2 className="size-4 text-destructive" />
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Sheet open={inviteOpen} onOpenChange={setInviteOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">Invite Team Member</SheetTitle>
            <SheetDescription className="text-xs">
              Send an onboarding invitation to a new store manager or staff member.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSendInvite} className="space-y-4 p-4">
            <div className="space-y-1.5">
              <Label htmlFor="invite_email">Email Address *</Label>
              <Input
                id="invite_email"
                type="email"
                placeholder="staff@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
              {inviteError ? (
                <p className="text-xs text-destructive">{inviteError}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label>Role *</Label>
              <SearchableSelect
                value={inviteRole}
                onValueChange={(v) =>
                  setInviteRole(v as "seller_manager" | "seller_staff")
                }
                options={ROLE_OPTIONS}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setInviteOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={createInviteMutation.isPending}
              >
                Send Invitation
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <Sheet
        open={Boolean(editingMember)}
        onOpenChange={(open) => {
          if (!open) setEditingMember(null);
        }}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="text-base">Edit Team Member</SheetTitle>
            <SheetDescription className="text-xs">
              Update role or access status for {editingMember?.full_name}.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSaveMember} className="space-y-4 p-4">
            <div className="space-y-1.5">
              <Label>Role</Label>
              <SearchableSelect
                value={editRole}
                onValueChange={(v) =>
                  setEditRole(v as "seller_manager" | "seller_staff")
                }
                options={ROLE_OPTIONS}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Status</Label>
              <SearchableSelect
                value={editStatus}
                onValueChange={(v) => setEditStatus(v as "active" | "suspended")}
                options={STATUS_OPTIONS}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-md text-xs"
                onClick={() => setEditingMember(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="rounded-md text-xs"
                loading={updateMemberMutation.isPending}
              >
                Save Changes
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={Boolean(removingMember)}
        onOpenChange={(open) => {
          if (!open) setRemovingMember(null);
        }}
        title="Remove Team Member"
        description={`Remove ${removingMember?.full_name ?? "this member"} from your store? They will immediately lose store access.`}
        confirmLabel="Remove Member"
        loading={removeMemberMutation.isPending}
        onConfirm={handleConfirmRemoveMember}
      />

      <ConfirmDialog
        open={Boolean(revokingInvite)}
        onOpenChange={(open) => {
          if (!open) setRevokingInvite(null);
        }}
        title="Revoke Invitation"
        description={`Revoke the pending invitation for ${revokingInvite?.email ?? "this email"}?`}
        confirmLabel="Revoke"
        loading={revokeInviteMutation.isPending}
        onConfirm={handleConfirmRevokeInvite}
      />
    </div>
  );
}
