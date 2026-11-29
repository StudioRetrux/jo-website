"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { megaMenuConfigSchema, updateMegaMenuConfig, type MegaMenuConfig } from "@/lib/megamenu";

export async function saveMegaMenuAction(config: MegaMenuConfig): Promise<{ status: "success" | "error"; message: string }> {
  await requireAdmin();
  const parsed = megaMenuConfigSchema.safeParse(config);

  if (!parsed.success) {
    return { status: "error", message: "Every image must be a /path or an http(s) URL." };
  }

  await updateMegaMenuConfig(parsed.data);
  // The megamenu is in the site's root layout, so every page carries it.
  revalidatePath("/", "layout");

  return { status: "success", message: "Megamenu saved." };
}
