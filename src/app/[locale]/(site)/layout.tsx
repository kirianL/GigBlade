import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import AppScroll from "@/components/app-scroll";
import SiteFrame from "@/components/site-frame";
import { isLocale } from "@/lib/i18n/locales";

export default async function LocalizedSiteLayout({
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

	return (
		<>
			<AppScroll />
			<SiteFrame locale={locale}>{children}</SiteFrame>
		</>
	);
}
