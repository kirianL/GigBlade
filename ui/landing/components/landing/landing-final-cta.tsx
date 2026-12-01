import AppLink from "@/components/app-link";

export function LandingFinalCta() {
	return (
		<section className="py-24 md:py-32 px-5 sm:px-6 text-center bg-[#f9f9f8]">
			<h2 className="text-[40px] sm:text-[52px] md:text-[61px] leading-[1.04] font-medium tracking-[-0.035em] text-[#1b1b18] max-w-[740px] mx-auto">
				Publicá tu página de DJ hoy
			</h2>

			<p className="mt-4 max-w-[480px] mx-auto text-[16px] sm:text-[17px] leading-[1.55] text-[#706f6c]">
				US$ 120 para dejarla lista. US$ 30 al mes. El dominio lo comprás vos,
				aparte.
			</p>

			<div className="mt-8 flex flex-wrap items-center justify-center gap-3">
				<AppLink
					href="/acceso"
					className="inline-flex touch-manipulation items-center justify-center rounded-[10px] bg-[#1b1b18] px-5 py-2.5 text-[15px] font-medium text-[#fdfdfc] shadow-[0_1px_2px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.18)] transition-[background-color,transform] duration-150 hover:bg-[#2c2c28] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f9f9f8] motion-reduce:transition-none motion-reduce:active:scale-100"
				>
					Agendar reunión
				</AppLink>

				<AppLink
					href="/pricing"
					className="inline-flex touch-manipulation items-center justify-center rounded-[10px] bg-white px-5 py-2.5 text-[15px] font-medium text-[#1b1b18] ring-1 ring-[#e7e5e1] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[background-color,transform] duration-150 hover:bg-[#f4f4f1] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f9f9f8] motion-reduce:transition-none motion-reduce:active:scale-100"
				>
					Ver precios
				</AppLink>
			</div>
		</section>
	);
}

export default LandingFinalCta;
