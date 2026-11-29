import { NextResponse, type NextRequest } from "next/server";
import { isValidSession, SESSION_COOKIE } from "@/lib/auth";

// e.g. CMS_HOST=cms.example.com. Unset = no host routing (local dev, *.up.railway.app).
const CMS_HOST = process.env.CMS_HOST;

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  return routeHost(request, pathname, search, isAdminPath) ?? guardAdmin(request, pathname, isAdminPath);
}

// Optimistic cookie check for admin pages; Server Actions re-check with requireAdmin().
function guardAdmin(request: NextRequest, pathname: string, isAdminPath: boolean) {
  if (!isAdminPath) return;

  const authed = isValidSession(request.cookies.get(SESSION_COOKIE)?.value);
  const isLogin = pathname === "/admin/login";

  if (authed === isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = authed ? "/admin/projects" : "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
}

function routeHost(request: NextRequest, pathname: string, search: string, isAdminPath: boolean) {
  if (!CMS_HOST) return;

  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").split(":")[0];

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
