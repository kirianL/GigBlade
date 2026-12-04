"use client";

import Navbar from "@/components/navbar";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import type { LayoutProps, PageStyle } from "@/lib/types";

export default function SiteFrame({
	children,
	locale = DEFAULT_LOCALE,
}: LayoutProps & { locale?: Locale }) {
	const dict = getDictionary(locale);

	return (
		<div
			className="paage-site min-h-dvh w-full overflow-x-clip selection:bg-[#0081f1]/15 selection:text-[#1b1b18]"
			style={
				{
					"--page-pad": "max(2.5rem, calc((100vw - 1440px) / 2))",
				} as PageStyle
			}
		>
			<a
				href="#contenido"
				className="sr-only rounded-full bg-[#1b1b18] px-4 py-2 text-[14px] font-medium text-[#fdfdfc] focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100]"
			>
				{dict.nav.skipToContent}
			</a>
			<Navbar locale={locale} />
			<main id="contenido" className="w-full">
				{children}
			</main>
		</div>
	);
}
