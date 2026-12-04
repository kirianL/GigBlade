"use client";

import { useState } from "react";
import { CalendarCheck, Disc3, MousePointerClick } from "lucide-react";
import { GbButtonLink } from "@/components/ui/gb-button";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";
import { RegionMap, type RegionKey } from "./centroamerica-map";

export function LandingAnalyticsSplit({
	locale = DEFAULT_LOCALE,
}: {
	locale?: Locale;
}) {
	const dict = getDictionary(locale).analytics;
	const [regionKey, setRegionKey] = useState<RegionKey>("cr");
	const meta = dict.regions[regionKey];

	return (
		<section
			id="bookings"
			className="mx-auto max-w-[1128px] scroll-mt-18 px-5 py-20 sm:px-6 md:py-28"
		>
			<div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
				<div className="lg:col-span-5">
					<h2 className="paage-heading text-[32px] leading-[1.15] font-medium tracking-[-1.2px] text-balance text-[#1b1b18] md:text-[40px]">
						{dict.heading}
					</h2>

					<p className="mt-4 text-[17px] leading-[27px] text-[#575652] text-pretty sm:text-[18px] sm:leading-[28px]">
						{dict.subtitle}
					</p>

					<GbButtonLink
						href={localizePath(locale, "/acceso")}
						variant="primary"
						size="md"
						trailingArrow
						className="mt-7"
					>
						{dict.cta}
					</GbButtonLink>
				</div>

				<div className="relative flex flex-col items-center justify-center gap-4 lg:col-span-7 lg:items-start">
					<div
						role="tablist"
						aria-label={dict.regionSwitchLabel}
						className="relative inline-grid grid-cols-2 items-center rounded-full border border-[#e7e5e1] bg-[#f1f0ed] p-1"
					>
						<span
							aria-hidden="true"
							className={cn(
								"pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
								regionKey === "us" ? "translate-x-full" : "translate-x-0",
							)}
						/>
						{(["cr", "us"] as const).map((key) => {
							const active = regionKey === key;
							return (
								<button
									key={key}
									type="button"
									role="tab"
									aria-selected={active}
									onClick={() => setRegionKey(key)}
									className={cn(
										"relative z-10 cursor-pointer touch-manipulation whitespace-nowrap rounded-full px-3.5 py-1.5 text-center text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6]",
										active
											? "text-[#1b1b18]"
											: "text-[#706f6c] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]",
									)}
								>
									{dict.regions[key].label}
								</button>
							);
						})}
					</div>

					<div className="relative flex w-full flex-col items-center gap-5 sm:flex-row sm:gap-0 lg:items-stretch">
						<div className="relative aspect-[720/460] w-full overflow-hidden rounded-[18px] border border-[#e7e5e1] bg-[#f4f4f1] shadow-[0_12px_32px_rgba(0,0,0,0.06)] sm:w-[82%]">
							<RegionMap region={regionKey} ariaLabel={meta.mapAriaLabel} />
						</div>

						<div className="z-10 flex w-full max-w-[290px] flex-col gap-3 sm:absolute sm:top-1/2 sm:right-0 sm:w-[260px] sm:-translate-y-1/2">
							<div className="rounded-[14px] bg-white p-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.08)] ring-1 ring-[#e7e5e1]">
								<div className="flex items-center gap-2 text-[13px] font-medium text-[#1b1b18]">
									<span className="flex h-6 w-6 items-center justify-center rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] text-[#0081f1]">
										<CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
									</span>
									<span>{dict.cards.bookingTitle}</span>
								</div>
								<div className="mt-2.5 flex flex-col gap-1.5">
									<div className="rounded-[10px] bg-[#fafaf9] px-3 py-2 text-[13px] text-[#1b1b18] ring-1 ring-[#eeeeec]">
										{dict.cards.bookingType}
									</div>
									<div className="rounded-[10px] bg-[#fafaf9] px-3 py-2 text-[13px] text-[#1b1b18] ring-1 ring-[#eeeeec]">
										{meta.bookingCity}
									</div>
								</div>
							</div>

							<div className="rounded-[14px] bg-white p-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.08)] ring-1 ring-[#e7e5e1]">
								<div className="flex items-center gap-2 text-[13px] font-medium text-[#1b1b18]">
									<span className="flex h-6 w-6 items-center justify-center rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] text-[#0081f1]">
										<MousePointerClick
											className="h-3.5 w-3.5"
											aria-hidden="true"
										/>
									</span>
									<span>{dict.cards.visitTitle}</span>
								</div>
								<div className="mt-2.5 flex flex-col gap-1.5">
									<div className="rounded-[10px] bg-[#fafaf9] px-3 py-2 text-[13px] text-[#1b1b18] ring-1 ring-[#eeeeec]">
										{meta.visitCountry}
									</div>
									<div className="rounded-[10px] bg-[#fafaf9] px-3 py-2 text-[13px] text-[#1b1b18] ring-1 ring-[#eeeeec]">
										{dict.cards.visitDevice}
									</div>
								</div>
							</div>

							<div className="hidden rounded-[14px] bg-white p-3.5 opacity-60 shadow-[0_12px_32px_rgba(0,0,0,0.08)] ring-1 ring-[#e7e5e1] sm:block">
								<div className="flex items-center gap-2 text-[13px] font-medium text-[#1b1b18]">
									<span className="flex h-6 w-6 items-center justify-center rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] text-[#0081f1]">
										<Disc3 className="h-3.5 w-3.5" aria-hidden="true" />
									</span>
									<span>{dict.cards.setTitle}</span>
								</div>
								<div className="mt-2.5">
									<div className="rounded-[10px] bg-[#fafaf9] px-3 py-2 text-[13px] text-[#1b1b18] ring-1 ring-[#eeeeec]">
										{dict.cards.setTrack}
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export default LandingAnalyticsSplit;
