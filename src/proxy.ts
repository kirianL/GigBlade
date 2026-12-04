import { type NextRequest, NextResponse } from "next/server";

import {
  isDashboardHostname,
  isLocalHostname,
  isLocalNetworkHostname,
  isMarketingHostname,
  normalizeHostname,
} from "./domain/hostname";
import {
  isTenantPreviewHostname,
  servesTenantSiteSurface,
  tenantSiteRewritePath,
} from "./domain/site-surface";
import {
  TENANT_CANONICAL_HEADER,
  TENANT_HOSTNAME_HEADER,
  TENANT_ID_HEADER,
} from "./lib/tenant/headers";
import { resolveProxyRouting } from "./lib/tenant/resolve-proxy-routing";
import { tenantCanonicalRedirectUrl } from "./lib/tenant/site-seo";
import {
  detectLocaleFromHeader,
  isLocale,
  LOCALE_COOKIE,
} from "@/lib/i18n/locales";

const LOCALIZED_MARKETING_PATHS = new Set([
  "/",
  "/pricing",
  "/acceso",
  "/terms",
  "/privacy",
]);

function stripClientTenantHeaders(headers: Headers) {
  headers.delete(TENANT_ID_HEADER);
  headers.delete(TENANT_HOSTNAME_HEADER);
  headers.delete(TENANT_CANONICAL_HEADER);
}

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if (
    request.method === "OPTIONS" ||
    ((pathname.startsWith("/api/tenant") ||
      pathname.startsWith("/api/site-visit")) &&
      searchParams.has("slug"))
  ) {
    const headers = new Headers(request.headers);
    stripClientTenantHeaders(headers);
    return NextResponse.next({ request: { headers } });
  }

  const hostname = normalizeHostname(
    request.headers.get("host") || request.nextUrl.hostname,
  );

  if (isDashboardHostname(hostname)) {
    const headers = new Headers(request.headers);
    stripClientTenantHeaders(headers);
    if (pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = "/overview";
      return NextResponse.redirect(url, 307);
    }
    return NextResponse.next({ request: { headers } });
  }

  if (
    isMarketingHostname(hostname) ||
    ((isLocalHostname(hostname) || isLocalNetworkHostname(hostname)) &&
      !isTenantPreviewHostname(hostname))
  ) {
    if (LOCALIZED_MARKETING_PATHS.has(pathname)) {
      const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
      const locale =
        cookieLocale && isLocale(cookieLocale)
          ? cookieLocale
          : detectLocaleFromHeader(request.headers.get("accept-language"));
      const url = request.nextUrl.clone();
      url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
      return NextResponse.redirect(url, 307);
    }

    const headers = new Headers(request.headers);
    stripClientTenantHeaders(headers);
    return NextResponse.next({ request: { headers } });
  }

  let tenant;

  try {
    tenant = await resolveProxyRouting(hostname);
  } catch {
    return new NextResponse("Service unavailable", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  if (!tenant || tenant.status !== "active") {
    return new NextResponse("Not found", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const canonicalUrl = tenantCanonicalRedirectUrl(
    request.nextUrl,
    hostname,
    tenant.canonicalHostname,
  );
  if (canonicalUrl) {
    return NextResponse.redirect(canonicalUrl, 308);
  }

  const requestHeaders = new Headers(request.headers);
  stripClientTenantHeaders(requestHeaders);
  requestHeaders.set(TENANT_ID_HEADER, tenant.id);
  requestHeaders.set(TENANT_HOSTNAME_HEADER, hostname);
  requestHeaders.set(TENANT_CANONICAL_HEADER, tenant.canonicalHostname);

  if (servesTenantSiteSurface(hostname)) {
    const rewritePath = tenantSiteRewritePath(request.nextUrl.pathname);
    if (rewritePath) {
      const url = request.nextUrl.clone();
      url.pathname = rewritePath;
      const response = NextResponse.rewrite(url, {
        request: { headers: requestHeaders },
      });
      if (request.method === "GET") {
        response.headers.set(
          "Cache-Control",
          "public, s-maxage=60, stale-while-revalidate=300",
        );
      }
      return response;
    }
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    "/((?!_next/|favicon.ico|api/panel|api/platform|api/waitlist|api/mix-cover).*)",
  ],
};

export default proxy;
