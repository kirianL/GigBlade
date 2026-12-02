import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono, IBM_Plex_Mono, Inter, Inter_Tight } from "next/font/google";

import "./globals.css";
import RouteTransition from "@/components/route-transition";
import { getSiteUrl } from "@/lib/site-url";
import { cn } from "@/lib/utils";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#131312" },
  ],
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "optional",
  preload: true,
  adjustFontFallback: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "optional",
  preload: false,
  adjustFontFallback: true,
});

const interSans = Inter({
  variable: "--font-paage-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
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

const url = getSiteUrl();
const description =
  "Presencia digital para DJs: página personalizable con bookings, panel, hosting y seguridad. El dominio lo comprás vos.";
const title = "Página propia para DJs | GigBlades";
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
    "página para DJs",
    "dominio para DJ",
    "sitio web DJ",
    "GigBlades",
    "presencia digital",
    "plantillas DJ",
  ],
  authors: [{ name: "GigBlades" }],
  creator: "GigBlades",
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
        alt: "GigBlades — Página propia para DJs",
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
        geistSans.variable,
        geistMono.variable,
        interSans.variable,
        interTightHeading.variable,
        ibmPlexMono.variable,
        "h-full max-w-full overscroll-x-none bg-black antialiased",
      )}
    >
      <body className="flex min-h-full max-w-full flex-col overscroll-x-none">
        <RouteTransition>{children}</RouteTransition>
      </body>
    </html>
  );
}
