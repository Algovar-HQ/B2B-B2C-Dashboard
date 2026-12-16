"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Copy,
  FileUp,
  ImagePlus,
  Loader2,
  Plus,
  Sparkles,
  Star,
  Store,
  Lock,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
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
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { useMySellerQuery } from "@/features/sellers/api/sellers.api";
import {
  getProductMediaFullUrl,
  type SellerProductDto,
  type SellerProductMediaDto,
  type SellerProductVariantInput,
  useCreateSellerProductMutation,
  useDeleteSellerProductMediaMutation,
  useProductDocumentsQuery,
  useProductDocumentTypesQuery,
  useReorderSellerProductMediaMutation,
  useSellerProductCatalogOptionsQuery,
  useSellerProductDetailQuery,
  useUpdateSellerProductMediaMutation,
  useUpdateSellerProductMutation,
  useUploadProductDocumentMutation,
  useUploadSellerProductMediaMutation,
} from "@/features/sellers/api/seller-products.api";

interface VariantDraft {
  key: string;
  id?: string;
  name: string;
  barcode: string;
  weight_grams: string;
  is_active: boolean;
  hs_code: string;
  country_of_origin_code: string;
  customs_value: string;
  customs_currency_code: string;
  stagedFile?: File | null;
  stagedPreviewUrl?: string | null;
}

interface StagedGalleryItem {
  key: string;
  file: File;
  previewUrl: string;
}

interface StagedDocItem {
  key: string;
  documentTypeCode: string;
  file: File;
}

function makeKey(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200);
}

function createEmptyVariant(name = "Standard"): VariantDraft {
  return {
    key: makeKey(),
    name,
    barcode: "",
    weight_grams: "",
    is_active: true,
    hs_code: "",
    country_of_origin_code: "",
    customs_value: "",
    customs_currency_code: "",
    stagedFile: null,
    stagedPreviewUrl: null,
  };
}

export function SellerProductEditor({ productId }: { productId?: string }) {
  const isEdit = Boolean(productId);
  const { data: seller, isLoading: sellerLoading } = useMySellerQuery();
  const sellerId = seller?.id;
  const productQuery = useSellerProductDetailQuery(sellerId, productId);

  if (sellerLoading || (isEdit && productQuery.isLoading)) {
    return (
      <div className="flex items-center justify-center py-24 text-muted-foreground">
        <Loader2 className="mr-2 size-5 animate-spin" />
        Loading product workspace...
      </div>
    );
  }

  if (!seller) {
    return (
      <Card className="rounded-md border-border bg-card shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Store className="size-4 text-primary" />
            Store Onboarding Required
          </CardTitle>
          <CardDescription className="text-xs">
            Create your seller store before submitting products.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="sm" className="rounded-md text-xs">
            <Link href="/seller/onboarding">Go to Store Onboarding</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isEdit && !productQuery.data) {
    return (
      <Card className="rounded-md border-border bg-card shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Product Not Found</CardTitle>
          <CardDescription className="text-xs">
            This product submission does not exist or belongs to another store.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-md text-xs"
          >
            <Link href="/seller/products">Back to Products</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <SellerProductEditorForm
      key={productQuery.data?.id ?? "new"}
      sellerId={seller.id}
      existingProduct={productQuery.data}
    />
  );
}

function SellerProductEditorForm({
  sellerId,
  existingProduct,
}: {
  sellerId: string;
  existingProduct?: SellerProductDto;
}) {
  const productId = existingProduct?.id;
  const isEdit = Boolean(existingProduct);
  const router = useRouter();

  const catalogQuery = useSellerProductCatalogOptionsQuery(sellerId);
  const docTypesQuery = useProductDocumentTypesQuery();
  const docsQuery = useProductDocumentsQuery(productId);

  const createMutation = useCreateSellerProductMutation(sellerId);
  const updateMutation = useUpdateSellerProductMutation(sellerId);
  const uploadMediaMutation = useUploadSellerProductMediaMutation(sellerId);
  const updateMediaMutation = useUpdateSellerProductMediaMutation(sellerId);
  const reorderMediaMutation = useReorderSellerProductMediaMutation(sellerId);
  const deleteMediaMutation = useDeleteSellerProductMediaMutation(sellerId);
  const uploadDocMutation = useUploadProductDocumentMutation(sellerId);

  const [name, setName] = React.useState(existingProduct?.name ?? "");
  const [description, setDescription] = React.useState(existingProduct?.description ?? "");
  const [categoryId, setCategoryId] = React.useState(existingProduct?.category_id ?? "");
  const [brandId, setBrandId] = React.useState(existingProduct?.brand_id ?? "");
  const [taxCategoryId, setTaxCategoryId] = React.useState(
    existingProduct?.tax_category_id ?? "",
  );
  const [attrValues, setAttrValues] = React.useState<
    Record<string, { option_id?: string; value_text?: string }>
  >(() => {
    const nextAttrs: Record<string, { option_id?: string; value_text?: string }> = {};
    for (const av of existingProduct?.attribute_values ?? []) {
      nextAttrs[av.attribute_id] = {
        option_id: av.option_id ?? undefined,
        value_text: av.value_text ?? undefined,
      };
    }
    return nextAttrs;
  });
  const [variants, setVariants] = React.useState<VariantDraft[]>(() =>
    existingProduct && existingProduct.variants.length > 0
      ? existingProduct.variants.map((v) => ({
          key: `existing-${v.id}`,
          id: v.id,
          name: v.name,
          barcode: v.barcode ?? "",
          weight_grams: v.weight_grams !== null ? String(v.weight_grams) : "",
          is_active: v.is_active,
          hs_code: v.hs_code ?? "",
          country_of_origin_code: v.country_of_origin_code ?? "",
          customs_value: v.customs_value ?? "",
          customs_currency_code: v.customs_currency_code ?? "",
        }))
      : [createEmptyVariant()],
  );

  // Staged media/docs for Create mode
  const [stagedThumbnail, setStagedThumbnail] = React.useState<{
    file: File;
    previewUrl: string;
  } | null>(null);
  const [stagedGallery, setStagedGallery] = React.useState<StagedGalleryItem[]>([]);
  const [stagedDocs, setStagedDocs] = React.useState<StagedDocItem[]>([]);
  const [selectedDocType, setSelectedDocType] = React.useState("");

  // Variant matrix generator selections
  const [matrixSelections, setMatrixSelections] = React.useState<Record<string, string[]>>({});
  const [savingLabel, setSavingLabel] = React.useState<string | null>(null);

  const isReadOnly = Boolean(isEdit && existingProduct?.status === "approved");

  const selectedCategory = React.useMemo(
    () => catalogQuery.data?.categories.find((c) => c.id === categoryId),
    [catalogQuery.data, categoryId],
  );

  const variantAxisAttributes = React.useMemo(
    () =>
      (selectedCategory?.attributes ?? []).filter(
        (a) => a.is_variant_axis && a.options.length > 0,
      ),
    [selectedCategory],
  );

  const productLevelMedia = React.useMemo<SellerProductMediaDto[]>(
    () =>
      (existingProduct?.media ?? [])
        .filter((m) => m.variant_id === null)
        .sort((a, b) => a.sort_order - b.sort_order || Number(a.id) - Number(b.id)),
    [existingProduct],
  );

  const existingThumbnail = productLevelMedia[0] ?? null;

  const variantMediaMap = React.useMemo(() => {
    const map = new Map<string, SellerProductMediaDto>();
    for (const m of existingProduct?.media ?? []) {
      if (m.variant_id && !map.has(m.variant_id)) {
        map.set(m.variant_id, m);
      }
    }
    return map;
  }, [existingProduct]);

  const derivedSlug = isEdit
    ? (existingProduct?.slug ?? "")
    : slugify(name);

  function handleNameChange(value: string) {
    setName(value);
  }

  function handlePickThumbnail(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be 2 MB or smaller.");
      return;
    }

    if (isEdit && productId && sellerId) {
      void uploadMediaMutation
        .mutateAsync({ productId, file, isThumbnail: true, altText: `${name || "Product"} thumbnail` })
        .then(() => toast.success("Thumbnail updated."))
        .catch((err) =>
          toast.error(err instanceof Error ? err.message : "Failed to upload thumbnail."),
        );
      return;
    }

    if (stagedThumbnail?.previewUrl) {
      URL.revokeObjectURL(stagedThumbnail.previewUrl);
    }
    setStagedThumbnail({ file, previewUrl: URL.createObjectURL(file) });
  }

  function handlePickGalleryFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const validFiles = Array.from(files).filter((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error(`Skipped "${file.name}" (not an image).`);
        return false;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast.error(`Skipped "${file.name}" (exceeds 2 MB).`);
        return false;
      }
      return true;
    });
    if (validFiles.length === 0) return;

    if (isEdit && productId && sellerId) {
      void (async () => {
        try {
          for (const file of validFiles) {
            await uploadMediaMutation.mutateAsync({
              productId,
              file,
              altText: name || file.name,
            });
          }
          toast.success(`Uploaded ${validFiles.length} image(s).`);
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Gallery upload failed.");
        }
      })();
      return;
    }

    const nextItems: StagedGalleryItem[] = validFiles.map((file) => ({
      key: makeKey(),
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setStagedGallery((prev) => [...prev, ...nextItems]);
  }

  function handlePickVariantImage(variantIdx: number, file: File | undefined) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Variant image must be 2 MB or smaller.");
      return;
    }

    const target = variants[variantIdx];
    if (isEdit && productId && target?.id) {
      void uploadMediaMutation
        .mutateAsync({
          productId,
          file,
          variantId: target.id,
          altText: `${name || "Product"} - ${target.name}`,
        })
        .then(() => toast.success(`Image uploaded for "${target.name}".`))
        .catch((err) =>
          toast.error(err instanceof Error ? err.message : "Failed to upload variant image."),
        );
      return;
    }

    setVariants((prev) =>
      prev.map((v, i) => {
        if (i !== variantIdx) return v;
        if (v.stagedPreviewUrl) URL.revokeObjectURL(v.stagedPreviewUrl);
        return {
          ...v,
          stagedFile: file,
          stagedPreviewUrl: URL.createObjectURL(file),
        };
      }),
    );
  }

  async function handleSetAsThumbnail(mediaId: string) {
    if (!productId) return;
    try {
      await updateMediaMutation.mutateAsync({
        productId,
        mediaId,
        input: { is_thumbnail: true },
      });
      toast.success("Thumbnail updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to set thumbnail.");
    }
  }

  async function handleMoveGalleryMedia(index: number, direction: -1 | 1) {
    if (!productId) return;
    const swapIndex = index + direction;
    if (swapIndex < 0 || swapIndex >= productLevelMedia.length) return;
    const nextOrder = [...productLevelMedia];
    const [item] = nextOrder.splice(index, 1);
    nextOrder.splice(swapIndex, 0, item);
    try {
      await reorderMediaMutation.mutateAsync({
        productId,
        mediaIds: nextOrder.map((m) => m.id),
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reorder images.");
    }
  }

  async function handleDeleteExistingMedia(mediaId: string) {
    if (!productId) return;
    try {
      await deleteMediaMutation.mutateAsync({ productId, mediaId });
      toast.success("Image deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete image.");
    }
  }

  function handleGenerateVariantMatrix() {
    const activeAxes = variantAxisAttributes
      .map((attr) => {
        const pickedIds = matrixSelections[attr.attribute_id] ?? [];
        const pickedOptions = attr.options.filter((o) => pickedIds.includes(o.id));
        return pickedOptions.map((o) => o.label);
      })
      .filter((arr) => arr.length > 0);

    if (activeAxes.length === 0) {
      toast.error("Select at least one option from a variant axis above.");
      return;
    }

    const combinations = activeAxes.reduce<string[][]>(
      (acc, axis) => acc.flatMap((prefix) => axis.map((val) => [...prefix, val])),
      [[]],
    );

    const existingNames = new Set(variants.map((v) => v.name.trim().toLowerCase()));
    const newVariants: VariantDraft[] = [];
    for (const combo of combinations) {
      const label = combo.join(" / ");
      if (!existingNames.has(label.toLowerCase())) {
        newVariants.push(createEmptyVariant(label));
      }
    }

    if (newVariants.length === 0) {
      toast.info("All selected variant combinations already exist.");
      return;
    }

    setVariants((prev) =>
      prev.length === 1 && prev[0].name === "Standard" && !prev[0].id && !prev[0].barcode
        ? newVariants
        : [...prev, ...newVariants],
    );
    toast.success(`Generated ${newVariants.length} variant(s).`);
  }

  function handlePickDoc(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!selectedDocType) {
      toast.error("Select a document type first.");
      return;
    }

    if (isEdit && productId) {
      void uploadDocMutation
        .mutateAsync({ productId, documentTypeCode: selectedDocType, file })
        .then(() => toast.success("Compliance document uploaded."))
        .catch((err) =>
          toast.error(err instanceof Error ? err.message : "Failed to upload document."),
        );
      return;
    }

    setStagedDocs((prev) => [
      ...prev,
      { key: makeKey(), documentTypeCode: selectedDocType, file },
    ]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isReadOnly) return;

    if (!name.trim()) {
      toast.error("Product name is required.");
      return;
    }
    if (!categoryId) {
      toast.error("Please select a category.");
      return;
    }
    if (!taxCategoryId) {
      toast.error("Please select a tax category.");
      return;
    }

    const mappedVariants: SellerProductVariantInput[] = variants
      .filter((v) => v.name.trim())
      .map((v, idx) => ({
        ...(v.id ? { id: v.id } : {}),
        name: v.name.trim(),
        barcode: v.barcode.trim() || null,
        weight_grams: v.weight_grams.trim() ? Number(v.weight_grams) : null,
        sort_order: idx,
        is_active: v.is_active,
        hs_code: v.hs_code.trim() || null,
        country_of_origin_code: v.country_of_origin_code.trim() || null,
        customs_value: v.customs_value.trim() || null,
        customs_currency_code: v.customs_currency_code.trim() || null,
      }));

    if (mappedVariants.length === 0) {
      toast.error("At least one variant is required.");
      return;
    }

    const attributeValues = Object.entries(attrValues)
      .filter(([, val]) => Boolean(val.option_id || val.value_text?.trim()))
      .map(([attribute_id, val]) => ({
        attribute_id,
        option_id: val.option_id || null,
        value_text: val.value_text?.trim() || null,
      }));

    try {
      setSavingLabel("Saving product details...");

      if (isEdit && productId) {
        const updated = await updateMutation.mutateAsync({
          productId,
          input: {
            name: name.trim(),
            description: description.trim() || null,
            category_id: categoryId,
            brand_id: brandId || null,
            tax_category_id: taxCategoryId,
            variants: mappedVariants,
            attribute_values: attributeValues,
          },
        });

        // Upload any newly staged variant images for new variants created during this edit
        const variantIdByName = new Map(
          updated.variants.map((v) => [v.name.toLowerCase(), v.id]),
        );
        for (const v of variants) {
          if (!v.stagedFile) continue;
          const matchedId = v.id ?? variantIdByName.get(v.name.trim().toLowerCase());
          if (matchedId) {
            setSavingLabel(`Uploading image for ${v.name}...`);
            await uploadMediaMutation.mutateAsync({
              productId,
              file: v.stagedFile,
              variantId: matchedId,
              altText: `${name} - ${v.name}`,
            });
          }
        }

        toast.success(
          existingProduct?.status === "rejected"
            ? "Product updated and resubmitted for review."
            : "Product changes saved.",
        );
        setSavingLabel(null);
        router.push("/seller/products");
        return;
      }

      // Create mode: create product first, then upload staged thumbnail, gallery, variant images, and docs
      const created = await createMutation.mutateAsync({
        name: name.trim(),
        description: description.trim() || null,
        category_id: categoryId,
        brand_id: brandId || null,
        tax_category_id: taxCategoryId,
        variants: mappedVariants,
        attribute_values: attributeValues,
        media: [],
      });

      const createdVariantIdByName = new Map(
        created.variants.map((v) => [v.name.toLowerCase(), v.id]),
      );

      if (stagedThumbnail) {
        setSavingLabel("Uploading thumbnail...");
        await uploadMediaMutation.mutateAsync({
          productId: created.id,
          file: stagedThumbnail.file,
          isThumbnail: true,
          altText: `${created.name} thumbnail`,
        });
      }

      for (let i = 0; i < stagedGallery.length; i++) {
        setSavingLabel(`Uploading gallery (${i + 1}/${stagedGallery.length})...`);
        await uploadMediaMutation.mutateAsync({
          productId: created.id,
          file: stagedGallery[i].file,
          altText: created.name,
        });
      }

      const variantUploads = variants.filter((v) => v.stagedFile);
      for (let i = 0; i < variantUploads.length; i++) {
        const v = variantUploads[i];
        const matchedId = createdVariantIdByName.get(v.name.trim().toLowerCase());
        if (matchedId && v.stagedFile) {
          setSavingLabel(`Uploading variant image (${i + 1}/${variantUploads.length})...`);
          await uploadMediaMutation.mutateAsync({
            productId: created.id,
            file: v.stagedFile,
            variantId: matchedId,
            altText: `${created.name} - ${v.name}`,
          });
        }
      }

      for (let i = 0; i < stagedDocs.length; i++) {
        setSavingLabel(`Uploading document (${i + 1}/${stagedDocs.length})...`);
        await uploadDocMutation.mutateAsync({
          productId: created.id,
          documentTypeCode: stagedDocs[i].documentTypeCode,
          file: stagedDocs[i].file,
        });
      }

      toast.success("Product submitted successfully for review.");
      router.push(`/seller/products/${created.id}/edit`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save product.",
      );
    } finally {
      setSavingLabel(null);
    }
  }

  const requiredAttrs = (selectedCategory?.attributes ?? []).filter((a) => a.is_required);
  const allRequiredAttrsFilled = requiredAttrs.every((a) =>
    Boolean(attrValues[a.attribute_id]?.option_id || attrValues[a.attribute_id]?.value_text?.trim()),
  );
  const hasThumbnail = Boolean(stagedThumbnail || existingThumbnail);
  const isBusy = Boolean(savingLabel) || createMutation.isPending || updateMutation.isPending;

  const checklist = [
    { label: "Product name", done: name.trim().length >= 2 },
    { label: "Category & tax class", done: Boolean(categoryId && taxCategoryId) },
    { label: "Primary thumbnail", done: hasThumbnail },
    { label: "At least one variant", done: variants.some((v) => v.name.trim()) },
    { label: "Required attributes", done: requiredAttrs.length === 0 || allRequiredAttrsFilled },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pb-16">
      {/* Sticky Top Action Bar */}
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-3">
          <Button type="button" variant="ghost" size="sm" asChild>
            <Link href="/seller/products">
              <ArrowLeft className="mr-1.5 size-4" />
              Products
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight">
                {isEdit
                  ? isReadOnly
                    ? "View Product"
                    : "Edit Product"
                  : "Create New Product"}
              </h1>
              {existingProduct ? <StatusBadge status={existingProduct.status} /> : null}
            </div>
            <p className="text-xs text-muted-foreground">
              {isEdit
                ? "Manage product media, variants, customs data, and compliance documents."
                : "Complete all sections below to submit a new master product for approval."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" asChild>
            <Link href="/seller/products">Cancel</Link>
          </Button>
          {!isReadOnly ? (
            <Button type="submit" disabled={isBusy}>
              {isBusy ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
              {savingLabel
                ? savingLabel
                : isEdit
                  ? existingProduct?.status === "rejected"
                    ? "Save & Resubmit"
                    : "Save Changes"
                  : "Create & Submit Product"}
            </Button>
          ) : null}
        </div>
      </div>

      {isReadOnly ? (
        <div className="flex items-center gap-2 rounded-md border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
          <CheckCircle2 className="size-4 shrink-0" />
          This product is approved and locked from direct editing so storefront listings stay consistent.
        </div>
      ) : null}

      {existingProduct?.status === "rejected" && existingProduct.review_note ? (
        <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">Changes requested by reviewer</p>
            <p className="text-xs opacity-90">{existingProduct.review_note}</p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
        {/* MAIN COLUMN */}
        <div className="space-y-4 lg:col-span-8">
          {/* 1. Basic Information */}
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm font-semibold">
                Basic Information
              </CardTitle>
              <CardDescription className="text-xs">
                Clear product title, URL slug, and detailed technical description.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="prod-name">Product Name *</Label>
                  <Input
                    id="prod-name"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Industrial Servo Motor 2kW 220V"
                    disabled={isReadOnly}
                    required
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="prod-slug" className="flex items-center gap-1.5">
                    URL Slug
                    <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground">
                      <Lock className="size-2.5" />
                      {isEdit ? "Locked" : "Auto-generated"}
                    </span>
                  </Label>
                  <Input
                    id="prod-slug"
                    value={derivedSlug}
                    readOnly
                    disabled
                    placeholder="generated-automatically-from-product-name"
                    className="bg-muted/40 font-mono text-xs"
                  />
                  <p className="text-xs text-muted-foreground">
                    {isEdit
                      ? "Automatically generated at creation and locked to preserve permanent URLs."
                      : "Generated automatically by the system when you create this product. It cannot be edited after creation."}
                  </p>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <RichTextEditor
                  value={description}
                  onChange={setDescription}
                  disabled={isReadOnly}
                  placeholder="Describe specifications, features, materials, certifications, operating conditions, and included accessories..."
                />
              </div>
            </CardContent>
          </Card>

          {/* 2. Product Gallery (Multiple Images) */}
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm font-semibold">
                Product Gallery
              </CardTitle>
              <CardDescription className="text-xs">
                Upload multiple high-resolution images (PNG, JPG, WebP, max 2 MB each). The first image acts as the primary thumbnail.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
              {!isReadOnly ? (
                <label
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handlePickGalleryFiles(e.dataTransfer.files);
                  }}
                  className="flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-muted-foreground/25 bg-muted/20 px-6 py-8 text-center transition-colors hover:border-primary/50 hover:bg-muted/40"
                >
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      handlePickGalleryFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  <UploadCloud className="mb-2 size-8 text-muted-foreground" />
                  <p className="text-sm font-medium">
                    Drag & drop images here, or click to browse
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Multiple images supported • Auto-compressed to WebP
                  </p>
                </label>
              ) : null}

              {/* Existing Gallery (Edit mode) */}
              {isEdit ? (
                productLevelMedia.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No gallery images uploaded yet.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {productLevelMedia.map((media, idx) => (
                      <div
                        key={media.id}
                        className="group relative overflow-hidden rounded-md border bg-muted/20"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getProductMediaFullUrl(media.url)}
                          alt={media.alt_text ?? "Product image"}
                          className="aspect-square w-full object-cover"
                        />
                        {idx === 0 ? (
                          <Badge className="absolute left-2 top-2 gap-1 text-[10px]">
                            <Star className="size-3 fill-current" />
                            Cover
                          </Badge>
                        ) : null}
                        {!isReadOnly ? (
                          <div className="flex items-center justify-between gap-1 border-t bg-background p-1.5">
                            <div className="flex items-center gap-0.5">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-6"
                                disabled={idx === 0 || reorderMediaMutation.isPending}
                                onClick={() => handleMoveGalleryMedia(idx, -1)}
                                title="Move left"
                              >
                                <ArrowLeft className="size-3" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-6"
                                disabled={
                                  idx === productLevelMedia.length - 1 ||
                                  reorderMediaMutation.isPending
                                }
                                onClick={() => handleMoveGalleryMedia(idx, 1)}
                                title="Move right"
                              >
                                <ArrowRight className="size-3" />
                              </Button>
                            </div>
                            <div className="flex items-center gap-0.5">
                              {idx > 0 ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="size-6"
                                  onClick={() => handleSetAsThumbnail(media.id)}
                                  title="Set as thumbnail"
                                >
                                  <Star className="size-3" />
                                </Button>
                              ) : null}
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-6 text-destructive"
                                onClick={() => handleDeleteExistingMedia(media.id)}
                                title="Delete image"
                              >
                                <Trash2 className="size-3" />
                              </Button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )
              ) : stagedGallery.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {stagedGallery.map((item, idx) => (
                    <div
                      key={item.key}
                      className="relative overflow-hidden rounded-md border bg-muted/20"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.previewUrl}
                        alt={item.file.name}
                        className="aspect-square w-full object-cover"
                      />
                      <div className="flex items-center justify-between border-t bg-background p-1.5">
                        <span className="truncate text-[10px] text-muted-foreground">
                          #{idx + 1}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-6 text-destructive"
                          onClick={() => {
                            URL.revokeObjectURL(item.previewUrl);
                            setStagedGallery((prev) =>
                              prev.filter((g) => g.key !== item.key),
                            );
                          }}
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* 3. Category Attributes */}
          {selectedCategory && selectedCategory.attributes.length > 0 ? (
            <Card className="rounded-md border-border bg-card py-0 shadow-none">
              <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="text-sm font-semibold">
                  Category Attributes ({selectedCategory.name})
                </CardTitle>
                <CardDescription className="text-xs">
                  Required specifications must be completed before submission.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
                {selectedCategory.attributes.map((attr) => {
                  const current = attrValues[attr.attribute_id] ?? {};
                  return (
                    <div key={attr.attribute_id} className="space-y-1.5">
                      <Label>
                        {attr.name}{" "}
                        {attr.is_required ? (
                          <span className="text-destructive">*</span>
                        ) : null}
                      </Label>
                      {attr.options.length > 0 ? (
                        <SearchableSelect
                          value={current.option_id ?? ""}
                          onValueChange={(v) =>
                            setAttrValues((prev) => ({
                              ...prev,
                              [attr.attribute_id]: { option_id: v || undefined },
                            }))
                          }
                          options={attr.options.map((o) => ({
                            value: o.id,
                            label: o.label,
                          }))}
                          placeholder={`Select ${attr.name}...`}
                          disabled={isReadOnly}
                        />
                      ) : (
                        <Input
                          value={current.value_text ?? ""}
                          onChange={(e) =>
                            setAttrValues((prev) => ({
                              ...prev,
                              [attr.attribute_id]: { value_text: e.target.value },
                            }))
                          }
                          placeholder={`Enter ${attr.name}`}
                          disabled={isReadOnly}
                        />
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ) : null}

          {/* 4. Variants, Variant Images & Customs Matrix */}
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">
                  Variants & Customs Metadata
                </CardTitle>
                <CardDescription className="text-xs">
                  Configure SKU options, dedicated variant images, barcodes, weight, and international customs declarations.
                </CardDescription>
              </div>
              {!isReadOnly ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-md text-xs"
                  onClick={() =>
                    setVariants((prev) => [
                      ...prev,
                      createEmptyVariant(`Variant ${prev.length + 1}`),
                    ])
                  }
                >
                  <Plus className="size-3.5" />
                  Add Variant
                </Button>
              ) : null}
            </CardHeader>
            <CardContent className="space-y-4 p-4">
              {/* Optional Variant Matrix Generator */}
              {!isReadOnly && variantAxisAttributes.length > 0 ? (
                <div className="space-y-3 rounded-md border bg-muted/20 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Sparkles className="size-4 text-primary" />
                      Quick Variant Generator
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={handleGenerateVariantMatrix}
                    >
                      Generate Combinations
                    </Button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {variantAxisAttributes.map((axis) => {
                      const selected = matrixSelections[axis.attribute_id] ?? [];
                      return (
                        <div key={axis.attribute_id} className="space-y-1.5">
                          <span className="text-xs font-medium text-muted-foreground">
                            {axis.name}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {axis.options.map((opt) => {
                              const active = selected.includes(opt.id);
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() =>
                                    setMatrixSelections((prev) => {
                                      const list = prev[axis.attribute_id] ?? [];
                                      return {
                                        ...prev,
                                        [axis.attribute_id]: active
                                          ? list.filter((id) => id !== opt.id)
                                          : [...list, opt.id],
                                      };
                                    })
                                  }
                                  className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                                    active
                                      ? "border-primary bg-primary text-primary-foreground"
                                      : "bg-background hover:bg-muted"
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Variant List */}
              <div className="space-y-4">
                {variants.map((variant, idx) => {
                  const existingVarMedia = variant.id
                    ? variantMediaMap.get(variant.id)
                    : undefined;
                  const varPreview =
                    variant.stagedPreviewUrl ??
                    (existingVarMedia
                      ? getProductMediaFullUrl(existingVarMedia.url)
                      : null);

                  return (
                    <div
                      key={variant.key}
                      className="rounded-md border bg-card p-4 shadow-none"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            #{idx + 1}
                          </Badge>
                          <span className="text-sm font-medium">
                            {variant.name || "Untitled Variant"}
                          </span>
                        </div>
                        {!isReadOnly ? (
                          <div className="flex items-center gap-2">
                            <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Checkbox
                                checked={variant.is_active}
                                onCheckedChange={(checked) =>
                                  setVariants((prev) =>
                                    prev.map((v, i) =>
                                      i === idx
                                        ? { ...v, is_active: checked === true }
                                        : v,
                                    ),
                                  )
                                }
                              />
                              Active
                            </label>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-7"
                              title="Duplicate variant"
                              onClick={() =>
                                setVariants((prev) => [
                                  ...prev,
                                  {
                                    ...variant,
                                    key: makeKey(),
                                    id: undefined,
                                    name: `${variant.name} Copy`,
                                    barcode: "",
                                    stagedFile: null,
                                    stagedPreviewUrl: null,
                                  },
                                ])
                              }
                            >
                              <Copy className="size-3.5" />
                            </Button>
                            {variants.length > 1 ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-7 text-destructive"
                                title="Remove variant"
                                onClick={() =>
                                  setVariants((prev) =>
                                    prev.filter((_, i) => i !== idx),
                                  )
                                }
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            ) : null}
                          </div>
                        ) : null}
                      </div>

                      <div className="grid gap-4 md:grid-cols-12">
                        {/* Variant Image Slot */}
                        <div className="md:col-span-2">
                          <Label className="mb-1.5 block text-xs">Variant Image</Label>
                          <div className="relative aspect-square w-full max-w-[110px] overflow-hidden rounded-md border bg-muted/20">
                            {varPreview ? (
                              <>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={varPreview}
                                  alt={variant.name}
                                  className="size-full object-cover"
                                />
                                {!isReadOnly ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (variant.stagedPreviewUrl) {
                                        URL.revokeObjectURL(variant.stagedPreviewUrl);
                                        setVariants((prev) =>
                                          prev.map((v, i) =>
                                            i === idx
                                              ? {
                                                  ...v,
                                                  stagedFile: null,
                                                  stagedPreviewUrl: null,
                                                }
                                              : v,
                                          ),
                                        );
                                      } else if (existingVarMedia) {
                                        void handleDeleteExistingMedia(existingVarMedia.id);
                                      }
                                    }}
                                    className="absolute right-1 top-1 rounded-sm bg-background/90 p-0.5 shadow"
                                    title="Remove variant image"
                                  >
                                    <X className="size-3" />
                                  </button>
                                ) : null}
                              </>
                            ) : !isReadOnly ? (
                              <label className="flex size-full cursor-pointer flex-col items-center justify-center gap-1 text-center text-[10px] text-muted-foreground hover:bg-muted/40">
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    handlePickVariantImage(idx, e.target.files?.[0]);
                                    e.target.value = "";
                                  }}
                                />
                                <ImagePlus className="size-5" />
                                Upload
                              </label>
                            ) : (
                              <div className="flex size-full items-center justify-center text-[10px] text-muted-foreground">
                                No image
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Variant Fields */}
                        <div className="grid gap-3 sm:grid-cols-3 md:col-span-10">
                          <div className="space-y-1">
                            <Label className="text-xs">Variant Name *</Label>
                            <Input
                              value={variant.name}
                              onChange={(e) =>
                                setVariants((prev) =>
                                  prev.map((v, i) =>
                                    i === idx ? { ...v, name: e.target.value } : v,
                                  ),
                                )
                              }
                              placeholder="e.g. Black / 256GB"
                              disabled={isReadOnly}
                              required
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Barcode (EAN / UPC)</Label>
                            <Input
                              value={variant.barcode}
                              onChange={(e) =>
                                setVariants((prev) =>
                                  prev.map((v, i) =>
                                    i === idx ? { ...v, barcode: e.target.value } : v,
                                  ),
                                )
                              }
                              placeholder="8801234567890"
                              disabled={isReadOnly}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Weight (grams)</Label>
                            <Input
                              type="number"
                              min={0}
                              value={variant.weight_grams}
                              onChange={(e) =>
                                setVariants((prev) =>
                                  prev.map((v, i) =>
                                    i === idx ? { ...v, weight_grams: e.target.value } : v,
                                  ),
                                )
                              }
                              placeholder="450"
                              disabled={isReadOnly}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">HS Code</Label>
                            <Input
                              value={variant.hs_code}
                              onChange={(e) =>
                                setVariants((prev) =>
                                  prev.map((v, i) =>
                                    i === idx ? { ...v, hs_code: e.target.value } : v,
                                  ),
                                )
                              }
                              placeholder="8537.10.00"
                              disabled={isReadOnly}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Country of Origin</Label>
                            <SearchableSelect
                              value={variant.country_of_origin_code}
                              onValueChange={(val) =>
                                setVariants((prev) =>
                                  prev.map((v, i) =>
                                    i === idx
                                      ? { ...v, country_of_origin_code: val }
                                      : v,
                                  ),
                                )
                              }
                              options={(catalogQuery.data?.countries ?? []).map((c) => ({
                                value: c.code,
                                label: `${c.code} — ${c.name}`,
                              }))}
                              placeholder="Select origin..."
                              disabled={isReadOnly}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <Label className="text-xs">Customs Value</Label>
                              <Input
                                value={variant.customs_value}
                                onChange={(e) =>
                                  setVariants((prev) =>
                                    prev.map((v, i) =>
                                      i === idx
                                        ? { ...v, customs_value: e.target.value }
                                        : v,
                                    ),
                                  )
                                }
                                placeholder="125.00"
                                disabled={isReadOnly}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Currency</Label>
                              <SearchableSelect
                                value={variant.customs_currency_code}
                                onValueChange={(val) =>
                                  setVariants((prev) =>
                                    prev.map((v, i) =>
                                      i === idx
                                        ? { ...v, customs_currency_code: val }
                                        : v,
                                    ),
                                  )
                                }
                                options={(catalogQuery.data?.currencies ?? []).map((c) => ({
                                  value: c.code,
                                  label: c.code,
                                }))}
                                placeholder="USD"
                                disabled={isReadOnly}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* 5. Compliance Documents */}
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm font-semibold">
                Compliance & Certificates
              </CardTitle>
              <CardDescription className="text-xs">
                Attach safety certificates, CE/UL/ISO declarations, or MSDS files (PDF or images).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
              {!isReadOnly ? (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="w-64">
                    <SearchableSelect
                      value={selectedDocType}
                      onValueChange={setSelectedDocType}
                      options={(docTypesQuery.data ?? []).map((dt) => ({
                        value: dt.code,
                        label: dt.name,
                      }))}
                      placeholder="Select document type..."
                    />
                  </div>
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept="application/pdf,image/*"
                      className="hidden"
                      onChange={handlePickDoc}
                    />
                    <Button type="button" variant="outline" size="sm" asChild>
                      <span>
                        {uploadDocMutation.isPending ? (
                          <Loader2 className="mr-1.5 size-4 animate-spin" />
                        ) : (
                          <FileUp className="mr-1.5 size-4" />
                        )}
                        Upload Document
                      </span>
                    </Button>
                  </label>
                </div>
              ) : null}

              {isEdit ? (
                (docsQuery.data?.items ?? []).length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No compliance documents attached yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {(docsQuery.data?.items ?? []).map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between rounded-md border px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-medium">{doc.file_name}</span>
                          <span className="ml-2 text-muted-foreground">
                            ({doc.document_type_code})
                          </span>
                        </div>
                        <StatusBadge status={doc.status} />
                      </div>
                    ))}
                  </div>
                )
              ) : stagedDocs.length > 0 ? (
                <div className="space-y-2">
                  {stagedDocs.map((doc) => (
                    <div
                      key={doc.key}
                      className="flex items-center justify-between rounded-md border px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-medium">{doc.file.name}</span>
                        <span className="ml-2 text-muted-foreground">
                          ({doc.documentTypeCode})
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-6 text-destructive"
                        onClick={() =>
                          setStagedDocs((prev) => prev.filter((d) => d.key !== doc.key))
                        }
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>

        {/* STICKY SIDEBAR COLUMN */}
        <div className="space-y-4 lg:sticky lg:top-20 lg:col-span-4">
          {/* Primary Thumbnail Card */}
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm font-semibold">
                Product Thumbnail
              </CardTitle>
              <CardDescription className="text-xs">
                Primary cover image shown across search & catalog tables.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 p-4">
              <div className="relative aspect-square w-full overflow-hidden rounded-md border bg-muted/20">
                {stagedThumbnail?.previewUrl || existingThumbnail ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        stagedThumbnail?.previewUrl ??
                        getProductMediaFullUrl(existingThumbnail!.url)
                      }
                      alt="Product thumbnail"
                      className="size-full object-cover"
                    />
                    {!isReadOnly && stagedThumbnail ? (
                      <button
                        type="button"
                        onClick={() => {
                          URL.revokeObjectURL(stagedThumbnail.previewUrl);
                          setStagedThumbnail(null);
                        }}
                        className="absolute right-2 top-2 rounded-sm bg-background/90 p-1 shadow"
                      >
                        <X className="size-4" />
                      </button>
                    ) : null}
                  </>
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
                    <ImagePlus className="size-10 opacity-50" />
                    <span className="text-xs">No thumbnail selected</span>
                  </div>
                )}
              </div>
              {!isReadOnly ? (
                <label className="block cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePickThumbnail}
                  />
                  <Button type="button" variant="outline" className="w-full" asChild>
                    <span>
                      {uploadMediaMutation.isPending ? (
                        <Loader2 className="mr-2 size-4 animate-spin" />
                      ) : (
                        <ImagePlus className="mr-2 size-4" />
                      )}
                      {hasThumbnail ? "Replace Thumbnail" : "Upload Thumbnail"}
                    </span>
                  </Button>
                </label>
              ) : null}
            </CardContent>
          </Card>

          {/* Organization & Tax Card */}
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm font-semibold">
                Organization & Tax
              </CardTitle>
              <CardDescription className="text-xs">
                Assign master taxonomy and tax classification.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
              <div className="space-y-1.5">
                <Label>Category *</Label>
                <SearchableSelect
                  value={categoryId}
                  onValueChange={(v) => {
                    setCategoryId(v);
                    setAttrValues({});
                    setMatrixSelections({});
                  }}
                  options={(catalogQuery.data?.categories ?? []).map((c) => ({
                    value: c.id,
                    label: c.name,
                  }))}
                  placeholder="Select category..."
                  disabled={isReadOnly}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Brand (optional)</Label>
                <SearchableSelect
                  value={brandId}
                  onValueChange={setBrandId}
                  options={[
                    { value: "", label: "No brand" },
                    ...(catalogQuery.data?.brands ?? []).map((b) => ({
                      value: b.id,
                      label: b.name,
                    })),
                  ]}
                  placeholder="Select brand..."
                  disabled={isReadOnly}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Tax Category *</Label>
                <SearchableSelect
                  value={taxCategoryId}
                  onValueChange={setTaxCategoryId}
                  options={(catalogQuery.data?.tax_categories ?? []).map((t) => ({
                    value: t.id,
                    label: `${t.name} (${t.code})`,
                  }))}
                  placeholder="Select tax category..."
                  disabled={isReadOnly}
                />
              </div>
            </CardContent>
          </Card>

          {/* Readiness Checklist Card */}
          <Card className="rounded-md border-border bg-card py-0 shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm font-semibold">
                Submission Checklist
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-4 text-xs">
              {checklist.map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  {item.done ? (
                    <CheckCircle2 className="size-4 text-success" />
                  ) : (
                    <Circle className="size-4 text-muted-foreground/50" />
                  )}
                  <span className={item.done ? "text-foreground" : "text-muted-foreground"}>
                    {item.label}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
