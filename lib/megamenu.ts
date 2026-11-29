import { prisma } from "@/lib/prisma";
import { megaMenuConfigSchema, type MegaMenuConfig } from "./megamenu-shared";

export * from "./megamenu-shared";

export async function getMegaMenuConfig(): Promise<MegaMenuConfig> {
  const row = await prisma.megaMenuConfig.findUnique({ where: { id: 1 } });
  const parsed = megaMenuConfigSchema.safeParse({ images: row?.images ?? {} });
  return parsed.success ? parsed.data : { images: {} };
}

export async function updateMegaMenuConfig(config: MegaMenuConfig): Promise<void> {
  await prisma.megaMenuConfig.upsert({
    where: { id: 1 },
    create: { id: 1, images: config.images },
    update: { images: config.images },
  });
}
