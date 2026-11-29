import Cursor from "./Cursor";
import { LoadBarProvider } from "./LoadBar";
import { ProjectOverlayProvider } from "./projects/ProjectOverlay";
import { CursorProvider } from "./contexts/CursorContext";
import { SectionProvider } from "./contexts/SectionContext";
import { PageNavProvider } from "./contexts/PageNavContext";
import { MegaMenuImagesProvider } from "./contexts/MegaMenuContext";
import { DEFAULT_MENU_IMAGES, getMegaMenuConfig, resolveMenuImages } from "@/lib/megamenu";
import { Albert_Sans, Geist_Mono, Instrument_Serif } from "next/font/google";
import { baseMetadata, baseViewport } from "../site";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  subsets: ["latin"],
});

const albertSans = Albert_Sans({
  variable: "--font-albert-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Titles, description, canonical, OG and Twitter tags all derive from app/site.ts.
// The icons and share images come from the app/ file conventions (favicon.ico,
// icon.svg, apple-icon.png, opengraph-image.jpg, twitter-image.jpg) — never listed here.
export const metadata = baseMetadata;
export const viewport = baseViewport;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Never let a DB hiccup (or a DB-less build of /_not-found) take the whole site down.
  const menuImages = await getMegaMenuConfig().then(resolveMenuImages, () => DEFAULT_MENU_IMAGES);

  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${albertSans.variable} ${geistMono.variable}`}
    >
      <body>
        <CursorProvider>
          <SectionProvider>
            <PageNavProvider>
              <LoadBarProvider>
                <ProjectOverlayProvider>
                  <MegaMenuImagesProvider images={menuImages}>
                    <Cursor />
                    {children}
                  </MegaMenuImagesProvider>
                </ProjectOverlayProvider>
              </LoadBarProvider>
            </PageNavProvider>
          </SectionProvider>
        </CursorProvider>
      </body>
    </html>
  );
}
