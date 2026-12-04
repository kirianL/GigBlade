"use client";

import { ArrowUpRight } from "lucide-react";
import { EclipseBackdrop } from "../designs-here/eclipse";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";

type LiveSiteCard = {
	id: string;
	title: string;
	domain: string;
	href: string;
	img: string;
	objectPositionClass: string;
};

const LIVE_SITE_CARDS: readonly LiveSiteCard[] = [
	{
		id: "hndrxx-mobile",
		title: "Hndrxx",
		domain: "itshndrxx.com",
		href: "https://itshndrxx.com",
		img: "/images/showcase/hndrxx-mobile.webp",
		objectPositionClass: "object-top",
	},
] as const;

export function LandingCommunityDark({
	locale = DEFAULT_LOCALE,
}: {
	locale?: Locale;
}) {
	const dict = getDictionary(locale).community;

	return (
		<section
			id="djs"
			className="dh-dark-surface relative isolate w-full scroll-mt-18 overflow-hidden bg-[#05060a] py-24 text-white md:py-28"
		>
			<EclipseBackdrop className="-z-10 opacity-90" />

			<div className="relative z-10">
				<div className="px-5 text-center">
					<h2 className="paage-heading text-[32px] leading-[1.1] font-medium tracking-[-1.44px] text-balance text-white md:text-[48px]">
						{dict.heading}
					</h2>

					<p className="mx-auto mt-3 max-w-[500px] text-[17px] leading-[27px] text-white/75 text-pretty sm:text-[18px] sm:leading-[28px]">
						{dict.subtitle}
					</p>
				</div>

				<div className="mx-auto mt-12 flex max-w-[1360px] snap-x snap-mandatory justify-center gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden">
					{LIVE_SITE_CARDS.map((card) => (
						<a
							key={card.id}
							href={card.href}
							target="_blank"
							rel="noopener noreferrer"
							className="group relative h-[396px] w-[268px] shrink-0 snap-start overflow-hidden rounded-[18px] bg-[#171717] ring-1 ring-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5ba8ff] sm:w-[280px]"
						>
							<img
								src={card.img}
								alt={dict.cardAlt}
								loading="lazy"
								decoding="async"
								className={cn(
									"h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03] motion-reduce:transition-none",
									card.objectPositionClass,
								)}
							/>

							<div
								aria-hidden="true"
								className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
							/>

							<div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4">
								<div className="min-w-0">
									<div className="truncate text-[15px] leading-tight font-medium text-white">
										{card.title}
									</div>
									<div className="mt-0.5 truncate text-[12px] text-white/70">
										{card.domain}
									</div>
								</div>

								<ArrowUpRight
									className="h-4 w-4 shrink-0 text-white/75 transition-transform duration-200 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-white motion-reduce:transition-none"
									aria-hidden="true"
								/>
							</div>
						</a>
					))}
				</div>
			</div>
		</section>
	);
}

export default LandingCommunityDark;
