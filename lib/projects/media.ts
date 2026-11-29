import { z } from "zod";
import { imageUrlSchema } from "@/lib/image-url";
import type { Project } from "./types";

// Client-safe. Detail-page imagery a project can override; every slot falls back to
// what the page showed before the CMS carried it (the thumbnail, or shared stand-ins).
const slot = imageUrlSchema.or(z.literal(""));

export const projectMediaSchema = z.object({
  gallery: z.array(slot).max(3).optional(), // About scatter, 3 images
  statement: slot.optional(), // full-bleed statement image
  progress: z.array(slot).max(3).optional(), // one per progress step
  compareBefore: slot.optional(),
  compareAfter: slot.optional(),
  carousel: z.array(imageUrlSchema).optional(), // any length; empty = stand-ins
});

export type ProjectMedia = z.infer<typeof projectMediaSchema>;

export const MEDIA_FALLBACKS = {
  progress: ["/homeresortbatu1.webp", "/homeresortbatu2.webp", "/Resort Room 1.webp"],
  compareBefore: "/Resort Room 1.webp",
  compareAfter: "/Resort Room 2.webp",
  carousel: [
    "/homeresortbatu1.webp",
    "/homeresortbatu2.webp",
    "/Resort Room 1.webp",
    "/Resort Room 2.webp",
    "/Savart Denpasar 1.webp",
  ],
};

export function resolveProjectMedia(project: Pick<Project, "thumbnail" | "media">) {
  const m = project.media;
  const thumb = project.thumbnail.url;
  return {
    gallery: [0, 1, 2].map((i) => m.gallery?.[i] || thumb),
    statement: m.statement || thumb,
    progress: MEDIA_FALLBACKS.progress.map((fallback, i) => m.progress?.[i] || fallback),
    compareBefore: m.compareBefore || MEDIA_FALLBACKS.compareBefore,
    compareAfter: m.compareAfter || MEDIA_FALLBACKS.compareAfter,
    carousel: m.carousel?.length ? m.carousel : MEDIA_FALLBACKS.carousel,
  };
}

export type ResolvedProjectMedia = ReturnType<typeof resolveProjectMedia>;
