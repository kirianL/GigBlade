"use client";

import { useState } from "react";
import {
	CalendarCheck,
	CreditCard,
	Globe,
	Images,
	Palette,
	Receipt,
	ShieldCheck,
	SlidersHorizontal,
	Sparkles,
	type LucideIcon,
} from "lucide-react";
import AppLink from "@/components/app-link";
import { GbButton } from "@/components/ui/gb-button";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";

const PLAN_ITEM_ICONS: Record<string, LucideIcon> = {
	activation: Sparkles,
	monthly: CreditCard,
	domain: Globe,
	themes: Palette,
	content: Images,
	bookings: CalendarCheck,
	panel: SlidersHorizontal,
	security: ShieldCheck,
	cancel: Receipt,
};

export function LandingPlanGrid({
	locale = DEFAULT_LOCALE,
}: {
	locale?: Locale;
}) {
	const dict = getDictionary(locale);
	const [expanded, setExpanded] = useState(false);

	return (
		<section className="mx-auto max-w-[1128px] px-5 py-20 sm:px-6 md:py-28">
			<div className="mx-auto max-w-[640px] text-center">
				<h2 className="paage-heading text-[32px] leading-[1.1] font-medium tracking-[-1.44px] text-balance text-[#1b1b18] md:text-[48px]">
					{dict.planGrid.heading}
				</h2>
				<p className="mt-4 text-[17px] leading-[27px] text-[#575652] text-pretty sm:text-[18px] sm:leading-[28px]">
					{dict.planGrid.subtitle}
				</p>
			</div>

			<div className="relative mt-12">
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
					{dict.planItems.map((item, index) => {
						const isTeaserRow = index >= 6;
						const Icon = PLAN_ITEM_ICONS[item.id] ?? Sparkles;

						return (
							<article
								key={item.id}
								className={cn(
									"flex flex-col justify-between gap-6 rounded-[16px] border border-[#eeeeec] bg-white p-6 transition-opacity duration-200 motion-reduce:transition-none",
									!expanded && isTeaserRow && "opacity-60",
								)}
							>
								<div>
									<h3 className="text-[16px] leading-[1.35] font-medium text-[#1b1b18]">
										{item.label}
									</h3>
									<p className="mt-2.5 text-[14px] leading-[1.55] text-[#706f6c] text-pretty">
										{item.desc}
									</p>
								</div>

								<div className="flex items-center gap-2.5">
									<span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] px-2 py-0.5 text-[11px] font-medium text-[#0081f1]">
										<Icon className="h-3 w-3" aria-hidden="true" />
										<span>{item.category}</span>
									</span>
								</div>
							</article>
						);
					})}
				</div>

				{!expanded && (
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#f9f9f8] via-[#f9f9f8]/90 to-transparent"
					/>
				)}
			</div>

			<div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-4">
				<GbButton
					variant="secondary"
					size="md"
					onClick={() => setExpanded((prev) => !prev)}
					aria-expanded={expanded}
				>
					{expanded ? dict.planGrid.showLess : dict.planGrid.showAll}
				</GbButton>

				<AppLink
					href={localizePath(locale, "/pricing")}
					className="rounded-sm text-[14px] font-medium text-[#706f6c] underline decoration-[#d6d4cf] underline-offset-4 transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18] [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-[#1b1b18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] motion-reduce:transition-none"
				>
					{dict.planGrid.pricingLink}
				</AppLink>
			</div>
		</section>
	);
}

export default LandingPlanGrid;
