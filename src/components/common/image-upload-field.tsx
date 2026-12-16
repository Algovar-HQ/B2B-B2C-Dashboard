"use client";

import * as React from "react";
import { Image as ImageIcon, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { env } from "@/lib/env";

export const MAX_IMAGE_FILE_BYTES = 2 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function resolveMediaUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("blob:")) {
    return url;
  }
  try {
    const apiOrigin = new URL(env.NEXT_PUBLIC_API_URL).origin;
    return `${apiOrigin}${url.startsWith("/") ? "" : "/"}${url}`;
  } catch {
    return url;
  }
}

interface ImageUploadFieldProps {
  id: string;
  label: string;
  currentUrl: string | null;
  pendingFile: File | null;
  onFileSelect: (file: File | null) => void;
  onRemoveExisting?: () => Promise<void> | void;
  removing?: boolean;
}

export function ImageUploadField({
  id,
  label,
  currentUrl,
  pendingFile,
  onFileSelect,
  onRemoveExisting,
  removing = false,
}: ImageUploadFieldProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [validationError, setValidationError] = React.useState<string | null>(
    null,
  );

  const objectUrl = React.useMemo(
    () => (pendingFile ? URL.createObjectURL(pendingFile) : null),
    [pendingFile],
  );

  React.useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const previewUrl = objectUrl ?? resolveMediaUrl(currentUrl);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      setValidationError(
        "Only JPEG, PNG, or WebP images are allowed (converted to WebP).",
      );
      return;
    }
    if (file.size > MAX_IMAGE_FILE_BYTES) {
      setValidationError("Image must be 2 MB or smaller.");
      return;
    }

    setValidationError(null);
    onFileSelect(file);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-4 rounded-md border border-border p-3">
        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted/40">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt={label}
              className="size-full object-cover"
            />
          ) : (
            <ImageIcon className="size-6 text-muted-foreground" />
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              id={id}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleChange}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="size-3.5" />
              {previewUrl ? "Replace Image" : "Upload Image"}
            </Button>
            {pendingFile ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setValidationError(null);
                  onFileSelect(null);
                }}
              >
                <Trash2 className="size-3.5 text-destructive" />
                Clear
              </Button>
            ) : currentUrl && onRemoveExisting ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                loading={removing}
                onClick={onRemoveExisting}
              >
                <Trash2 className="size-3.5 text-destructive" />
                Remove
              </Button>
            ) : null}
          </div>
          <p className="text-[11px] text-muted-foreground">
            JPEG, PNG, or WebP up to 2 MB. Automatically compressed to WebP.
          </p>
        </div>
      </div>
      {validationError ? (
        <p className="text-xs text-destructive">{validationError}</p>
      ) : null}
    </div>
  );
}
