import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LocaleProvider } from "@/lib/i18n/locale-context";
import { isLocale, LOCALES } from "@/lib/i18n/locales";

export function generateStaticParams() {
	return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
	children,
	params,
}: {
	children: ReactNode;
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	if (!isLocale(locale)) {
		notFound();
	}

	return <LocaleProvider locale={locale}>{children}</LocaleProvider>;
}
