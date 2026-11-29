"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveMegaMenuAction } from "@/app/admin/megamenu/actions";
import { ImageField } from "@/components/admin/ImageField";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DEFAULT_MENU_IMAGES, MENU_IMAGE_KEYS, type MegaMenuConfig } from "@/lib/megamenu-shared";

export function MegaMenuManager({ config }: { config: MegaMenuConfig }) {
  const [images, setImages] = useState(config.images);
  const [isPending, startSaving] = useTransition();

  function save() {
    // Empty field = drop the override so the default comes back.
    const overrides = Object.fromEntries(Object.entries(images).filter(([, url]) => url));
    startSaving(async () => {
      const result = await saveMegaMenuAction({ images: overrides });
      if (result.status === "success") toast.success(result.message);
      else toast.error(result.message);
    });
  }

  return (
    <div className="max-w-2xl space-y-4">
      <Card>
        <CardContent className="space-y-4 pt-6">
          {MENU_IMAGE_KEYS.map((key) => (
            <ImageField
              key={key}
              label={key === "default" ? "Before any hover" : key}
              value={images[key] ?? ""}
              placeholder={DEFAULT_MENU_IMAGES[key]}
              onChange={(url) => setImages((current) => ({ ...current, [key]: url }))}
            />
          ))}
        </CardContent>
      </Card>
      <Button onClick={save} disabled={isPending}>
        {isPending ? "Saving…" : "Save"}
      </Button>
    </div>
  );
}
