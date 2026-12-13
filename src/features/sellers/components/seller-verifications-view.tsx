"use client";

import * as React from "react";
import Link from "next/link";
import {
  FileCheck2,
  Loader2,
  Plus,
  Send,
  Store,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  useDocumentTypesQuery,
  useMySellerQuery,
  useSellerDocumentsQuery,
  useSellerVerificationsQuery,
  useSubmitSellerVerificationMutation,
  useUploadSellerDocumentMutation,
} from "@/features/sellers/api/sellers.api";
import { ApiError } from "@/lib/api/errors";

export function SellerVerificationsView() {
  const mySellerQuery = useMySellerQuery();
  const seller = mySellerQuery.data;

  const verificationsQuery = useSellerVerificationsQuery(seller?.id);
  const documentsQuery = useSellerDocumentsQuery(seller?.id);
  const docTypesQuery = useDocumentTypesQuery("seller");
  const submitVerificationMutation = useSubmitSellerVerificationMutation(seller?.id);
  const uploadDocMutation = useUploadSellerDocumentMutation(seller?.id);

  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [selectedDocType, setSelectedDocType] = React.useState("");
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);

  const documents = React.useMemo(() => {
    const raw = documentsQuery.data;
    if (!raw) return [];
    return Array.isArray(raw) ? raw : raw.items ?? [];
  }, [documentsQuery.data]);

  const docTypeOptions = React.useMemo(
    () =>
      (docTypesQuery.data ?? []).map((dt) => ({
        value: dt.code,
        label: dt.name,
        secondary: dt.is_required ? "Required" : "Optional",
      })),
    [docTypesQuery.data],
  );

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDocType || !selectedFile) {
      toast.error("Select a document type and file.");
      return;
    }
    try {
      await uploadDocMutation.mutateAsync({
        document_type_code: selectedDocType,
        file: selectedFile,
      });
      toast.success("KYC document uploaded.");
      setUploadOpen(false);
      setSelectedDocType("");
      setSelectedFile(null);
    } catch (err) {
      toast.error(err instanceof ApiError || err instanceof Error ? err.message : "Failed to upload document.");
    }
  };

  const handleSubmitVerification = async () => {
    try {
      await submitVerificationMutation.mutateAsync();
      toast.success("Verification snapshot submitted for admin review.");
    } catch (err) {
      toast.error(err instanceof ApiError || err instanceof Error ? err.message : "Failed to submit verification.");
    }
  };

  if (mySellerQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading KYC verifications...
      </div>
    );
  }

  if (!seller) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Seller Store Found</CardTitle>
          <CardDescription>
            Create your seller store first before submitting KYC verifications.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/seller/onboarding">
              <Store className="mr-2 size-4" />
              Go to Store Onboarding
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const canSubmit = seller.verification_status !== "approved";

  return (
    <div className="space-y-6">
      <PageHeader
        title="KYC Verifications"
        description="Upload required business documents and submit your store for platform approval."
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={seller.verification_status} />
            {canSubmit ? (
              <Button
                onClick={handleSubmitVerification}
                disabled={submitVerificationMutation.isPending}
              >
                {submitVerificationMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 size-4" />
                    Submit for Verification
                  </>
                )}
              </Button>
            ) : null}
          </div>
        }
      />

      {seller.verification_status === "rejected" && seller.rejection_reason ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <strong>Previous submission rejected:</strong> {seller.rejection_reason}
        </div>
      ) : null}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileCheck2 className="size-4" />
              Uploaded KYC Documents
            </CardTitle>
            <CardDescription>
              Supporting trade license, tax certificates, owner ID, and bank proof files.
            </CardDescription>
          </div>
          <Button onClick={() => setUploadOpen(true)}>
            <Plus className="mr-2 size-4" />
            Upload Document
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document Type</TableHead>
                <TableHead>Filename</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Uploaded</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.length === 0 ? (
                <TableEmptyRow colSpan={4} message="No KYC documents uploaded yet." />
              ) : (
                documents.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium">
                      {doc.document_type_code}
                    </TableCell>
                    <TableCell>{doc.original_filename}</TableCell>
                    <TableCell>
                      <StatusBadge status={doc.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(doc.created_at).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Verification Submission History</CardTitle>
          <CardDescription>
            Audit trail of verification snapshots reviewed by platform compliance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Reviewed</TableHead>
                <TableHead>Review Note</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(verificationsQuery.data ?? []).length === 0 ? (
                <TableEmptyRow colSpan={5} message="No verification submissions found." />
              ) : (
                (verificationsQuery.data ?? []).map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-xs">#{item.id}</TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell>
                      {new Date(item.submitted_at).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      {item.reviewed_at
                        ? new Date(item.reviewed_at).toLocaleString()
                        : "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.review_note ?? "—"}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload KYC Document</DialogTitle>
            <DialogDescription>
              Attach a PDF, JPEG, PNG, or WebP document for compliance verification.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Document Type *</Label>
              <SearchableSelect
                value={selectedDocType}
                onValueChange={setSelectedDocType}
                options={docTypeOptions}
                placeholder="Select document type"
                searchPlaceholder="Search document types..."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="kyc_file">Document File *</Label>
              <Input
                id="kyc_file"
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setUploadOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={uploadDocMutation.isPending}>
                {uploadDocMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <UploadCloud className="mr-2 size-4" />
                    Upload Document
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
