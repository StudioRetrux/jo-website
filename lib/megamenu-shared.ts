import { z } from "zod";
import { imageUrlSchema } from "@/lib/image-url";

// Client-safe: no Prisma imports.
export const MENU_ITEMS = ["Home", "Work", "About", "Curated Spaces", "Contact"] as const;
export type MenuItem = (typeof MENU_ITEMS)[number];

/** Built-in images, used for any key the CMS leaves empty. `default` shows before any hover. */
export const DEFAULT_MENU_IMAGES: Record<MenuItem | "default", string> = {
  default: "/preload4ld.webp",
  Home: "/preload2.webp",
  Work: "/preload1.webp",
  About: "/profilepic.webp",
  "Curated Spaces": "/preload3.webp",
  Contact: "/preload4.webp",
};

export const MENU_IMAGE_KEYS = ["default", ...MENU_ITEMS] as const;
export type MenuImages = Record<(typeof MENU_IMAGE_KEYS)[number], string>;

/** What the CMS stores: only the keys that override a default. */
export const megaMenuConfigSchema = z.object({
  images: z.partialRecord(z.enum(MENU_IMAGE_KEYS), imageUrlSchema),
});
export type MegaMenuConfig = z.infer<typeof megaMenuConfigSchema>;

export function resolveMenuImages(config: MegaMenuConfig): MenuImages {
  return { ...DEFAULT_MENU_IMAGES, ...config.images };
}
