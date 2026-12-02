"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

const ROTATING_PHRASES = [
	"tener tu página de DJ",
	"recibir contrataciones",
	"mostrar tus sets y fechas",
	"conectar tu propio dominio",
] as const;

type ShowcaseArtist = {
	id: "hndrxx" | "nico" | "kirian";
	name: string;
	themeLabel: "Tema Party" | "Tema Oscuro";
	domain: string;
	href: string;
	screenshot: string;
	alt: string;
};

const SHOWCASE_ARTISTS: readonly ShowcaseArtist[] = [
	{
		id: "hndrxx",
		name: "Hndrxx",
		themeLabel: "Tema Party",
		domain: "itshndrxx.com",
		href: "https://itshndrxx.com",
		screenshot: "/images/showcase/hndrxx-desktop.webp",
		alt: "Vista de escritorio de la página oficial de Hndrxx en GigBlades",
	},
	{
		id: "nico",
		name: "Nico Rivas",
		themeLabel: "Tema Oscuro",
		domain: "cr.kirian.dev",
		href: "https://cr.kirian.dev",
		screenshot: "/images/showcase/nico-desktop.webp",
		alt: "Vista de escritorio de la página oficial de Nico Rivas en GigBlades",
	},
	{
		id: "kirian",
		name: "Kirian",
		themeLabel: "Tema Party",
		domain: "dj.kirian.dev",
		href: "https://dj.kirian.dev",
		screenshot: "/images/showcase/kirian-desktop.webp",
		alt: "Vista de escritorio de la página oficial de Kirian en GigBlades",
	},
] as const;

export function LandingHero() {
	const prefersReducedMotion = useReducedMotion();
	const [phraseIndex, setPhraseIndex] = useState(0);
	const [selectedArtistId, setSelectedArtistId] =
		useState<ShowcaseArtist["id"]>("hndrxx");

	useEffect(() => {
		if (prefersReducedMotion) return;

		const intervalId = window.setInterval(() => {
			setPhraseIndex((current) => (current + 1) % ROTATING_PHRASES.length);
		}, 3200);

		return () => window.clearInterval(intervalId);
	}, [prefersReducedMotion]);

	const activeArtist =
		SHOWCASE_ARTISTS.find((artist) => artist.id === selectedArtistId) ??
		SHOWCASE_ARTISTS[0];

	return (
		<section className="relative isolate overflow-hidden px-5 pt-28 pb-16 sm:px-6 sm:pt-32 md:pt-36 md:pb-24">
			{/* Soft luminous ambient radial glow dissolving smoothly into #f9f9f8 */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px] overflow-hidden"
			>
				<div
					className="absolute left-1/2 top-[-120px] h-[640px] w-[1120px] -translate-x-1/2 rounded-full blur-3xl"
					style={{
						background:
							"radial-gradient(ellipse 62% 52% at 50% 34%, rgba(91, 168, 255, 0.34) 0%, rgba(26, 86, 214, 0.16) 44%, rgba(249, 249, 248, 0) 76%)",
					}}
				/>
				<div
					className="absolute left-[56%] top-[60px] h-[480px] w-[760px] -translate-x-1/2 rounded-full blur-3xl"
					style={{
						background:
							"radial-gradient(ellipse 56% 52% at 52% 45%, rgba(129, 140, 248, 0.2) 0%, rgba(249, 249, 248, 0) 72%)",
					}}
				/>
				<div
					className="absolute inset-x-0 bottom-0 h-44"
					style={{
						background:
							"linear-gradient(to bottom, rgba(249, 249, 248, 0) 0%, #f9f9f8 100%)",
					}}
				/>
			</div>

			<div className="mx-auto max-w-[1096px]">
				{/* Centered top content */}
				<div className="mx-auto flex max-w-[820px] flex-col items-center text-center">
					<div className="inline-flex h-9 items-center gap-2 rounded-[40px] border border-[#e7e5e1] bg-white py-1.5 pr-3 pl-2 text-sm text-[#1b1b18]">
						<span className="flex items-center -space-x-1.5" aria-hidden="true">
							{SHOWCASE_ARTISTS.map((artist) => (
								<img
									key={artist.id}
									src={artist.screenshot}
									alt=""
									width={20}
									height={20}
									className="h-5 w-5 rounded-full object-cover ring-2 ring-white"
								/>
							))}
						</span>
						<span>Páginas en vivo para DJs en Costa Rica</span>
					</div>

					<h1 className="paage-heading mt-6 text-[40px] leading-[40px] font-medium tracking-[-1.83px] text-[#1b1b18] md:text-[61px] md:leading-[61px]">
						<span className="block">La forma más rápida de</span>
						<span className="relative mt-1 grid min-h-[2.12em] place-items-center sm:min-h-[1.12em]">
							<span className="sr-only">{ROTATING_PHRASES[0]}</span>
							<AnimatePresence mode="wait" initial={false}>
								<motion.span
									key={ROTATING_PHRASES[phraseIndex]}
									aria-hidden="true"
									initial={
										prefersReducedMotion
											? { opacity: 1 }
											: {
													opacity: 0,
													y: 8,
													filter: "blur(16px)",
													backgroundPositionX: "100%",
												}
									}
									animate={
										prefersReducedMotion
											? { opacity: 1 }
											: {
													opacity: 1,
													y: 0,
													filter: "blur(0px)",
													backgroundPositionX: "0%",
												}
									}
									exit={
										prefersReducedMotion
											? { opacity: 0 }
											: { opacity: 0, y: -8, filter: "blur(16px)" }
									}
									transition={
										prefersReducedMotion
											? { duration: 0 }
											: {
													duration: 0.75,
													ease: [0.22, 1, 0.36, 1],
													backgroundPositionX: { duration: 1.15, ease: [0.22, 1, 0.36, 1] },
												}
									}
									style={
										prefersReducedMotion
											? undefined
											: {
													top: "-0.15em",
													bottom: "-0.15em",
													paddingTop: "0.15em",
													paddingBottom: "0.15em",
													backgroundImage:
														"linear-gradient(90deg in oklch, #1B1B18 0%, #1B1B18 38%, #c99eff 42%, #c99eff 58%, #1B1B18 62%, #1B1B18 100%)",
													backgroundSize: "400% 100%",
													backgroundRepeat: "no-repeat",
													WebkitBackgroundClip: "text",
													backgroundClip: "text",
													color: "transparent",
												}
									}
									className="col-start-1 row-start-1 block"
								>
									{ROTATING_PHRASES[phraseIndex]}
								</motion.span>
							</AnimatePresence>
						</span>
					</h1>

					<p className="mx-auto mt-5 max-w-[480px] text-[18px] leading-[28px] text-[#1b1b18]">
						Tu página oficial, bookings y panel en un solo lugar. US$ 120 para
						dejarla lista y US$ 30 al mes.
					</p>

					<div className="mt-7 text-[16px]">
						<Link
							href="/acceso"
							className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#2f3037] bg-[linear-gradient(180deg,rgba(255,255,255,0.25)_0%,rgba(255,255,255,0)_100%),linear-gradient(90deg,#1b1b18_0%,#1b1b18_100%)] bg-clip-padding px-3.5 text-sm font-medium whitespace-nowrap text-[#f9f9f8] shadow-[0px_2px_3px_rgba(34,42,53,0.2),inset_0px_1px_1px_rgba(255,255,255,0.03)] transition-all select-none hover:opacity-90 active:translate-y-px touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f9f9f8]"
						>
							<span>Creá tu página</span>
							<ArrowUpRight className="size-4" aria-hidden="true" />
						</Link>
					</div>
				</div>

				{/* Floating showcase browser / builder frame */}
				<div className="mx-auto mt-12 max-w-[1096px] rounded-[22px] bg-white p-2 ring-1 ring-[#e7e5e1] shadow-[0_24px_60px_-12px_rgba(27,27,24,0.14)] sm:mt-14 sm:p-2.5">
					<div className="overflow-hidden rounded-[14px] ring-1 ring-[#eeeeec]">
						{/* Top toolbar */}
						<div className="flex flex-wrap items-center justify-between gap-2 rounded-t-[14px] border-b border-[#eeeeec] bg-[#fafaf9] px-3 py-2.5 sm:px-4">
							<div
								role="tablist"
								aria-label="Ejemplos de sitios en vivo"
								className="flex flex-wrap items-center gap-1.5"
							>
								{SHOWCASE_ARTISTS.map((artist) => {
									const isActive = artist.id === activeArtist.id;
									return (
										<button
											key={artist.id}
											type="button"
											role="tab"
											aria-selected={isActive}
											aria-controls={`hero-showcase-panel-${artist.id}`}
											onClick={() => setSelectedArtistId(artist.id)}
											className={cn(
												"inline-flex cursor-pointer touch-manipulation items-center gap-2 rounded-full px-2.5 py-1 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6]",
												isActive
													? "bg-white text-[#1b1b18] ring-1 ring-[#e2e0dc] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
													: "text-[#706f6c] hover:bg-[#f1f0ed] hover:text-[#1b1b18]",
											)}
										>
											<img
												src={artist.screenshot}
												alt=""
												width={18}
												height={18}
												className="h-[18px] w-[18px] rounded-full object-cover ring-1 ring-black/10"
											/>
											<span>{artist.name}</span>
											<span
												className={cn(
													"hidden rounded-full px-2 py-0.5 text-[11px] font-medium sm:inline-flex",
													isActive
														? "bg-[#f3f2ef] text-[#575652]"
														: "bg-transparent text-[#8b8984]",
												)}
											>
												{artist.themeLabel}
											</span>
										</button>
									);
								})}
							</div>

							<div className="flex items-center gap-2">
								<span className="inline-flex items-center gap-1 rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] px-2.5 py-0.5 text-[12px] font-medium text-[#0081f1]">
									<Check
										className="h-3.5 w-3.5 stroke-[2.25]"
										aria-hidden="true"
									/>
									<span>Publicado</span>
								</span>

								<a
									href={activeArtist.href}
									target="_blank"
									rel="noopener noreferrer"
									className="inline-flex touch-manipulation items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[12px] font-medium text-[#1b1b18] ring-1 ring-[#e7e5e1] transition-[background-color,border-color,color] duration-150 hover:bg-[#f5f4f1] hover:ring-[#d6d4cf] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6]"
								>
									<span>{activeArtist.domain}</span>
									<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
								</a>
							</div>
						</div>

						{/* Inner image stage */}
						<div
							id={`hero-showcase-panel-${activeArtist.id}`}
							role="tabpanel"
							aria-label={`Vista previa de ${activeArtist.name}`}
							className="relative aspect-[16/10] overflow-hidden rounded-b-[14px] bg-[#111]"
						>
							{SHOWCASE_ARTISTS.map((artist) => {
								const isActive = artist.id === activeArtist.id;
								return (
									<motion.div
										key={artist.id}
										initial={false}
										animate={{
											opacity: isActive ? 1 : 0,
											scale:
												prefersReducedMotion || isActive ? 1 : 1.012,
										}}
										transition={
											prefersReducedMotion
												? { duration: 0 }
												: { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
										}
										aria-hidden={!isActive}
										className={cn(
											"absolute inset-0",
											isActive ? "z-10" : "pointer-events-none z-0",
										)}
									>
										<img
											src={artist.screenshot}
											alt={artist.alt}
											width={1440}
											height={900}
											loading={artist.id === "hndrxx" ? "eager" : "lazy"}
											decoding="async"
											className="h-full w-full object-cover object-top"
										/>
									</motion.div>
								);
							})}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export default LandingHero;
