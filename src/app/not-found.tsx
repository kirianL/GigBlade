"use client";

import { usePathname } from "next/navigation";
import AppScroll from "@/components/app-scroll";
import SiteFrame from "@/components/site-frame";
import { GbButtonLink } from "@/components/ui/gb-button";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { localizePath, type Locale } from "@/lib/i18n/locales";
import { GigbladeMark } from "@/panel/GigbladeMark";

export default function NotFound() {
	const pathname = usePathname();
	const locale: Locale = pathname?.startsWith("/en") ? "en" : "es";
	const dict = getDictionary(locale).notFound;

	return (
		<>
			<AppScroll />
			<SiteFrame locale={locale}>
				<div className="gb-page-enter flex min-h-[calc(100dvh-60px)] w-full flex-col items-center justify-center px-5 py-24 text-center sm:px-6">
					<GigbladeMark size={48} className="rounded-[12px]" />

					<h1 className="paage-heading mt-8 text-[32px] leading-[1.05] font-semibold tracking-[-0.04em] text-[#1b1b18] sm:text-[44px]">
						{dict.title}
					</h1>

					<p className="mt-3 max-w-[380px] text-[15px] leading-[1.6] text-[#706f6c] text-pretty sm:text-[16px]">
						{dict.subtitle}
					</p>

					<GbButtonLink
						href={localizePath(locale, "/")}
						variant="primary"
						size="lg"
						trailingArrow
						className="mt-8"
					>
						{dict.backHome}
					</GbButtonLink>
				</div>
			</SiteFrame>
		</>
	);
}
