"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
	ArrowUpRight,
	CalendarCheck,
	Check,
	LayoutGrid,
	Lock,
	Palette,
	ShieldCheck,
	SlidersHorizontal,
} from "lucide-react";
import AppLink from "@/components/app-link";
import { cn } from "@/lib/cn";

type OverviewTabId = "disena" | "contrataciones" | "crece";

type OverviewTab = {
	id: OverviewTabId;
	label: string;
	iconBoxClassName: string;
	icon: ReactNode;
};

type OverviewCard = {
	id: string;
	title: string;
	description: string;
	backdrop: string;
	visual: ReactNode;
};

const OVERVIEW_TABS: readonly OverviewTab[] = [
	{
		id: "disena",
		label: "Diseñá",
		iconBoxClassName: "bg-[#ff954a] text-[#1b1b18]",
		icon: <Palette className="h-3.5 w-3.5" aria-hidden="true" />,
	},
	{
		id: "contrataciones",
		label: "Contrataciones",
		iconBoxClassName: "bg-[#c99eff] text-[#1b1b18]",
		icon: <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />,
	},
	{
		id: "crece",
		label: "Crecé",
		iconBoxClassName: "bg-[#79db88] text-[#1b1b18]",
		icon: <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />,
	},
] as const;

const PANEL_STATUS_ROWS = [
	"Tema activo: Party",
	"Optimización WebP: Activa",
	"Datos separados por artista",
	"Publicación instantánea",
] as const;

const LIVE_DOMAINS = [
	{ domain: "itshndrxx.com", artist: "Hndrxx" },
	{ domain: "cr.kirian.dev", artist: "Nico Rivas" },
	{ domain: "dj.kirian.dev", artist: "Kirian" },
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
			<div className="w-[88%] translate-y-6 rounded-t-[14px] bg-white p-1.5 pb-0 shadow-[0_22px_50px_rgba(0,0,0,0.18)] ring-1 ring-black/10 transition-transform duration-300 ease-out md:group-hover:translate-y-4 motion-reduce:transform-none">
				<div className="overflow-hidden rounded-t-[9px] bg-[#111] aspect-[16/10]">
					<img
						src={src}
						alt={alt}
						width={width}
						height={height}
						loading="lazy"
						decoding="async"
						className="h-full w-full object-cover object-top"
					/>
				</div>
			</div>
		</div>
	);
}

function PhoneShowcaseMockup() {
	return (
		<div className="relative z-10 flex h-full w-full items-end justify-center px-6 pt-4">
			<div className="w-[38%] max-w-[172px] translate-y-1 rounded-[20px] bg-white p-[3px] shadow-[0_22px_50px_rgba(0,0,0,0.22)] ring-1 ring-black/10 transition-transform duration-300 ease-out md:group-hover:translate-y-0 motion-reduce:transform-none">
				<div className="overflow-hidden rounded-[17px] bg-[#111] aspect-[390/844]">
					<img
						src="/images/showcase/hndrxx-mobile.webp"
						alt="Vista móvil de la página oficial de Hndrxx en GigBlades"
						width={390}
						height={844}
						loading="lazy"
						decoding="async"
						className="h-full w-full object-cover object-top"
					/>
				</div>
			</div>
		</div>
	);
}

function MiniPanelCard() {
	return (
		<div className="relative z-10 flex h-full w-full items-center justify-center p-3 sm:p-7">
			<div className="w-full max-w-[340px] sm:max-w-[388px] rounded-[14px] sm:rounded-[16px] bg-white/96 p-3 shadow-[0_22px_50px_rgba(15,23,42,0.14)] ring-1 ring-black/8 transition-transform duration-300 ease-out md:group-hover:-translate-y-1 motion-reduce:transform-none sm:p-5">
				<div className="flex items-center justify-between gap-2 border-b border-[#f0efec] pb-2 sm:pb-3">
					<span className="text-[12px] sm:text-[13px] font-medium tracking-[-0.01em] text-[#1b1b18]">
						Panel de gestión
					</span>
					<span className="inline-flex items-center gap-1 rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] px-2 py-0.5 text-[10px] sm:px-2.5 sm:text-[11px] font-medium text-[#0081f1]">
						<Check className="h-3 w-3 stroke-[2.25]" aria-hidden="true" />
						<span>Publicado</span>
					</span>
				</div>

				<ul className="mt-0.5 sm:mt-1 divide-y divide-[#f3f2ef]">
					{PANEL_STATUS_ROWS.map((row) => (
						<li
							key={row}
							className="flex items-center justify-between gap-2.5 py-1.5 sm:py-2.5 text-[11.5px] sm:text-[13px] text-[#1b1b18]"
						>
							<span className="flex min-w-0 items-center gap-2 sm:gap-2.5">
								<span className="flex h-4 w-4 sm:h-5 sm:w-5 shrink-0 items-center justify-center rounded-full bg-[#f4f3f0] text-[#1b1b18] ring-1 ring-[#e7e5e1]">
									<Check
										className="h-3 w-3 stroke-[2.4]"
										aria-hidden="true"
									/>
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

function DomainsCard() {
	return (
		<div className="relative z-10 flex h-full w-full items-center justify-center p-3 sm:p-7">
			<div className="w-full max-w-[340px] sm:max-w-[388px] rounded-[14px] sm:rounded-[16px] bg-white/96 p-3 shadow-[0_22px_50px_rgba(15,23,42,0.14)] ring-1 ring-black/8 transition-transform duration-300 ease-out md:group-hover:-translate-y-1 motion-reduce:transform-none sm:p-5">
				<div className="flex items-center justify-between gap-2 border-b border-[#f0efec] pb-2 sm:pb-3">
					<span className="text-[12px] sm:text-[13px] font-medium tracking-[-0.01em] text-[#1b1b18]">
						Dominios conectados
					</span>
					<span className="inline-flex items-center gap-1 rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] px-2 py-0.5 text-[10px] sm:px-2.5 sm:text-[11px] font-medium text-[#0081f1]">
						<ShieldCheck className="h-3 w-3" aria-hidden="true" />
						<span>SSL activo</span>
					</span>
				</div>

				<ul className="mt-0.5 sm:mt-1 divide-y divide-[#f3f2ef]">
					{LIVE_DOMAINS.map((item) => (
						<li
							key={item.domain}
							className="flex items-center justify-between gap-2.5 py-1.5 sm:py-3"
						>
							<div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
								<span className="flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-[7px] bg-[#f4f3f0] text-[#575652] ring-1 ring-[#e7e5e1]">
									<Lock className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
								</span>
								<div className="min-w-0">
									<p className="truncate text-[12px] sm:text-[13px] font-medium text-[#1b1b18]">
										{item.domain}
									</p>
									<p className="truncate text-[10px] sm:text-[11px] text-[#706f6c]">
										{item.artist}
									</p>
								</div>
							</div>

							<span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] px-2 py-0.5 text-[10px] sm:text-[11px] font-medium text-[#0081f1]">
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

const CARDS_BY_TAB: Record<OverviewTabId, readonly [OverviewCard, OverviewCard]> = {
	disena: [
		{
			id: "version-movil",
			title: "Versión móvil",
			description: "Tu link principal para Instagram, rápido y claro en celular",
			backdrop: "/images/showcase/backdrop-design-mobile.webp",
			visual: <PhoneShowcaseMockup />,
		},
		{
			id: "sitio-completo",
			title: "Sitio completo",
			description: "Bio, fotos, fechas, sets y redes con identidad propia",
			backdrop: "/images/showcase/backdrop-design-site.webp",
			visual: (
				<DesktopShowcaseMockup
					src="/images/showcase/hndrxx-desktop.webp"
					alt="Sitio completo de Hndrxx en GigBlades"
					width={1440}
					height={900}
				/>
			),
		},
	],
	contrataciones: [
		{
			id: "formulario-booking",
			title: "Formulario de booking",
			description: "Recibí solicitudes de clubes y eventos directo en tu panel",
			backdrop: "/images/showcase/backdrop-bookings-form.webp",
			visual: (
				<DesktopShowcaseMockup
					src="/images/showcase/hndrxx-bookings.webp?v=2"
					alt="Formulario de contrataciones de Hndrxx en GigBlades"
					width={1280}
					height={800}
				/>
			),
		},
		{
			id: "agenda-y-sets",
			title: "Agenda y sets",
			description: "YouTube, SoundCloud y próximas presentaciones en orden",
			backdrop: "/images/showcase/backdrop-bookings-sets.webp",
			visual: (
				<DesktopShowcaseMockup
					src="/images/showcase/hndrxx-sets.webp?v=2"
					alt="Sección de sets de YouTube y SoundCloud de Hndrxx"
					width={1280}
					height={800}
				/>
			),
		},
	],
	crece: [
		{
			id: "panel-sin-codigo",
			title: "Panel sin código",
			description: "Cambiá tema, fotos WebP y enlaces en segundos",
			backdrop: "/images/showcase/backdrop-grow-panel.webp",
			visual: <MiniPanelCard />,
		},
		{
			id: "dominio-propio",
			title: "Dominio propio",
			description:
				"Conectá el dominio que comprés aparte con HTTPS automático",
			backdrop: "/images/showcase/backdrop-design-site.webp",
			visual: <DomainsCard />,
		},
	],
};

export function LandingOverview() {
	const prefersReducedMotion = useReducedMotion();
	const [activeTab, setActiveTab] = useState<OverviewTabId>("disena");

	const activeCards = CARDS_BY_TAB[activeTab];

	return (
		<section
			id="resumen"
			className="mx-auto max-w-[1128px] scroll-mt-16 px-5 py-20 sm:px-6 md:py-28"
		>
			{/* Centered header */}
			<div className="mx-auto flex max-w-[680px] flex-col items-center text-center">
				<h2 className="paage-heading text-[32px] leading-[1.1] font-medium tracking-[-1.44px] text-balance text-[#1b1b18] md:text-[48px]">
					Todo lo que necesitás está aquí
				</h2>

				<p className="mx-auto mt-3 max-w-[540px] text-[18px] leading-[28px] text-[#1b1b18]">
					Diseñá tu sitio, recibí bookings y gestioná tu contenido desde un
					solo panel.
				</p>

				{/* Interactive 3-tab switcher */}
				<div
					role="tablist"
					aria-label="Secciones del resumen de GigBlades"
					className="mt-8 flex flex-nowrap items-center justify-center gap-1.5 sm:gap-2"
				>
					{OVERVIEW_TABS.map((tab) => {
						const isActive = tab.id === activeTab;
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
									"inline-flex shrink-0 cursor-pointer touch-manipulation items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-[12px] font-medium transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f9f9f8] sm:gap-2 sm:px-[10px] sm:py-[8px] sm:text-sm",
									isActive
										? "border border-[#d8d8d8] bg-white text-[#1b1b18] shadow-[0px_2px_1px_0px_rgba(0,0,0,0.05)]"
										: "border border-transparent text-[#1b1b18] hover:bg-[#f1f0ed]",
								)}
							>
								<span
									className={cn(
										"flex size-5 items-center justify-center rounded-[5px]",
										tab.iconBoxClassName,
									)}
								>
									{tab.icon}
								</span>
								<span>{tab.label}</span>
							</button>
						);
					})}
				</div>
			</div>

			{/* 2-column showcase card grid */}
			<AnimatePresence mode="wait" initial={false}>
				<motion.div
					key={activeTab}
					id={`overview-panel-${activeTab}`}
					role="tabpanel"
					aria-labelledby={`overview-tab-${activeTab}`}
					initial={
						prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
					}
					animate={{ opacity: 1, y: 0 }}
					exit={
						prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
					}
					transition={
						prefersReducedMotion
							? { duration: 0 }
							: { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
					}
					className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2"
				>
					{activeCards.map((card) => (
						<article
							key={card.id}
							className="group rounded-[16px] border border-[#eeeeec] bg-white p-3 transition-[box-shadow,border-color] duration-200 hover:border-[#d8d8d8] hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)]"
						>
							<div className="relative aspect-[554/400] overflow-hidden rounded-[12px] bg-[#f4f4f2]">
								<img
									src={card.backdrop}
									alt=""
									aria-hidden="true"
									loading="lazy"
									decoding="async"
									className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
								/>
								{card.visual}
							</div>

							<div className="flex items-end justify-between gap-4 px-2 pt-4 pb-1.5">
								<div className="min-w-0">
									<h3 className="text-[17px] leading-[1.3] font-medium tracking-[-0.015em] text-[#1b1b18]">
										{card.title}
									</h3>
									<p className="mt-1 text-[14px] leading-[1.45] text-[#706f6c]">
										{card.description}
									</p>
								</div>

								<AppLink
									href="/acceso"
									aria-label={`Explorar ${card.title}`}
									className="inline-flex h-8 w-8 shrink-0 touch-manipulation items-center justify-center rounded-[8px] bg-white text-[#1b1b18] ring-1 ring-[#e7e5e1] transition-[background-color,border-color,transform] duration-150 hover:bg-[#f5f4f1] hover:ring-[#d4d2cd] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] motion-reduce:active:scale-100"
								>
									<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
								</AppLink>
							</div>
						</article>
					))}
				</motion.div>
			</AnimatePresence>
		</section>
	);
}

export default LandingOverview;
