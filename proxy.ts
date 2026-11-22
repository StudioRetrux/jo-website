import { NextResponse, type NextRequest } from "next/server";

// e.g. CMS_HOST=cms.example.com. Unset = no host routing (local dev, *.up.railway.app).
const CMS_HOST = process.env.CMS_HOST;

export function proxy(request: NextRequest) {
  if (!CMS_HOST) return;

  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").split(":")[0];
  const { pathname, search } = request.nextUrl;
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  if (host === CMS_HOST) {
    // CMS domain only serves the admin (and the API it calls).
    if (!isAdminPath && !pathname.startsWith("/api/")) {
      return NextResponse.redirect(`https://${CMS_HOST}/admin`);
    }
  } else if (isAdminPath) {
    // Admin lives on the CMS domain only.
    return NextResponse.redirect(`https://${CMS_HOST}${pathname}${search}`);
  }
}

export const config = {
  // Skip Next internals and files with an extension (images, fonts, favicon...).
  matcher: ["/((?!_next/|.*\\.[^/]+$).*)"],
};
