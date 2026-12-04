import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE } from "@/lib/i18n/locales";
import SignInClient from "./sign-in-client";

export const metadata: Metadata = {
	title: "Iniciar sesión",
	robots: { index: false, follow: false },
};

export default async function SignInPage() {
	const cookieStore = await cookies();
	const rawLocale = cookieStore.get(LOCALE_COOKIE)?.value;
	const initialLocale =
		rawLocale && isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

	return (
		<div className="min-h-dvh bg-[#f9f9f8] text-[#1b1b18] antialiased">
			<Suspense fallback={<main className="min-h-dvh bg-[#f9f9f8]" />}>
				<SignInClient initialLocale={initialLocale} />
			</Suspense>
		</div>
	);
}
