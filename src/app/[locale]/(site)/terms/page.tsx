import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Footer from "@/components/footer";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { pageSeo } from "@/lib/seo";
import { getTermsSections } from "@/lib/termsContent";
import { cn } from "@/lib/utils";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<Metadata> {
	const { locale } = await params;
	if (!isLocale(locale)) return {};
	const dict = getDictionary(locale);
	return pageSeo({
		title: dict.seo.termsTitle,
		description: dict.seo.termsDescription,
		path: "/terms",
		locale,
	});
}

export default async function LocalizedTermsPage({
	params,
}: {
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	if (!isLocale(locale)) {
		notFound();
	}
	const dict = getDictionary(locale).legal;
	const sections = getTermsSections(locale);

	return (
		<div className="min-h-dvh w-full bg-[#f9f9f8] text-[#1b1b18]">
			<article className="mx-auto w-full max-w-[820px] px-5 pt-28 pb-20 sm:px-6">
				<p className="text-[12px] font-semibold tracking-[0.14em] text-[#1a56d6] uppercase">
					{dict.eyebrow}
				</p>
				<h1 className="paage-heading mt-3 text-[34px] leading-[1.03] font-semibold tracking-[-0.04em] text-[#1b1b18] sm:text-[44px]">
					{dict.termsTitle}
				</h1>
				<p className="mt-3 text-[14px] leading-[1.6] text-[#706f6c]">
					{dict.effectivePrefix} {dict.effectiveDateTerms}
				</p>

				<div className="mt-8 h-px w-full bg-[#e7e5e1]" aria-hidden="true" />

				<div className="mt-8 flex flex-col gap-8">
					{sections.map((term) => (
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
			<Footer locale={locale} />
		</div>
	);
}
