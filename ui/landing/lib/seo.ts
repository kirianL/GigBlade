import type { Metadata } from "next";

import { getDictionary } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/lib/i18n/locales";
import { getSiteUrl } from "@/lib/site-url";

export const SITE_URL = getSiteUrl();
const ORG_NAME = "GigBlades";
const LOGO_URL = `${SITE_URL}/favicon/favicon-192x192.png`;
const SAME_AS: string[] = [];

export function absoluteUrl(path: string) {
	return path.startsWith("http") ? path : `${SITE_URL}${path}`;
}

function normalizedSuffix(path: string): string {
	const stripped = path.replace(/^\/(es|en)(?=\/|$)/, "");
	if (!stripped || stripped === "/") return "";
	return stripped.startsWith("/") ? stripped : `/${stripped}`;
}

export function pageSeo(input: {
	title: string;
	description: string;
	path: string;
	locale?: Locale;
}): Metadata {
	const locale = input.locale ?? DEFAULT_LOCALE;
	const dict = getDictionary(locale);
	const suffix = normalizedSuffix(input.path);
	const canonicalPath = localizePath(locale, suffix || "/");
	const esUrl = absoluteUrl(`/es${suffix}`);
	const enUrl = absoluteUrl(`/en${suffix}`);

	const ogImage = {
		url: "/OpenGraph.jpg",
		width: 2848,
		height: 1504,
		alt: dict.seo.ogAlt,
	};

	return {
		title: input.title,
		description: input.description,
		alternates: {
			canonical: canonicalPath,
			languages: {
				es: esUrl,
				en: enUrl,
				"x-default": esUrl,
			},
		},
		openGraph: {
			title: input.title,
			description: input.description,
			url: absoluteUrl(canonicalPath),
			type: "website",
			locale: locale === "en" ? "en_US" : "es_CR",
			alternateLocale: locale === "en" ? ["es_CR"] : ["en_US"],
			siteName: ORG_NAME,
			images: [ogImage],
		},
		twitter: {
			card: "summary_large_image",
			title: input.title,
			description: input.description,
			images: [ogImage.url],
		},
	};
}

function toPlainText(value: string) {
	return value
		.replace(/`/g, "")
		.replace(/\s*\n+\s*/g, " ")
		.trim();
}

export function organizationSchema(locale: Locale = DEFAULT_LOCALE) {
	const dict = getDictionary(locale);
	return {
		"@context": "https://schema.org",
		"@type": "Organization",
		"@id": `${SITE_URL}/#organization`,
		name: ORG_NAME,
		legalName: "Sorin Labs",
		url: SITE_URL,
		logo: LOGO_URL,
		email: "hola@gigblades.com",
		description: dict.seo.orgDescription,
		sameAs: SAME_AS,
	};
}

export function websiteSchema(locale: Locale = DEFAULT_LOCALE) {
	return {
		"@context": "https://schema.org",
		"@type": "WebSite",
		"@id": `${SITE_URL}/#website`,
		name: ORG_NAME,
		alternateName: "GigBlades",
		inLanguage: locale,
		url: `${SITE_URL}/${locale}`,
		publisher: { "@id": `${SITE_URL}/#organization` },
	};
}

export function softwareApplicationSchema(locale: Locale = DEFAULT_LOCALE) {
	const dict = getDictionary(locale);
	return {
		"@context": "https://schema.org",
		"@type": "SoftwareApplication",
		name: ORG_NAME,
		applicationCategory: "BusinessApplication",
		operatingSystem: "Web",
		inLanguage: locale,
		url: `${SITE_URL}/${locale}`,
		description: dict.seo.orgDescription,
		offers: [
			{
				"@type": "Offer",
				name:
					locale === "en"
						? "Initial activation (includes first 30 days)"
						: "Activación inicial (incluye primeros 30 días)",
				price: "120",
				priceCurrency: "USD",
			},
			{
				"@type": "Offer",
				name:
					locale === "en"
						? "Monthly plan (starts day 31)"
						: "Plan mensual (desde el día 31)",
				price: "30",
				priceCurrency: "USD",
			},
		],
		publisher: { "@id": `${SITE_URL}/#organization` },
	};
}

export function faqPageSchema(locale: Locale = DEFAULT_LOCALE) {
	const { items } = getDictionary(locale).faq;
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: items.map((faq) => ({
			"@type": "Question",
			name: faq.question,
			acceptedAnswer: { "@type": "Answer", text: toPlainText(faq.answer) },
		})),
	};
}

export function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: item.name,
			item: absoluteUrl(item.path),
		})),
	};
}
