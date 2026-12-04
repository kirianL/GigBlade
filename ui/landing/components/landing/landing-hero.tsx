"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { GbButtonLink } from "@/components/ui/gb-button";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/lib/i18n/locales";

export function LandingHero({
	locale = DEFAULT_LOCALE,
}: {
	locale?: Locale;
}) {
	const prefersReducedMotion = useReducedMotion();
	const dict = getDictionary(locale).hero;
	const [phraseIndex, setPhraseIndex] = useState(0);

	useEffect(() => {
		if (prefersReducedMotion) return;

		const intervalId = window.setInterval(() => {
			setPhraseIndex((current) => (current + 1) % dict.rotatingPhrases.length);
		}, 4200);

		return () => window.clearInterval(intervalId);
	}, [prefersReducedMotion, dict.rotatingPhrases.length]);

	const activePhrase =
		dict.rotatingPhrases[phraseIndex % dict.rotatingPhrases.length] ??
		dict.rotatingPhrases[0];

	return (
		<section className="relative isolate overflow-hidden px-5 pt-28 pb-16 sm:px-6 sm:pt-32 md:pt-36 md:pb-24">
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[740px] overflow-hidden"
			>
				<div
					className="absolute left-1/2 top-[-120px] h-[620px] w-[1120px] -translate-x-1/2 rounded-full"
					style={{
						background:
							"radial-gradient(ellipse 62% 52% at 50% 34%, rgba(91, 168, 255, 0.34) 0%, rgba(26, 86, 214, 0.16) 44%, rgba(249, 249, 248, 0) 76%)",
					}}
				/>
				<div
					className="absolute left-[56%] top-[60px] h-[480px] w-[760px] -translate-x-1/2 rounded-full"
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
				<div className="mx-auto flex max-w-[820px] flex-col items-center text-center">
					<h1 className="paage-heading max-w-full text-[30px] leading-[1.08] font-medium tracking-[-0.03em] text-balance text-[#1b1b18] sm:text-[44px] md:text-[61px] md:leading-[62px] md:tracking-[-1.83px]">
						{dict.headingPrefix} <br />
						<span
							aria-live="polite"
							className="relative inline-block max-w-full whitespace-nowrap align-top"
						>
							<span className="opacity-0">{activePhrase}</span>
							<AnimatePresence initial={false}>
								<motion.span
									key={activePhrase}
									data-word={activePhrase}
									aria-hidden="true"
									initial={
										prefersReducedMotion
											? { opacity: 1 }
											: {
													opacity: 0,
													y: 6,
													filter: "blur(4px)",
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
											: { opacity: 0, y: -5, filter: "blur(4px)" }
									}
									transition={
										prefersReducedMotion
											? { duration: 0 }
											: {
													duration: 0.45,
													ease: [0.22, 1, 0.36, 1],
													backgroundPositionX: {
														duration: 1.4,
														ease: [0.22, 1, 0.36, 1],
													},
												}
									}
									style={
										prefersReducedMotion
											? undefined
											: {
													top: "-0.3em",
													bottom: "-0.3em",
													paddingTop: "0.3em",
													paddingBottom: "0.3em",
													backgroundImage:
														"linear-gradient(90deg in oklch, #1B1B18 0%, #1B1B18 38%, #0081f1 46%, #7ebaff 54%, #1B1B18 62%, #1B1B18 100%)",
													backgroundSize: "400% 100%",
													backgroundRepeat: "no-repeat",
												}
									}
									className="pointer-events-none absolute inset-0 bg-clip-text text-center text-transparent before:content-[attr(data-word)]"
								/>
							</AnimatePresence>
						</span>
					</h1>

					<p className="mx-auto mt-5 max-w-[520px] text-[17px] leading-[27px] text-[#575652] text-pretty sm:text-[18px] sm:leading-[28px]">
						{dict.subtitle}
					</p>

					<div className="mt-7">
						<GbButtonLink
							href={localizePath(locale, "/acceso")}
							variant="primary"
							size="lg"
							trailingArrow
						>
							{dict.cta}
						</GbButtonLink>
					</div>
				</div>

				<div className="mx-auto mt-12 max-w-[1096px] rounded-[22px] bg-white p-2 ring-1 ring-[#e7e5e1] shadow-[0_24px_60px_-12px_rgba(27,27,24,0.14)] sm:mt-14 sm:p-2.5">
					<div className="overflow-hidden rounded-[14px] ring-1 ring-[#eeeeec]">
						<div
							aria-label={dict.previewAriaLabel}
							className="relative aspect-[16/10] overflow-hidden rounded-[14px] bg-[#111]"
						>
							<img
								src="/images/showcase/hndrxx-desktop.webp"
								alt={dict.previewAlt}
								width={1440}
								height={900}
								loading="eager"
								fetchPriority="high"
								decoding="async"
								className="h-full w-full object-cover object-top"
							/>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export default LandingHero;
