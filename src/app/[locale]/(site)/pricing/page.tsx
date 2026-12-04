import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/json-ld";
import PricingSections from "@/components/pricing-sections";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { faqPageSchema, organizationSchema, pageSeo, websiteSchema } from "@/lib/seo";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<Metadata> {
	const { locale } = await params;
	if (!isLocale(locale)) return {};
	const dict = getDictionary(locale);
	return pageSeo({
		title: dict.seo.pricingTitle,
		description: dict.seo.pricingDescription,
		path: "/pricing",
		locale,
	});
}

export default async function LocalizedPricingPage({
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
					faqPageSchema(locale),
				]}
			/>
			<PricingSections locale={locale} />
		</>
	);
}
