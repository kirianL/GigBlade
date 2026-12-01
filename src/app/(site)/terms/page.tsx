import Footer from "@/components/footer";
import { pageSeo } from "@/lib/seo";
import { TERMS_EFFECTIVE_DATE, termsSections } from "@/lib/termsContent";
import { cn } from "@/lib/utils";

export const metadata = pageSeo({
	title: "Terms of Service",
	description:
		"Términos de GigBlades para el uso de la página de DJ y el dominio.",
	path: "/terms",
});

export default function TermsOfService() {
	return (
		<div className="min-h-dvh w-full bg-[#f9f9f8] text-[#1b1b18]">
			<article className="mx-auto w-full max-w-[820px] px-5 pt-28 pb-20 sm:px-6">
				<p className="text-[12px] font-semibold tracking-[0.14em] text-[#1a56d6] uppercase">
					Legal
				</p>
				<h1 className="mt-3 text-[34px] leading-[1.03] font-semibold tracking-[-0.04em] text-[#1b1b18] sm:text-[44px]">
					Terms of Service
				</h1>
				<p className="mt-3 text-[14px] leading-[1.6] text-[#706f6c]">
					GigBlades, Effective Date: {TERMS_EFFECTIVE_DATE}
				</p>

				<div className="mt-8 h-px w-full bg-[#e7e5e1]" aria-hidden="true" />

				<div className="mt-8 flex flex-col gap-8">
					{termsSections.map((term) => (
						<section key={term.title}>
							<h2 className="text-[19px] leading-[1.3] font-semibold tracking-[-0.02em] text-[#1b1b18]">
								{term.title}
							</h2>
							<p
								className={cn(
									"mt-2.5 text-[15px] leading-[1.7] text-[#52524e]",
									term.isUppercase && "tracking-[0.01em] uppercase",
								)}
							>
								{term.content}
							</p>
						</section>
					))}
				</div>
			</article>
			<Footer />
		</div>
	);
}
