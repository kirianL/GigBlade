"use client";

import { ArrowRight } from "lucide-react";
import AppLink from "@/components/app-link";
import AppScroll from "@/components/app-scroll";
import SiteFrame from "@/components/site-frame";
import { GigbladeMark } from "@/panel/GigbladeMark";

export default function NotFound() {
	return (
		<>
			<AppScroll />
			<SiteFrame>
				<div className="flex min-h-[calc(100dvh-56px)] w-full flex-col items-center justify-center px-5 py-24 text-center sm:px-6">
					<GigbladeMark size={48} className="rounded-[12px]" />

					<h1 className="mt-8 text-[32px] leading-[1.05] font-semibold tracking-[-0.04em] text-[#1b1b18] sm:text-[44px]">
						Página no encontrada
					</h1>

					<p className="mt-3 max-w-[380px] text-[15px] leading-[1.6] text-[#706f6c] text-pretty sm:text-[16px]">
						La página que buscás no existe o se movió.
					</p>

					<AppLink
						href="/"
						className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#1b1b18] px-5 text-[14px] font-medium text-[#fdfdfc] shadow-[0_1px_2px_rgba(0,0,0,0.14),inset_0_1px_0_rgba(255,255,255,0.18)] transition-[background-color,transform] duration-200 ease-out motion-reduce:transition-none hover:bg-[#2c2c28] active:scale-[0.98]"
					>
						Volver al inicio
						<ArrowRight className="h-4 w-4" aria-hidden="true" />
					</AppLink>
				</div>
			</SiteFrame>
		</>
	);
}
