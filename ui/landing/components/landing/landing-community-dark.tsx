"use client";

import { ArrowUpRight, Radio } from "lucide-react";
import { EclipseBackdrop } from "../designs-here/eclipse";
import { cn } from "@/lib/cn";

type LiveSiteCard = {
	id: string;
	title: string;
	initials: string;
	domain: string;
	href: string;
	img: string;
	alt: string;
	objectPositionClass: string;
};

const LIVE_SITE_CARDS: readonly LiveSiteCard[] = [
	{
		id: "hndrxx-mobile",
		title: "Hndrxx",
		initials: "HX",
		domain: "itshndrxx.com",
		href: "https://itshndrxx.com",
		img: "/images/showcase/hndrxx-mobile.webp",
		alt: "Página móvil de Hndrxx en producción",
		objectPositionClass: "object-top",
	},
	{
		id: "nico-mobile",
		title: "Nico Rivas",
		initials: "NR",
		domain: "nicorivas.com",
		href: "https://itshndrxx.com",
		img: "/images/showcase/nico-mobile.webp",
		alt: "Página móvil de Nico Rivas en producción",
		objectPositionClass: "object-top",
	},
	{
		id: "hndrxx-bookings",
		title: "Hndrxx — Bookings",
		initials: "HX",
		domain: "itshndrxx.com/#contacto",
		href: "https://itshndrxx.com/#contacto",
		img: "/images/showcase/hndrxx-bookings.webp",
		alt: "Formulario de bookings de Hndrxx en producción",
		objectPositionClass: "object-top",
	},
	{
		id: "hndrxx-sets",
		title: "Hndrxx / Sets",
		initials: "HX",
		domain: "itshndrxx.com/#sets",
		href: "https://itshndrxx.com/#sets",
		img: "/images/showcase/hndrxx-sets.webp",
		alt: "Sección de sets de Hndrxx en producción",
		objectPositionClass: "object-[14%_top]",
	},
	{
		id: "hndrxx-bookings",
		title: "Hndrxx / Bookings",
		initials: "HX",
		domain: "itshndrxx.com/#contacto",
		href: "https://itshndrxx.com/#contacto",
		img: "/images/showcase/hndrxx-bookings.webp",
		alt: "Sección de bookings de Hndrxx en producción",
		objectPositionClass: "object-[18%_top]",
	},
] as const;

export function LandingCommunityDark() {
	return (
		<section
			id="djs"
			className="dh-dark-surface relative isolate w-full bg-[#05060a] text-white py-24 md:py-28 overflow-hidden scroll-mt-16"
		>
			<EclipseBackdrop className="-z-10 opacity-90" />

			<div className="relative z-10">
				<div className="px-5 text-center">
					<div className="paage-eyebrow-dark">
						<Radio className="size-3.5" aria-hidden="true" />
						<span>En vivo</span>
					</div>

					<h2 className="paage-heading mt-4 text-[32px] leading-[1.1] font-medium tracking-[-1.44px] text-white md:text-[48px]">
						Páginas reales en producción
					</h2>

					<p className="mt-3 max-w-[500px] mx-auto text-[18px] leading-[28px] text-white/75">
						Explorá sitios reales creados con GigBlades y mirá cómo luce cada
						tema en vivo.
					</p>
				</div>

				<div className="mt-12 flex gap-5 overflow-x-auto pb-4 px-5 sm:px-8 max-w-[1360px] mx-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
					{LIVE_SITE_CARDS.map((card) => (
						<a
							key={card.id}
							href={card.href}
							target="_blank"
							rel="noopener noreferrer"
							className="relative shrink-0 w-[268px] sm:w-[280px] h-[396px] rounded-[18px] overflow-hidden ring-1 ring-white/10 group snap-start bg-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5ba8ff]"
						>
							<img
								src={card.img}
								alt={card.alt}
								loading="lazy"
								decoding="async"
								className={cn(
									"h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
									card.objectPositionClass,
								)}
							/>

							<div
								aria-hidden="true"
								className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
							/>

							<div className="absolute inset-x-0 bottom-0 p-4 flex items-center justify-between gap-3">
								<div className="flex min-w-0 items-center gap-3">
									<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm ring-1 ring-white/20 text-[12px] font-medium text-white">
										{card.initials}
									</span>
									<div className="min-w-0">
										<div className="truncate text-[15px] font-medium text-white leading-tight">
											{card.title}
										</div>
										<div className="truncate text-[12px] text-white/70 mt-0.5">
											{card.domain}
										</div>
									</div>
								</div>

								<ArrowUpRight
									className="h-4 w-4 shrink-0 text-white/75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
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
