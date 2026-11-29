import { MegaMenuManager } from "@/components/admin/MegaMenuManager";
import { getMegaMenuConfig } from "@/lib/megamenu";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function AdminMegaMenuPage() {
  const config = await getMegaMenuConfig();

  return (
    <div className="space-y-6 p-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Megamenu</h1>
        <p className="text-sm text-muted-foreground">
          The image shown beside each menu link on hover. Leave one empty to keep its built-in image.
        </p>
      </header>

      <MegaMenuManager config={config} />
    </div>
  );
}
