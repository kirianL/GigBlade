"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SlidersHorizontal } from "lucide-react";
import { SegmentedControl } from "../designs-here/segmented-control";
import { cn } from "@/lib/cn";

type StudioTopic = {
	id:
		| "claro"
		| "oscuro"
		| "party"
		| "bookings"
		| "sets"
		| "color"
		| "bio"
		| "fechas"
		| "musica";
	label: string;
	headline: string;
	matchingCaptureIds: readonly string[];
};

const STUDIO_TOPICS: readonly StudioTopic[] = [
	{
		id: "color",
		label: "Color",
		headline: "Elegí tu color y estilo al instante",
		matchingCaptureIds: ["hndrxx-desktop", "nico-desktop"],
	},
	{
		id: "bio",
		label: "Bio",
		headline: "Tu bio y fotos en alta calidad",
		matchingCaptureIds: ["nico-desktop", "nico-mobile"],
	},
	{
		id: "fechas",
		label: "Fechas",
		headline: "Agenda de shows siempre al día",
		matchingCaptureIds: ["hndrxx-desktop", "hndrxx-sets"],
	},
	{
		id: "bookings",
		label: "Bookings",
		headline: "Recibí bookings directo en tu panel",
		matchingCaptureIds: ["hndrxx-bookings"],
	},
	{
		id: "musica",
		label: "Música",
		headline: "Mostrá tus lanzamientos y sesiones",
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
		id: "hndrxx-sets-orbit",
		src: "/images/showcase/hndrxx-sets.webp",
		alt: "Captura de escritorio de la sección de música de Hndrxx",
		label: "Hndrxx / Música",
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
				<h2 className="paage-heading text-[32px] leading-[1.1] font-medium tracking-[-1.44px] text-[#1b1b18] md:text-[48px]">
					Tu color, tu estilo, cero código
				</h2>

				<p className="mt-4 text-[18px] leading-[28px] text-[#1b1b18]/85">
					Elegís tu color principal, cargás tus fotos, bio, fechas y música, y
					publicás al instante. Hosting, SSL y optimización WebP incluidos.
				</p>
			</div>

			<div
				className="mt-12 relative overflow-hidden rounded-[20px] border border-[#e7e5e1] min-h-[430px] sm:min-h-[480px] md:min-h-[520px] p-4 sm:p-10 flex flex-col items-center justify-center bg-[#f5f7ff]"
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
								"hidden md:block absolute z-[5] rounded-[10px] bg-white p-1 overflow-hidden ring-1 shadow-[0_10px_24px_rgba(0,0,0,0.10)] will-change-transform transform-gpu transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none",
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
									src={`${capture.src}?v=2`}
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
				<div className="relative z-10 mx-auto flex w-full min-w-0 max-w-[360px] lg:max-w-[440px] flex-col items-center text-center">
					<div className="flex w-full min-w-0 min-h-[84px] sm:min-h-[104px] items-center justify-center px-1">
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
										: { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
								}
								className="paage-heading text-[28px] sm:text-[42px] leading-[1.08] font-medium tracking-[-0.03em] text-[#1b1b18] text-balance"
							>
								{activeTopic.headline}
							</motion.h3>
						</AnimatePresence>
					</div>

					<div
						role="tablist"
						aria-label="Secciones disponibles en el panel"
						className="mt-5 inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-[12px] bg-[#f4f3ef] p-1 text-[12px] ring-1 ring-[#e7e5e1] shadow-[0_6px_20px_rgba(0,0,0,0.06)] sm:text-[14px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
					>
						{STUDIO_TOPICS.map((topic, idx) => {
							const active = topic.id === activeTopic.id;
							return (
								<button
									key={topic.id}
									type="button"
									role="tab"
									aria-selected={active}
									onClick={() => {
										setActiveIndex(idx);
										setIsPaused(true);
									}}
									className={cn(
										"relative z-10 cursor-pointer touch-manipulation whitespace-nowrap rounded-[8px] px-3 py-1.5 font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6]",
										active
											? "text-[#1b1b18]"
											: "text-[#706f6c] hover:text-[#1b1b18]",
									)}
								>
									{active && (
										<motion.span
											layoutId="studio-topic-pill"
											transition={
												prefersReducedMotion
													? { duration: 0 }
													: {
															type: "spring",
															stiffness: 420,
															damping: 34,
															mass: 0.8,
														}
											}
											className="absolute inset-0 -z-10 rounded-[8px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-black/5"
										/>
									)}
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
