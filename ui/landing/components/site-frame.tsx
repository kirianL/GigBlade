"use client";

import { useEffect } from "react";
import Navbar from "@/components/navbar";
import type { LayoutProps, PageStyle } from "@/lib/types";

export default function SiteFrame({ children }: LayoutProps) {
	useEffect(() => {
		const html = document.documentElement;
		const prevHtmlBg = html.style.backgroundColor;
		html.style.backgroundColor = "#f9f9f8";

		for (const root of [html, document.body]) {
			if (root.classList.contains("dark")) {
				root.classList.remove("dark");
			}
		}

		return () => {
			html.style.backgroundColor = prevHtmlBg;
		};
	}, []);

	return (
		<div
			className="min-h-dvh w-full overflow-x-clip bg-[#f9f9f8] text-[#1b1b18] selection:bg-[#1a56d6]/15 selection:text-[#1b1b18]"
			style={
				{
					"--page-pad": "max(2.5rem, calc((100vw - 1440px) / 2))",
				} as PageStyle
			}
		>
			<a
				href="#contenido"
				className="sr-only rounded-full bg-[#1b1b18] px-4 py-2 text-[14px] font-medium text-[#fdfdfc] focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100]"
			>
				Saltar al contenido
			</a>
			<Navbar />
			<main id="contenido" className="w-full">
				{children}
			</main>
		</div>
	);
}
