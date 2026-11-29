"use server";

import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { requireAdmin } from "@/lib/auth";
import { MAX_UPLOAD_BYTES, UPLOAD_DIR, UPLOAD_TYPES } from "@/lib/uploads";

export type UploadResult = { status: "success"; url: string } | { status: "error"; message: string };

export async function uploadImageAction(formData: FormData): Promise<UploadResult> {
  await requireAdmin();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { status: "error", message: "No file selected." };

  const ext = UPLOAD_TYPES[file.type];
  if (!ext) return { status: "error", message: "Use a JPG, PNG, WebP, AVIF or GIF image." };
  if (file.size > MAX_UPLOAD_BYTES) return { status: "error", message: "Image must be under 15 MB." };

  const name = `${randomBytes(16).toString("hex")}.${ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));

  return { status: "success", url: `/uploads/${name}` };
}
