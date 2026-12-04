import { NextResponse } from "next/server";
import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_COOKIE,
  type Locale,
} from "@/lib/i18n/locales";

function readLocaleFromCookieHeader(cookieHeader: string | null): Locale {
  if (!cookieHeader) return DEFAULT_LOCALE;
  for (const part of cookieHeader.split(";")) {
    const [k, v] = part.trim().split("=");
    if (k === LOCALE_COOKIE && v && isLocale(v)) {
      return v;
    }
  }
  return DEFAULT_LOCALE;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const cleanCode = (code || "").trim().toUpperCase();
  const locale = readLocaleFromCookieHeader(request.headers.get("cookie"));
  const url = new URL(request.url);
  const target = new URL(`/${locale}/acceso`, url.origin);
  if (cleanCode) {
    target.searchParams.set("ref", cleanCode);
  }

  const response = NextResponse.redirect(target);
  if (cleanCode) {
    response.cookies.set("gb_ref", cleanCode, {
      maxAge: 60 * 60 * 24 * 30, // 30 días
      path: "/",
      sameSite: "lax",
    });
  }

  return response;
}
