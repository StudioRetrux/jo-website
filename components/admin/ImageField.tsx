"use client";

import { useRef, useTransition } from "react";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";
import { uploadImageAction } from "@/app/admin/uploads/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** URL input + upload button + preview. Empty value = "use the fallback" (shown as placeholder). */
export function ImageField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, startUpload] = useTransition();
  const preview = value || placeholder;

  function upload(file: File) {
    startUpload(async () => {
      const body = new FormData();
      body.set("file", file);
      try {
        const result = await uploadImageAction(body);
        if (result.status === "success") onChange(result.url);
        else toast.error(result.message);
      } catch {
        toast.error("Upload failed. Is the image under 15 MB?");
      }
    });
  }

  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="flex items-start gap-3">
        <div className="size-16 shrink-0 overflow-hidden rounded-md border bg-muted">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className={`size-full object-cover ${value ? "" : "opacity-40"}`} />
          ) : null}
        </div>
        <div className="flex min-w-0 flex-1 gap-2">
          <Input
            value={value}
            placeholder={placeholder ?? "/uploads/… or https://…"}
            onChange={(event) => onChange(event.target.value)}
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) upload(file);
              event.target.value = "";
            }}
          />
          <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => fileRef.current?.click()}>
            <Upload className="size-4" />
            {uploading ? "Uploading…" : "Upload"}
          </Button>
          {value && placeholder ? (
            <Button type="button" variant="ghost" size="sm" aria-label="Reset to default" onClick={() => onChange("")}>
              <X className="size-4" />
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
