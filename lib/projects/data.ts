import { prisma } from "@/lib/prisma";
import type { Prisma, Project as ProjectRow } from "@/lib/generated/prisma/client";
import { createStarterProject, slugifyProjectTitle } from "./defaults";
import type { CreateProjectInput, ProjectUpdateInput } from "./schema";
import type { ImageAsset, Project, ProjectSection, WorkItem } from "./types";
import type { ProjectMedia } from "./media";

function serializeProject(row: ProjectRow): Project {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    subtitle: row.subtitle,
    thumbnail: row.thumbnail as ImageAsset,
    hoverImage: (row.hoverImage as ImageAsset | null) ?? undefined,
    published: row.published,
    year: row.year,
    category: row.category,
    sections: row.sections as ProjectSection[],
    media: (row.media as ProjectMedia | null) ?? {},
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getPublishedProjects(): Promise<Project[]> {
  const rows = await prisma.project.findMany({
    where: { published: true },
    orderBy: { updatedAt: "desc" },
  });

  return rows.map(serializeProject);
}

export async function getPublishedProjectBySlug(
  slug: string,
): Promise<Project | null> {
  const row = await prisma.project.findFirst({ where: { slug, published: true } });

  return row ? serializeProject(row) : null;
}

export async function getAllProjects(): Promise<Project[]> {
  const rows = await prisma.project.findMany({ orderBy: { updatedAt: "desc" } });

  return rows.map(serializeProject);
}

export async function getProjectById(id: string): Promise<Project | null> {
  const row = await prisma.project.findUnique({ where: { id } });

  return row ? serializeProject(row) : null;
}

async function getUniqueSlug(baseSlug: string, projectId?: string) {
  const cleaned = slugifyProjectTitle(baseSlug) || "project";
  let candidate = cleaned;
  let counter = 1;

  while (true) {
    const existing = await prisma.project.findUnique({ where: { slug: candidate } });

    if (!existing || existing.id === projectId) {
      return candidate;
    }

    counter += 1;
    candidate = `${cleaned}-${counter}`;
  }
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const starter = createStarterProject(input);
  const slug = await getUniqueSlug(starter.slug);
  const row = await prisma.project.create({
    data: {
      ...starter,
      slug,
      sections: starter.sections as unknown as Prisma.InputJsonValue,
    },
  });

  return serializeProject(row);
}

// Works grid/list order: oldest created first — stable, editing never reshuffles.
export async function getWorkItems(): Promise<WorkItem[]> {
  const rows = await prisma.project.findMany({
    where: { published: true },
    orderBy: { createdAt: "asc" },
  });

  return rows.map(toWorkItem);
}

function toWorkItem(row: ProjectRow): WorkItem {
  const thumbnail = row.thumbnail as ImageAsset;
  const hoverImage = row.hoverImage as ImageAsset | null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    year: row.year,
    image: thumbnail.url,
    hoverImage: hoverImage?.url ?? thumbnail.url,
  };
}

/** Up to `limit` other published projects, picked at random. */
export async function getRelatedWorkItems(slug: string, limit = 3): Promise<WorkItem[]> {
  const others = (await getWorkItems()).filter((item) => item.slug !== slug);
  // Fisher–Yates, only as far as the picks we need
  for (let i = 0; i < Math.min(limit, others.length); i++) {
    const j = i + Math.floor(Math.random() * (others.length - i));
    [others[i], others[j]] = [others[j], others[i]];
  }
  return others.slice(0, limit);
}

export async function deleteProject(id: string): Promise<boolean> {
  try {
    await prisma.project.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}

export async function setProjectPublished(
  id: string,
  published: boolean,
): Promise<Project | null> {
  const row = await prisma.project
    .update({ where: { id }, data: { published } })
    .catch(() => null);

  return row ? serializeProject(row) : null;
}

export async function updateProject(
  id: string,
  input: ProjectUpdateInput,
): Promise<Project | null> {
  const existing = await prisma.project.findUnique({ where: { id } });

  if (!existing) {
    return null;
  }

  const slug = await getUniqueSlug(input.slug, id);
  const row = await prisma.project.update({
    where: { id },
    data: {
      ...input,
      slug,
      thumbnail: input.thumbnail as Prisma.InputJsonValue,
      hoverImage: input.hoverImage as Prisma.InputJsonValue | undefined,
      sections: input.sections as unknown as Prisma.InputJsonValue,
      media: input.media as Prisma.InputJsonValue,
    },
  });

  return serializeProject(row);
}
