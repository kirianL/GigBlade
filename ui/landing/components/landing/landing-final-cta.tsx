import { GridBeamsBackdrop } from "../designs-here/grid-beams";
import { RimButtonLink } from "../designs-here/rim-button";

export function LandingFinalCta() {
	return (
		<section className="relative isolate overflow-hidden py-24 md:py-32 px-5 sm:px-6 text-center bg-[#f9f9f8]">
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

				<h2 className="paage-heading text-[40px] leading-[40px] font-medium tracking-[-1.83px] text-[#1b1b18] md:text-[61px] md:leading-[64px] max-w-[740px] mx-auto">
					Publicá tu página de artista hoy
				</h2>

				<p className="mt-4 max-w-[480px] mx-auto text-[18px] leading-[28px] text-[#1b1b18]">
					US$ 120 para dejarla lista. US$ 30 al mes. El dominio lo comprás vos,
					aparte.
				</p>

				<div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-[16px]">
					<RimButtonLink
						href="/acceso"
						withArrow
						className="touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f9f9f8]"
					>
						Agendar reunión
					</RimButtonLink>

					<RimButtonLink
						href="/pricing"
						white
						className="touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f9f9f8]"
					>
						Ver precios
					</RimButtonLink>
				</div>
			</div>
		</section>
	);
}

export default LandingFinalCta;
