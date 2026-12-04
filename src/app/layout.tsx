import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist, IBM_Plex_Mono, Inter, Inter_Tight } from "next/font/google";

import "./globals.css";
import RouteTransition from "@/components/route-transition";
import { getSiteUrl } from "@/lib/site-url";
import { cn } from "@/lib/utils";

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	viewportFit: "cover",
	themeColor: "#f9f9f8",
};

const interSans = Inter({
	variable: "--font-paage-sans",
	subsets: ["latin"],
	weight: ["400", "500", "600", "700"],
	display: "swap",
	preload: true,
	adjustFontFallback: true,
});

const interTightHeading = Inter_Tight({
	variable: "--font-paage-heading",
	subsets: ["latin"],
	weight: ["500", "600"],
	display: "swap",
	preload: false,
	adjustFontFallback: true,
});

const ibmPlexMono = IBM_Plex_Mono({
	variable: "--font-paage-mono",
	subsets: ["latin"],
	weight: ["400", "500"],
	display: "swap",
	preload: false,
	adjustFontFallback: true,
});

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
	display: "swap",
	preload: false,
	adjustFontFallback: true,
});

const url = getSiteUrl();
const description =
	"Página oficial, formulario de bookings y panel propio para artistas. US$ 120 de activación (incluye los primeros 30 días) y US$ 30 al mes desde el día 31.";
const title = "Página propia para artistas | GigBlades";
const previewDeploy = process.env.VERCEL_ENV === "preview";

export const metadata: Metadata = {
	title: {
		default: title,
		template: "%s | GigBlades",
	},
	description,
	applicationName: "GigBlades",
	appleWebApp: {
		capable: true,
		statusBarStyle: "default",
		title: "GigBlades",
	},
	keywords: [
		"página para artistas",
		"sitio web para artistas",
		"bookings para artistas",
		"GigBlades",
		"press kit artista",
		"página para músicos y DJs",
	],
	authors: [{ name: "Sorin Labs" }],
	creator: "Sorin Labs",
	metadataBase: new URL(url),
	icons: {
		icon: [
			{ url: "/favicon/favicon.ico", sizes: "48x48", type: "image/x-icon" },
			{ url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
			{ url: "/favicon/favicon-48x48.png", sizes: "48x48", type: "image/png" },
			{ url: "/favicon/favicon-192x192.png", sizes: "192x192", type: "image/png" },
		],
		apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
	},
	openGraph: {
		type: "website",
		locale: "es_CR",
		url,
		siteName: "GigBlades",
		title: {
			default: title,
			template: "%s | GigBlades",
		},
		description,
		images: [
			{
				url: "/OpenGraph.jpg",
				width: 2848,
				height: 1504,
				alt: "GigBlades: página propia para artistas",
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: {
			default: title,
			template: "%s | GigBlades",
		},
		description,
		images: ["/OpenGraph.jpg"],
	},
	robots: previewDeploy
		? { index: false, follow: false }
		: {
				index: true,
				follow: true,
				googleBot: {
					index: true,
					follow: true,
					"max-video-preview": -1,
					"max-image-preview": "large",
					"max-snippet": -1,
				},
			},
};

type RootLayoutProps = Readonly<{
	children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
	return (
		<html
			lang="es"
			suppressHydrationWarning
			className={cn(
				interSans.variable,
				interTightHeading.variable,
				ibmPlexMono.variable,
				geistSans.variable,
				"h-full max-w-full overscroll-x-none bg-[#f9f9f8] text-[#1b1b18] antialiased",
			)}
		>
			<body className="flex min-h-full max-w-full flex-col overscroll-x-none bg-[#f9f9f8] text-[#1b1b18]">
				<RouteTransition>{children}</RouteTransition>
			</body>
		</html>
	);
}
