"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";

type StudioTopic = {
	id: "claro" | "oscuro" | "party" | "bookings" | "sets";
	label: string;
	headline: string;
	matchingCaptureIds: readonly string[];
};

const STUDIO_TOPICS: readonly StudioTopic[] = [
	{
		id: "claro",
		label: "Claro",
		headline: "Tema Claro listo para publicar",
		matchingCaptureIds: ["hndrxx-desktop", "nico-desktop"],
	},
	{
		id: "oscuro",
		label: "Oscuro",
		headline: "Tema Oscuro de alto contraste",
		matchingCaptureIds: ["nico-desktop", "nico-mobile"],
	},
	{
		id: "party",
		label: "Party",
		headline: "Tema Party con estética club",
		matchingCaptureIds: ["hndrxx-desktop", "kirian-desktop"],
	},
	{
		id: "bookings",
		label: "Bookings",
		headline: "Recibí bookings directo en tu panel",
		matchingCaptureIds: ["hndrxx-bookings"],
	},
	{
		id: "sets",
		label: "Sets",
		headline: "Mostrá tus sets y sesiones en vivo",
		matchingCaptureIds: ["hndrxx-sets"],
	},
] as const;

type OrbitCapture = {
	id: string;
	src: string;
	alt: string;
	label: string;
	desktopPositionClass: string;
	aspectClass: string;
};

const ORBIT_CAPTURES: readonly OrbitCapture[] = [
	{
		id: "hndrxx-desktop",
		src: "/images/showcase/hndrxx-desktop.webp",
		alt: "Captura de escritorio del sitio de Hndrxx",
		label: "Hndrxx / Party",
		desktopPositionClass:
			"md:top-5 md:left-5 lg:top-6 lg:left-8 md:w-[144px] lg:w-[196px]",
		aspectClass: "aspect-[16/10]",
	},
	{
		id: "nico-desktop",
		src: "/images/showcase/nico-desktop.webp",
		alt: "Captura de escritorio del sitio de Nico Rivas",
		label: "Nico Rivas / Oscuro",
		desktopPositionClass:
			"md:top-5 md:right-5 lg:top-6 lg:right-8 md:w-[144px] lg:w-[196px]",
		aspectClass: "aspect-[16/10]",
	},
	{
		id: "kirian-desktop",
		src: "/images/showcase/kirian-desktop.webp",
		alt: "Captura de escritorio del sitio de Kirian",
		label: "Kirian / Party",
		desktopPositionClass:
			"md:top-1/2 md:-translate-y-1/2 md:left-4 lg:left-7 md:w-[128px] lg:w-[172px]",
		aspectClass: "aspect-[16/10]",
	},
	{
		id: "hndrxx-sets",
		src: "/images/showcase/hndrxx-sets.webp",
		alt: "Sección de sets publicados en el sitio de Hndrxx",
		label: "Sets",
		desktopPositionClass:
			"md:top-1/2 md:-translate-y-1/2 md:right-4 lg:right-7 md:w-[128px] lg:w-[172px]",
		aspectClass: "aspect-[16/10]",
	},
	{
		id: "hndrxx-bookings",
		src: "/images/showcase/hndrxx-bookings.webp",
		alt: "Formulario de contrataciones en el sitio de Hndrxx",
		label: "Bookings",
		desktopPositionClass:
			"md:bottom-5 md:left-5 lg:bottom-6 lg:left-10 md:w-[138px] lg:w-[186px]",
		aspectClass: "aspect-[16/10]",
	},
	{
		id: "nico-mobile",
		src: "/images/showcase/nico-mobile.webp",
		alt: "Vista móvil del sitio de Nico Rivas",
		label: "Móvil",
		desktopPositionClass:
			"md:bottom-5 md:right-5 lg:bottom-6 lg:right-10 md:w-[116px] lg:w-[148px]",
		aspectClass: "aspect-[16/10]",
	},
] as const;

export function LandingStudioShowcase() {
	const prefersReducedMotion = useReducedMotion();
	const [activeIndex, setActiveIndex] = useState(0);
	const [isPaused, setIsPaused] = useState(false);

	useEffect(() => {
		if (prefersReducedMotion || isPaused) return;

		const intervalId = window.setInterval(() => {
			setActiveIndex((current) => (current + 1) % STUDIO_TOPICS.length);
		}, 3400);

		return () => window.clearInterval(intervalId);
	}, [prefersReducedMotion, isPaused]);

	const activeTopic = STUDIO_TOPICS[activeIndex] ?? STUDIO_TOPICS[0];

	return (
		<section
			id="panel"
			className="py-20 md:py-28 px-5 sm:px-6 max-w-[1128px] mx-auto scroll-mt-16"
		>
			<div className="max-w-[600px]">
				<div className="bg-[#e8f2ff] text-[#1a56d6] rounded-full px-3 py-1 text-[13px] font-medium inline-flex items-center gap-1.5">
					<SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
					<span>Panel DJ</span>
				</div>

				<h2 className="mt-4 text-[34px] sm:text-[42px] md:text-[48px] leading-[1.08] font-medium tracking-[-0.03em] text-[#1b1b18]">
					Tres temas listos, cero código
				</h2>

				<p className="mt-4 text-[16px] leading-[1.55] text-[#706f6c]">
					Elegís entre Claro, Oscuro o Party, cargás tus fotos, bio, fechas y
					sets, y publicás al instante. Hosting, SSL y optimización WebP
					incluidos.
				</p>
			</div>

			<div
				className="mt-12 relative overflow-hidden rounded-[22px] ring-1 ring-[#e7e5e1] min-h-[430px] sm:min-h-[480px] md:min-h-[520px] p-6 sm:p-10 flex flex-col items-center justify-center bg-[#f5f7ff]"
				onMouseEnter={() => setIsPaused(true)}
				onMouseLeave={() => setIsPaused(false)}
			>
				<img
					src="/images/showcase/backdrop-studio-orbit.webp"
					alt=""
					className="pointer-events-none absolute inset-0 h-full w-full object-cover"
				/>

				{/* Desktop orbital floating captures positioned strictly outside the center safe zone */}
				{ORBIT_CAPTURES.map((capture) => {
					const isHighlighted =
						activeTopic.matchingCaptureIds.includes(capture.id);

					return (
						<div
							key={capture.id}
							className={cn(
								"hidden md:block absolute z-[5] rounded-[10px] bg-white p-1 overflow-hidden ring-1 shadow-[0_14px_34px_rgba(0,0,0,0.12)] transition-[transform,box-shadow,opacity] duration-300 motion-reduce:transition-none",
								capture.desktopPositionClass,
								isHighlighted
									? "ring-[#1a56d6]/55 scale-[1.03] opacity-100 motion-reduce:scale-100"
									: "ring-black/10 opacity-90",
							)}
						>
							<div
								className={cn(
									"w-full overflow-hidden rounded-[7px] bg-[#141414]",
									capture.aspectClass,
								)}
							>
								<img
									src={capture.src}
									alt={capture.alt}
									loading="lazy"
									decoding="async"
									className="h-full w-full object-cover object-top"
								/>
							</div>
						</div>
					);
				})}

				{/* Center focus headline and topic switcher */}
				<div className="relative z-10 mx-auto flex max-w-[360px] lg:max-w-[440px] flex-col items-center text-center">
					<div className="min-h-[84px] sm:min-h-[104px] flex items-center justify-center">
						<AnimatePresence mode="wait" initial={false}>
							<motion.h3
								key={activeTopic.id}
								initial={
									prefersReducedMotion
										? { opacity: 1 }
										: { opacity: 0, y: 8 }
								}
								animate={{ opacity: 1, y: 0 }}
								exit={
									prefersReducedMotion
										? { opacity: 0 }
										: { opacity: 0, y: -8 }
								}
								transition={
									prefersReducedMotion
										? { duration: 0 }
										: { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
								}
								className="text-[34px] sm:text-[44px] leading-[1.08] font-medium tracking-[-0.03em] text-[#1b1b18]"
							>
								{activeTopic.headline}
							</motion.h3>
						</AnimatePresence>
					</div>

					<div
						role="tablist"
						aria-label="Secciones y temas disponibles en el panel"
						className="mt-5 flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-white/85 backdrop-blur-sm p-1.5 ring-1 ring-[#e7e5e1] shadow-[0_6px_20px_rgba(0,0,0,0.06)]"
					>
						{STUDIO_TOPICS.map((topic, index) => {
							const isActive = index === activeIndex;
							return (
								<button
									key={topic.id}
									type="button"
									role="tab"
									aria-selected={isActive}
									onClick={() => {
										setActiveIndex(index);
										setIsPaused(true);
									}}
									className={cn(
										"cursor-pointer touch-manipulation rounded-full px-3 py-1 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] motion-reduce:transition-none",
										isActive
											? "bg-[#1b1b18] text-white shadow-[0_1px_2px_rgba(0,0,0,0.14)]"
											: "text-[#575652] hover:bg-[#f1f0ed] hover:text-[#1b1b18]",
									)}
								>
									{topic.label}
								</button>
							);
						})}
					</div>
				</div>

				{/* Mobile 2x3 capture grid */}
				<div className="relative z-10 mt-8 grid w-full grid-cols-2 gap-3 md:hidden">
					{ORBIT_CAPTURES.map((capture) => {
						const isHighlighted =
							activeTopic.matchingCaptureIds.includes(capture.id);

						return (
							<div
								key={capture.id}
								className={cn(
									"overflow-hidden rounded-[10px] bg-white p-1 ring-1 shadow-[0_14px_34px_rgba(0,0,0,0.12)] transition-[box-shadow,opacity] duration-200 motion-reduce:transition-none",
									isHighlighted
										? "ring-[#1a56d6]/55 opacity-100"
										: "ring-black/10 opacity-95",
								)}
							>
								<div className="aspect-[16/10] w-full overflow-hidden rounded-[7px] bg-[#141414]">
									<img
										src={capture.src}
										alt={capture.alt}
										loading="lazy"
										decoding="async"
										className="h-full w-full object-cover object-top"
									/>
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}

export default LandingStudioShowcase;
