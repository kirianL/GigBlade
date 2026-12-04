"use client";

import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
	ArrowUpRight,
	CalendarCheck,
	Check,
	Lock,
	Palette,
	ShieldCheck,
	SlidersHorizontal,
} from "lucide-react";
import AppLink from "@/components/app-link";
import { getDictionary, type OverviewTabId } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";

type OverviewCard = {
	id: string;
	title: string;
	description: string;
	backdrop: string;
	visual: ReactNode;
};

const TAB_VISUALS: Record<
	OverviewTabId,
	{ iconBoxClassName: string; icon: ReactNode }
> = {
	disena: {
		iconBoxClassName: "bg-[#ff954a] text-[#1b1b18]",
		icon: <Palette className="h-3.5 w-3.5" aria-hidden="true" />,
	},
	contrataciones: {
		iconBoxClassName: "bg-[#c99eff] text-[#1b1b18]",
		icon: <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />,
	},
	crece: {
		iconBoxClassName: "bg-[#79db88] text-[#1b1b18]",
		icon: <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />,
	},
};

const LIVE_DOMAINS = [
	{ domain: "itshndrxx.com", artist: "Hndrxx" },
	{ domain: "nicorivas.com", artist: "Nico Rivas" },
	{ domain: "valentinacosta.com", artist: "Valentina Acosta" },
] as const;

function DesktopShowcaseMockup({
	src,
	alt,
	width,
	height,
}: {
	src: string;
	alt: string;
	width: number;
	height: number;
}) {
	return (
		<div className="relative z-10 flex h-full w-full items-end justify-center px-4 pt-6 sm:px-5 sm:pt-7">
			<div className="w-[88%] translate-y-6 overflow-hidden rounded-t-[12px] bg-[#111] aspect-[16/10] shadow-[0_22px_50px_rgba(0,0,0,0.18)] ring-1 ring-black/10 transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-y-4 motion-reduce:transform-none">
				<img
					src={src}
					alt={alt}
					width={width}
					height={height}
					decoding="async"
					className="h-full w-full object-cover object-top"
				/>
			</div>
		</div>
	);
}

function PhoneShowcaseMockup({ alt }: { alt: string }) {
	return (
		<div className="relative z-10 flex h-full w-full items-end justify-center px-6 pt-8">
			<div className="w-[38%] max-w-[172px] translate-y-16 overflow-hidden rounded-[14px] bg-[#111] aspect-[390/844] shadow-[0_22px_50px_rgba(0,0,0,0.22)] ring-1 ring-black/10 transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-y-12 motion-reduce:transform-none">
				<img
					src="/images/showcase/hndrxx-mobile.webp"
					alt={alt}
					width={390}
					height={844}
					decoding="async"
					className="h-full w-full object-cover object-top"
				/>
			</div>
		</div>
	);
}

function MiniPanelCard({
	title,
	badge,
	rows,
}: {
	title: string;
	badge: string;
	rows: readonly string[];
}) {
	return (
		<div className="relative z-10 flex h-full w-full items-center justify-center p-3 sm:p-7">
			<div className="w-full max-w-[340px] rounded-[14px] bg-white/96 p-3 shadow-[0_22px_50px_rgba(15,23,42,0.14)] ring-1 ring-black/8 transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-1 motion-reduce:transform-none sm:max-w-[388px] sm:rounded-[16px] sm:p-5">
				<div className="flex items-center justify-between gap-2 border-b border-[#f0efec] pb-2 sm:pb-3">
					<span className="text-[12px] font-medium tracking-[-0.01em] text-[#1b1b18] sm:text-[13px]">
						{title}
					</span>
					<span className="inline-flex items-center gap-1 rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] px-2 py-0.5 text-[10px] font-medium text-[#0081f1] sm:px-2.5 sm:text-[11px]">
						<Check className="h-3 w-3 stroke-[2.25]" aria-hidden="true" />
						<span>{badge}</span>
					</span>
				</div>

				<ul className="mt-0.5 divide-y divide-[#f3f2ef] sm:mt-1">
					{rows.map((row) => (
						<li
							key={row}
							className="flex items-center justify-between gap-2.5 py-1.5 text-[11.5px] text-[#1b1b18] sm:py-2.5 sm:text-[13px]"
						>
							<span className="flex min-w-0 items-center gap-2 sm:gap-2.5">
								<span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#f4f3f0] text-[#1b1b18] ring-1 ring-[#e7e5e1] sm:h-5 sm:w-5">
									<Check className="h-3 w-3 stroke-[2.4]" aria-hidden="true" />
								</span>
								<span className="truncate font-medium">{row}</span>
							</span>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
}

function DomainsCard({ title, badge }: { title: string; badge: string }) {
	return (
		<div className="relative z-10 flex h-full w-full items-center justify-center p-3 sm:p-7">
			<div className="w-full max-w-[340px] rounded-[14px] bg-white/96 p-3 shadow-[0_22px_50px_rgba(15,23,42,0.14)] ring-1 ring-black/8 transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-1 motion-reduce:transform-none sm:max-w-[388px] sm:rounded-[16px] sm:p-5">
				<div className="flex items-center justify-between gap-2 border-b border-[#f0efec] pb-2 sm:pb-3">
					<span className="text-[12px] font-medium tracking-[-0.01em] text-[#1b1b18] sm:text-[13px]">
						{title}
					</span>
					<span className="inline-flex items-center gap-1 rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] px-2 py-0.5 text-[10px] font-medium text-[#0081f1] sm:px-2.5 sm:text-[11px]">
						<ShieldCheck className="h-3 w-3" aria-hidden="true" />
						<span>{badge}</span>
					</span>
				</div>

				<ul className="mt-0.5 divide-y divide-[#f3f2ef] sm:mt-1">
					{LIVE_DOMAINS.map((item) => (
						<li
							key={item.domain}
							className="flex items-center justify-between gap-2.5 py-1.5 sm:py-3"
						>
							<div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
								<span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[7px] bg-[#f4f3f0] text-[#575652] ring-1 ring-[#e7e5e1] sm:h-6 sm:w-6">
									<Lock className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
								</span>
								<div className="min-w-0">
									<p className="truncate text-[12px] font-medium text-[#1b1b18] sm:text-[13px]">
										{item.domain}
									</p>
									<p className="truncate text-[10px] text-[#706f6c] sm:text-[11px]">
										{item.artist}
									</p>
								</div>
							</div>

							<span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] px-2 py-0.5 text-[10px] font-medium text-[#0081f1] sm:text-[11px]">
								<Lock className="h-2.5 w-2.5" aria-hidden="true" />
								<span>HTTPS</span>
							</span>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
}

const TAB_IDS: readonly OverviewTabId[] = ["disena", "contrataciones", "crece"];

export function LandingOverview({
	locale = DEFAULT_LOCALE,
}: {
	locale?: Locale;
}) {
	const prefersReducedMotion = useReducedMotion();
	const dict = getDictionary(locale).overview;
	const [activeTab, setActiveTab] = useState<OverviewTabId>("disena");

	const cardsByTab: Record<OverviewTabId, readonly [OverviewCard, OverviewCard]> = {
		disena: [
			{
				...dict.cardsByTab.disena[0],
				backdrop: "/images/showcase/backdrop-design-mobile.webp",
				visual: <PhoneShowcaseMockup alt={dict.cardsByTab.disena[0].alt} />,
			},
			{
				...dict.cardsByTab.disena[1],
				backdrop: "/images/showcase/backdrop-design-site.webp",
				visual: (
					<DesktopShowcaseMockup
						src="/images/showcase/hndrxx-desktop.webp"
						alt={dict.cardsByTab.disena[1].alt}
						width={1440}
						height={900}
					/>
				),
			},
		],
		contrataciones: [
			{
				...dict.cardsByTab.contrataciones[0],
				backdrop: "/images/showcase/backdrop-bookings-form.webp",
				visual: (
					<DesktopShowcaseMockup
						src="/images/showcase/hndrxx-bookings.webp?v=2"
						alt={dict.cardsByTab.contrataciones[0].alt}
						width={1280}
						height={800}
					/>
				),
			},
			{
				...dict.cardsByTab.contrataciones[1],
				backdrop: "/images/showcase/backdrop-bookings-sets.webp",
				visual: (
					<DesktopShowcaseMockup
						src="/images/showcase/hndrxx-sets.webp?v=2"
						alt={dict.cardsByTab.contrataciones[1].alt}
						width={1280}
						height={800}
					/>
				),
			},
		],
		crece: [
			{
				...dict.cardsByTab.crece[0],
				backdrop: "/images/showcase/backdrop-grow-panel.webp",
				visual: (
					<MiniPanelCard
						title={dict.panelTitle}
						badge={dict.publishedBadge}
						rows={dict.panelRows}
					/>
				),
			},
			{
				...dict.cardsByTab.crece[1],
				backdrop: "/images/showcase/backdrop-design-site.webp",
				visual: <DomainsCard title={dict.domainsTitle} badge={dict.sslBadge} />,
			},
		],
	};

	return (
		<section
			id="resumen"
			className="mx-auto max-w-[1128px] scroll-mt-18 px-5 py-20 sm:px-6 md:py-28"
		>
			<div className="mx-auto flex max-w-[680px] flex-col items-center text-center">
				<h2 className="paage-heading text-[32px] leading-[1.1] font-medium tracking-[-1.44px] text-balance text-[#1b1b18] md:text-[48px]">
					{dict.heading}
				</h2>

				<p className="mx-auto mt-3 max-w-[540px] text-[17px] leading-[27px] text-[#575652] text-pretty sm:text-[18px] sm:leading-[28px]">
					{dict.subtitle}
				</p>

				<div
					role="tablist"
					aria-label={dict.tablistLabel}
					className="mt-8 flex flex-nowrap items-center justify-center gap-1.5 sm:gap-2"
				>
					{dict.tabs.map((tab) => {
						const isActive = tab.id === activeTab;
						const visual = TAB_VISUALS[tab.id];
						return (
							<button
								key={tab.id}
								type="button"
								role="tab"
								id={`overview-tab-${tab.id}`}
								aria-selected={isActive}
								aria-controls={`overview-panel-${tab.id}`}
								onClick={() => setActiveTab(tab.id)}
								className={cn(
									"relative inline-flex shrink-0 cursor-pointer touch-manipulation items-center rounded-[10px] px-2.5 py-1.5 text-[12.5px] font-medium transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0081f1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f9f9f8] sm:px-3 sm:py-2 sm:text-sm",
									isActive
										? "text-[#1b1b18]"
										: "text-[#575652] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#f1f0ed] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]",
								)}
							>
								{isActive ? (
									<motion.span
										layoutId="overview-tab-pill"
										aria-hidden="true"
										transition={
											prefersReducedMotion
												? { duration: 0 }
												: {
														type: "spring",
														stiffness: 520,
														damping: 38,
														mass: 0.7,
													}
										}
										className="pointer-events-none absolute inset-0 rounded-[10px] border border-[#d8d8d8] bg-white shadow-[0_2px_4px_rgba(27,27,24,0.06)]"
									/>
								) : null}
								<span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap sm:gap-2">
									<span
										className={cn(
											"flex size-5 items-center justify-center rounded-[5px]",
											visual.iconBoxClassName,
										)}
									>
										{visual.icon}
									</span>
									<span>{tab.label}</span>
								</span>
							</button>
						);
					})}
				</div>
			</div>

			<div
				id={`overview-panel-${activeTab}`}
				role="tabpanel"
				aria-labelledby={`overview-tab-${activeTab}`}
				className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2"
			>
				{([0, 1] as const).map((slotIndex) => {
					const activeCard = cardsByTab[activeTab][slotIndex];
					return (
						<article
							key={slotIndex}
							className="group rounded-[18px] border border-[#eeeeec] bg-white p-3 transition-[box-shadow,border-color] duration-200 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#d8d8d8] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_10px_24px_rgba(0,0,0,0.06)]"
						>
							<div className="relative aspect-[554/400] overflow-hidden rounded-[12px] bg-[#f4f4f2]">
								{TAB_IDS.map((tabId) => {
									const card = cardsByTab[tabId][slotIndex];
									const isCurrent = tabId === activeTab;
									return (
										<div
											key={tabId}
											aria-hidden={!isCurrent || undefined}
											className={cn(
												"absolute inset-0 transition-[opacity,transform] duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
												isCurrent
													? "z-10 translate-y-0 opacity-100"
													: "pointer-events-none z-0 translate-y-1.5 opacity-0",
											)}
										>
											<img
												src={card.backdrop}
												alt=""
												aria-hidden="true"
												decoding="async"
												className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
											/>
											{card.visual}
										</div>
									);
								})}
							</div>

							<div className="flex items-end justify-between gap-4 px-2 pt-4 pb-1.5">
								<div className="grid min-w-0 flex-1">
									{TAB_IDS.map((tabId) => {
										const card = cardsByTab[tabId][slotIndex];
										const isCurrent = tabId === activeTab;
										return (
											<div
												key={tabId}
												aria-hidden={!isCurrent || undefined}
												className={cn(
													"col-start-1 row-start-1 min-w-0 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
													isCurrent
														? "opacity-100"
														: "pointer-events-none select-none opacity-0",
												)}
											>
												<h3 className="text-[17px] leading-[1.3] font-medium tracking-[-0.015em] text-[#1b1b18]">
													{card.title}
												</h3>
												<p className="mt-1 text-[14px] leading-[1.45] text-[#706f6c] text-pretty">
													{card.description}
												</p>
											</div>
										);
									})}
								</div>

								<AppLink
									href={localizePath(locale, "/acceso")}
									aria-label={`${dict.explorePrefix} ${activeCard.title}`}
									className="gb-btn gb-btn-secondary h-8.5 w-8.5 shrink-0 rounded-[9px] p-0"
								>
									<ArrowUpRight className="gb-btn-arrow h-4 w-4" aria-hidden="true" />
								</AppLink>
							</div>
						</article>
					);
				})}
			</div>
		</section>
	);
}

export default LandingOverview;
