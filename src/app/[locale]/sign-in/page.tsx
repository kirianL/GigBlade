import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import SignInClient from "../../sign-in/sign-in-client";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<Metadata> {
	const { locale } = await params;
	if (!isLocale(locale)) return {};
	return {
		title: getDictionary(locale).seo.signInTitle,
		robots: { index: false, follow: false },
	};
}

export default async function LocalizedSignInPage({
	params,
}: {
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	if (!isLocale(locale)) {
		notFound();
	}

	return (
		<div className="min-h-dvh bg-[#f9f9f8] text-[#1b1b18] antialiased">
			<Suspense fallback={<main className="min-h-dvh bg-[#f9f9f8]" />}>
				<SignInClient locale={locale} />
			</Suspense>
		</div>
	);
}
