import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import SignInClient from "./sign-in-client";

const inter = Inter({
	variable: "--font-inter",
	subsets: ["latin"],
	display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
	variable: "--font-jetbrains-mono",
	subsets: ["latin"],
	display: "swap",
});

export const metadata: Metadata = {
	title: "Iniciar sesión",
	robots: { index: false, follow: false },
};

export default function SignInPage() {
	return (
		<div
			className={`${inter.variable} ${jetbrainsMono.variable} dark min-h-dvh bg-black text-grayscale-12 antialiased`}
		>
			<Suspense fallback={<main className="min-h-dvh bg-black" />}>
				<SignInClient />
			</Suspense>
		</div>
	);
}
