"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { getDictionary, type StudioTopicId } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";

const TOPIC_CAPTURES: Record<StudioTopicId, readonly string[]> = {
	color: ["hndrxx-desktop", "nico-desktop"],
	bio: ["nico-desktop", "nico-mobile"],
	fechas: ["hndrxx-desktop", "hndrxx-sets"],
	bookings: ["hndrxx-bookings"],
	musica: ["hndrxx-sets"],
};

type OrbitCapture = {
	id: string;
	src: string;
	desktopPositionClass: string;
	aspectClass: string;
};

const ORBIT_CAPTURES: readonly OrbitCapture[] = [
	{
		id: "hndrxx-desktop",
		src: "/images/showcase/hndrxx-desktop.webp",
		desktopPositionClass:
			"md:top-5 md:left-5 lg:top-6 lg:left-8 md:w-[144px] lg:w-[196px]",
		aspectClass: "aspect-[16/10]",
	},
	{
		id: "nico-desktop",
		src: "/images/showcase/nico-desktop.webp",
		desktopPositionClass:
			"md:top-5 md:right-5 lg:top-6 lg:right-8 md:w-[144px] lg:w-[196px]",
		aspectClass: "aspect-[16/10]",
	},
	{
		id: "hndrxx-sets-orbit",
		src: "/images/showcase/hndrxx-sets.webp",
		desktopPositionClass:
			"md:top-1/2 md:-translate-y-1/2 md:left-4 lg:left-7 md:w-[128px] lg:w-[172px]",
		aspectClass: "aspect-[16/10]",
	},
	{
		id: "hndrxx-sets",
		src: "/images/showcase/hndrxx-sets.webp",
		desktopPositionClass:
			"md:top-1/2 md:-translate-y-1/2 md:right-4 lg:right-7 md:w-[128px] lg:w-[172px]",
		aspectClass: "aspect-[16/10]",
	},
	{
		id: "hndrxx-bookings",
		src: "/images/showcase/hndrxx-bookings.webp",
		desktopPositionClass:
			"md:bottom-5 md:left-5 lg:bottom-6 lg:left-10 md:w-[138px] lg:w-[186px]",
		aspectClass: "aspect-[16/10]",
	},
	{
		id: "nico-mobile",
		src: "/images/showcase/nico-mobile.webp",
		desktopPositionClass:
			"md:bottom-5 md:right-5 lg:bottom-6 lg:right-10 md:w-[116px] lg:w-[148px]",
		aspectClass: "aspect-[16/10]",
	},
] as const;

export function LandingStudioShowcase({
	locale = DEFAULT_LOCALE,
}: {
	locale?: Locale;
}) {
	const prefersReducedMotion = useReducedMotion();
	const dict = getDictionary(locale).studio;
	const [activeIndex, setActiveIndex] = useState(0);
	const [isPaused, setIsPaused] = useState(false);

	useEffect(() => {
		if (prefersReducedMotion || isPaused) return;

		const intervalId = window.setInterval(() => {
			setActiveIndex((current) => (current + 1) % dict.topics.length);
		}, 3400);

		return () => window.clearInterval(intervalId);
	}, [prefersReducedMotion, isPaused, dict.topics.length]);

	const activeTopic = dict.topics[activeIndex] ?? dict.topics[0];
	const matchingCaptureIds = TOPIC_CAPTURES[activeTopic.id] ?? [];

	return (
		<section
			id="panel"
			className="mx-auto max-w-[1128px] scroll-mt-18 px-5 py-20 sm:px-6 md:py-28"
		>
			<div className="max-w-[600px]">
				<h2 className="paage-heading text-[32px] leading-[1.1] font-medium tracking-[-1.44px] text-balance text-[#1b1b18] md:text-[48px]">
					{dict.heading}
				</h2>

				<p className="mt-4 text-[17px] leading-[27px] text-[#575652] text-pretty sm:text-[18px] sm:leading-[28px]">
					{dict.subtitle}
				</p>
			</div>

			<div
				className="relative mt-12 flex min-h-[430px] flex-col items-center justify-center overflow-hidden rounded-[20px] border border-[#e7e5e1] bg-[#f5f7ff] p-4 sm:min-h-[480px] sm:p-10 md:min-h-[520px]"
				onMouseEnter={() => setIsPaused(true)}
				onMouseLeave={() => setIsPaused(false)}
			>
				<img
					src="/images/showcase/backdrop-studio-orbit.webp"
					alt=""
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 h-full w-full object-cover"
				/>

				{/* Desktop orbital floating captures positioned strictly outside the center safe zone */}
				{ORBIT_CAPTURES.map((capture) => {
					const isHighlighted = matchingCaptureIds.includes(capture.id);

					return (
						<div
							key={capture.id}
							className={cn(
								"absolute z-[5] hidden overflow-hidden rounded-[10px] bg-white p-1 shadow-[0_10px_24px_rgba(0,0,0,0.10)] ring-1 transform-gpu transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none md:block",
								capture.desktopPositionClass,
								isHighlighted
									? "scale-[1.03] opacity-100 ring-[#1a56d6]/55 motion-reduce:scale-100"
									: "opacity-90 ring-black/10",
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
									alt={dict.orbitAlts[capture.id] ?? ""}
									loading="lazy"
									decoding="async"
									className="h-full w-full object-cover object-top"
								/>
							</div>
						</div>
					);
				})}

				{/* Center focus headline and topic switcher */}
				<div className="relative z-10 mx-auto flex w-full min-w-0 max-w-[360px] flex-col items-center text-center lg:max-w-[440px]">
					<div className="flex min-h-[84px] w-full min-w-0 items-center justify-center px-1 sm:min-h-[104px]">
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
								className="paage-heading text-[28px] leading-[1.08] font-medium tracking-[-0.03em] text-balance text-[#1b1b18] sm:text-[42px]"
							>
								{activeTopic.headline}
							</motion.h3>
						</AnimatePresence>
					</div>

					<div
						role="tablist"
						aria-label={dict.tablistLabel}
						className="mt-5 inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-[12px] bg-[#f4f3ef] p-1 text-[12px] shadow-[0_6px_20px_rgba(0,0,0,0.06)] ring-1 ring-[#e7e5e1] [scrollbar-width:none] sm:text-[14px] [&::-webkit-scrollbar]:hidden"
					>
						{dict.topics.map((topic, idx) => {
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
										"relative z-10 cursor-pointer touch-manipulation whitespace-nowrap rounded-[8px] px-3 py-1.5 font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6]",
										active
											? "text-[#1b1b18]"
											: "text-[#706f6c] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]",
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
						const isHighlighted = matchingCaptureIds.includes(capture.id);

						return (
							<div
								key={capture.id}
								className={cn(
									"overflow-hidden rounded-[10px] bg-white p-1 shadow-[0_14px_34px_rgba(0,0,0,0.12)] ring-1 transition-[box-shadow,opacity] duration-200 motion-reduce:transition-none",
									isHighlighted
										? "opacity-100 ring-[#1a56d6]/55"
										: "opacity-95 ring-black/10",
								)}
							>
								<div className="aspect-[16/10] w-full overflow-hidden rounded-[7px] bg-[#141414]">
									<img
										src={capture.src}
										alt={dict.orbitAlts[capture.id] ?? ""}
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
