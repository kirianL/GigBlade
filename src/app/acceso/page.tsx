import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE } from "@/lib/i18n/locales";

export default async function AccesoRedirectPage({
	searchParams,
}: {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
	const [cookieStore, params] = await Promise.all([cookies(), searchParams]);
	const rawLocale = cookieStore.get(LOCALE_COOKIE)?.value;
	const locale = rawLocale && isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

	const sp = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		if (typeof value === "string") {
			sp.set(key, value);
		} else if (Array.isArray(value)) {
			for (const item of value) {
				if (typeof item === "string") sp.append(key, item);
			}
		}
	}

	const qs = sp.toString();
	redirect(qs ? `/${locale}/acceso?${qs}` : `/${locale}/acceso`);
}
