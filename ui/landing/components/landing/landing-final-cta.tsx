import { getDictionary } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/lib/i18n/locales";
import { GridBeamsBackdrop } from "../designs-here/grid-beams";
import { RimButtonLink } from "../designs-here/rim-button";

export function LandingFinalCta({
	locale = DEFAULT_LOCALE,
}: {
	locale?: Locale;
}) {
	const dict = getDictionary(locale).finalCta;

	return (
		<section className="relative isolate overflow-hidden bg-[#f9f9f8] px-5 py-24 text-center sm:px-6 md:py-32">
			<GridBeamsBackdrop className="-z-10 opacity-90" />

			<div className="relative z-10 mx-auto max-w-[760px]">
				<div
					aria-hidden="true"
					className="pointer-events-none absolute -inset-x-12 -inset-y-6 -z-10 rounded-full"
					style={{
						background:
							"radial-gradient(closest-side, #f9f9f8 52%, transparent)",
					}}
				/>

				<h2 className="paage-heading mx-auto max-w-[740px] text-[36px] leading-[1.06] font-medium tracking-[-1.83px] text-balance text-[#1b1b18] md:text-[61px] md:leading-[64px]">
					{dict.heading}
				</h2>

				<p className="mx-auto mt-4 max-w-[520px] text-[17px] leading-[27px] text-[#575652] text-pretty sm:text-[18px] sm:leading-[28px]">
					{dict.subtitle}
				</p>

				<div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-[16px]">
					<RimButtonLink
						href={localizePath(locale, "/acceso")}
						withArrow
						className="touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f9f9f8]"
					>
						{dict.primaryCta}
					</RimButtonLink>

					<RimButtonLink
						href={localizePath(locale, "/pricing")}
						white
						className="touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f9f9f8]"
					>
						{dict.secondaryCta}
					</RimButtonLink>
				</div>
			</div>
		</section>
	);
}

export default LandingFinalCta;
