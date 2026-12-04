export const LOCALES = ["es", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "es";

export const LOCALE_COOKIE = "gb_locale";

export function isLocale(value: string): value is Locale {
	return value === "es" || value === "en";
}

export function detectLocaleFromHeader(acceptLanguage: string | null): Locale {
	if (!acceptLanguage) return DEFAULT_LOCALE;
	const entries = acceptLanguage
		.split(",")
		.map((part) => {
			const [rawTag, ...params] = part.trim().toLowerCase().split(";");
			let q = 1;
			for (const param of params) {
				const trimmed = param.trim();
				if (trimmed.startsWith("q=")) {
					const parsed = Number.parseFloat(trimmed.slice(2));
					if (Number.isFinite(parsed)) q = parsed;
				}
			}
			return { tag: rawTag, q };
		})
		.filter((entry) => entry.tag.length > 0)
		.sort((a, b) => b.q - a.q);

	for (const entry of entries) {
		if (entry.tag === "en" || entry.tag.startsWith("en-")) return "en";
		if (entry.tag === "es" || entry.tag.startsWith("es-")) return "es";
	}
	return DEFAULT_LOCALE;
}

export function localizePath(locale: Locale, path: string): string {
	if (!path || path === "/") return `/${locale}`;
	if (path.startsWith("#")) return `/${locale}${path}`;
	if (path.startsWith("/#")) return `/${locale}${path.slice(1)}`;
	const clean = path.startsWith("/") ? path : `/${path}`;
	if (clean === "/es" || clean.startsWith("/es/")) {
		return locale === "es" ? clean : `/en${clean.slice(3)}`;
	}
	if (clean === "/en" || clean.startsWith("/en/")) {
		return locale === "en" ? clean : `/es${clean.slice(3)}`;
	}
	return `/${locale}${clean}`;
}

export function swapLocaleInPath(
	pathname: string | null | undefined,
	targetLocale: Locale,
): string {
	if (!pathname || pathname === "/") return `/${targetLocale}`;
	const match = pathname.match(/^\/(es|en)(\/.*)?$/);
	if (match) {
		const rest = match[2] ?? "";
		return `/${targetLocale}${rest}`;
	}
	return localizePath(targetLocale, pathname);
}
