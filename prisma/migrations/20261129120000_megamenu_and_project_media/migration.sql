-- AlterTable
ALTER TABLE "Project" ADD COLUMN "media" JSONB NOT NULL DEFAULT '{}';

-- CreateTable
CREATE TABLE "MegaMenuConfig" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "images" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "MegaMenuConfig_pkey" PRIMARY KEY ("id")
);
