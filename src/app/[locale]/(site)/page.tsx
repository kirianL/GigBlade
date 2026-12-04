import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Footer from "@/components/footer";
import JsonLd from "@/components/json-ld";
import LandingAnalyticsSplit from "@/components/landing/landing-analytics-split";
import LandingCommunityDark from "@/components/landing/landing-community-dark";
import LandingFinalCta from "@/components/landing/landing-final-cta";
import LandingHero from "@/components/landing/landing-hero";
import LandingOverview from "@/components/landing/landing-overview";
import LandingPlanGrid from "@/components/landing/landing-plan-grid";
import LandingStudioShowcase from "@/components/landing/landing-studio-showcase";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import {
	faqPageSchema,
	organizationSchema,
	pageSeo,
	softwareApplicationSchema,
	websiteSchema,
} from "@/lib/seo";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<Metadata> {
	const { locale } = await params;
	if (!isLocale(locale)) return {};
	const dict = getDictionary(locale);
	return {
		...pageSeo({
			title: dict.seo.homeTitle,
			description: dict.seo.homeDescription,
			path: "/",
			locale,
		}),
		title: { absolute: dict.seo.homeTitle },
		keywords: dict.seo.homeKeywords,
	};
}

export default async function LocalizedHomePage({
	params,
}: {
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	if (!isLocale(locale)) {
		notFound();
	}

	return (
		<>
			<JsonLd
				data={[
					organizationSchema(locale),
					websiteSchema(locale),
					softwareApplicationSchema(locale),
					faqPageSchema(locale),
				]}
			/>
			<LandingHero locale={locale} />
			<LandingOverview locale={locale} />
			<LandingStudioShowcase locale={locale} />
			<LandingAnalyticsSplit locale={locale} />
			<LandingPlanGrid locale={locale} />
			<LandingCommunityDark locale={locale} />
			<LandingFinalCta locale={locale} />
			<Footer locale={locale} />
		</>
	);
}
