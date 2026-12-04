import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AccesoForm from "@/components/acceso-form";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { pageSeo } from "@/lib/seo";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<Metadata> {
	const { locale } = await params;
	if (!isLocale(locale)) return {};
	const dict = getDictionary(locale);
	return pageSeo({
		title: dict.seo.accesoTitle,
		description: dict.seo.accesoDescription,
		path: "/acceso",
		locale,
	});
}

export default async function LocalizedAccesoPage({
	params,
	searchParams,
}: {
	params: Promise<{ locale: string }>;
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
	const { locale } = await params;
	if (!isLocale(locale)) {
		notFound();
	}

	const query = await searchParams;
	const hasOrder = Boolean(query.order || query.returnData);
	const initialVerifying =
		query.polar === "return" ||
		(hasOrder &&
			("code" in query ||
				"OrderHash" in query ||
				"tilopay-transaction" in query ||
				"tpt" in query));

	return (
		<div className="min-h-dvh overflow-x-clip bg-[#f9f9f8] text-[#1b1b18]">
			<AccesoForm locale={locale} initialVerifying={initialVerifying} />
		</div>
	);
}
