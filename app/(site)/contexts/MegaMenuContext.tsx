"use client";

import { createContext, useContext } from "react";
import { DEFAULT_MENU_IMAGES, type MenuImages } from "@/lib/megamenu-shared";

// MegaMenu is mounted by every section, so its CMS images come in once, from the layout.
const MegaMenuImagesContext = createContext<MenuImages>(DEFAULT_MENU_IMAGES);

export function MegaMenuImagesProvider({ images, children }: { images: MenuImages; children: React.ReactNode }) {
  return <MegaMenuImagesContext.Provider value={images}>{children}</MegaMenuImagesContext.Provider>;
}

export const useMegaMenuImages = () => useContext(MegaMenuImagesContext);
