"use client";

import { useState, type CSSProperties } from "react";
import { BarChart3, CalendarCheck, Disc3, MousePointerClick } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { RegionMap, type RegionKey } from "./centroamerica-map";

const REGION_META: Record<
	RegionKey,
	{ label: string; bookingCity: string; visitCountry: string }
> = {
	cr: {
		label: "Costa Rica",
		bookingCity: "San José, Costa Rica",
		visitCountry: "CR / Costa Rica",
	},
	us: {
		label: "Estados Unidos",
		bookingCity: "Miami, FL",
		visitCountry: "US / Estados Unidos",
	},
};

export function LandingAnalyticsSplit() {
	const [regionKey, setRegionKey] = useState<RegionKey>("cr");
	const meta = REGION_META[regionKey];

	return (
		<section
			id="bookings"
			className="py-20 md:py-28 px-5 sm:px-6 max-w-[1128px] mx-auto scroll-mt-16"
		>
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
				<div className="lg:col-span-5">
					<div className="paage-eyebrow">
						<BarChart3 className="size-3.5" aria-hidden="true" />
						<span>Bookings y visitas</span>
					</div>

					<h2 className="paage-heading mt-4 text-[32px] leading-[1.15] font-medium tracking-[-1.2px] text-[#1b1b18] md:text-[40px]">
						Visitas en vivo, bookings al instante
					</h2>

					<p className="mt-4 text-[18px] leading-[28px] text-[#706f6c]">
						Mirá quién entra a tu página y recibí cada solicitud de
						contratación directo en tu panel, junto a WhatsApp y correo.
					</p>

					<Link
						href="/acceso"
						className="mt-7 inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#2f3037] bg-[linear-gradient(180deg,rgba(255,255,255,0.25)_0%,rgba(255,255,255,0)_100%),linear-gradient(90deg,#1b1b18_0%,#1b1b18_100%)] bg-clip-padding px-3.5 text-sm font-medium whitespace-nowrap text-[#f9f9f8] shadow-[0px_2px_3px_rgba(34,42,53,0.2),inset_0px_1px_1px_rgba(255,255,255,0.03)] transition-all select-none hover:opacity-90 active:translate-y-px touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f9f9f8]"
					>
						Empezá ahora
					</Link>
				</div>

				<div className="lg:col-span-7 relative flex flex-col items-center lg:items-start justify-center gap-4">
					{/* Minimalist Switch: Costa Rica <-> Estados Unidos */}
					<div
						role="tablist"
						aria-label="Región del mapa"
						className="relative inline-grid grid-cols-2 items-center rounded-full border border-[#e7e5e1] bg-[#f1f0ed] p-1"
					>
						<span
							aria-hidden="true"
							className={cn(
								"pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
								regionKey === "us" ? "translate-x-full" : "translate-x-0",
							)}
						/>
						{(["cr", "us"] as const).map((key) => {
							const active = regionKey === key;
							return (
								<button
									key={key}
									type="button"
									role="tab"
									aria-selected={active}
									onClick={() => setRegionKey(key)}
									className={cn(
										"relative z-10 cursor-pointer touch-manipulation whitespace-nowrap rounded-full px-3.5 py-1.5 text-center text-[13px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6]",
										active
											? "text-[#1b1b18]"
											: "text-[#706f6c] hover:text-[#1b1b18]",
									)}
								>
									{REGION_META[key].label}
								</button>
							);
						})}
					</div>

					<div className="relative w-full flex flex-col sm:flex-row items-center lg:items-stretch gap-5 sm:gap-0">
						{/* Clean d3-geo + world-atlas Map (no tooltips, no pins) */}
						<div className="relative w-full sm:w-[82%] aspect-[720/460] overflow-hidden rounded-[18px] border border-[#e7e5e1] bg-[#f4f4f1] shadow-[0_12px_32px_rgba(0,0,0,0.06)]">
							<RegionMap region={regionKey} />
						</div>

						{/* Live Activity Cards */}
						<div className="flex flex-col gap-3 w-full max-w-[290px] sm:w-[260px] sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 z-10">
							<div className="bg-white rounded-[14px] p-3.5 ring-1 ring-[#e7e5e1] shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
								<div className="flex items-center gap-2 text-[13px] font-medium text-[#1b1b18]">
									<span className="flex h-6 w-6 items-center justify-center rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] text-[#0081f1]">
										<CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
									</span>
									<span>Nueva solicitud de booking</span>
								</div>
								<div className="mt-2.5 flex flex-col gap-1.5">
									<div className="bg-[#fafaf9] ring-1 ring-[#eeeeec] rounded-[10px] px-3 py-2 text-[13px] text-[#1b1b18]">
										Club / Festival
									</div>
									<div className="bg-[#fafaf9] ring-1 ring-[#eeeeec] rounded-[10px] px-3 py-2 text-[13px] text-[#1b1b18]">
										{meta.bookingCity}
									</div>
								</div>
							</div>

							<div className="bg-white rounded-[14px] p-3.5 ring-1 ring-[#e7e5e1] shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
								<div className="flex items-center gap-2 text-[13px] font-medium text-[#1b1b18]">
									<span className="flex h-6 w-6 items-center justify-center rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] text-[#0081f1]">
										<MousePointerClick
											className="h-3.5 w-3.5"
											aria-hidden="true"
										/>
									</span>
									<span>Nueva visita</span>
								</div>
								<div className="mt-2.5 flex flex-col gap-1.5">
									<div className="bg-[#fafaf9] ring-1 ring-[#eeeeec] rounded-[10px] px-3 py-2 text-[13px] text-[#1b1b18]">
										{meta.visitCountry}
									</div>
									<div className="bg-[#fafaf9] ring-1 ring-[#eeeeec] rounded-[10px] px-3 py-2 text-[13px] text-[#1b1b18]">
										Móvil
									</div>
								</div>
							</div>

							<div className="hidden sm:block opacity-60 bg-white rounded-[14px] p-3.5 ring-1 ring-[#e7e5e1] shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
								<div className="flex items-center gap-2 text-[13px] font-medium text-[#1b1b18]">
									<span className="flex h-6 w-6 items-center justify-center rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] text-[#0081f1]">
										<Disc3 className="h-3.5 w-3.5" aria-hidden="true" />
									</span>
									<span>Set reproducido</span>
								</div>
								<div className="mt-2.5">
									<div className="bg-[#fafaf9] ring-1 ring-[#eeeeec] rounded-[10px] px-3 py-2 text-[13px] text-[#1b1b18]">
										AFROBUNCH vol.1
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export default LandingAnalyticsSplit;
