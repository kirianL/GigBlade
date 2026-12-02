"use client";

import { useState, type CSSProperties } from "react";
import { BarChart3, CalendarCheck, Disc3, MousePointerClick } from "lucide-react";
import { DitherButtonLink } from "../designs-here/dither-button";
import { cn } from "@/lib/utils";

type RegionKey = "cr" | "us";

type PulseMarker = {
	id: string;
	label: string;
	cx: number;
	cy: number;
	delayMs: number;
};

type RegionConfig = {
	id: RegionKey;
	label: string;
	viewBox: string;
	path: string;
	markers: readonly PulseMarker[];
	bookingCity: string;
	visitCountry: string;
};

const REGIONS: Record<RegionKey, RegionConfig> = {
	cr: {
		id: "cr",
		label: "Costa Rica",
		viewBox: "0 0 420 340",
		// Stylized geographic silhouette of Costa Rica
		path: "M74 62 L106 54 L138 66 L176 74 L218 82 L254 96 L284 118 L314 146 L342 174 L334 198 L312 206 L304 226 L326 248 L318 278 L294 290 L268 272 L250 252 L238 228 L206 206 L174 188 L152 164 L126 154 L106 168 L84 156 L72 128 L60 104 L66 80 Z",
		markers: [
			{ id: "sj", label: "San José", cx: 204, cy: 158, delayMs: 0 },
			{ id: "tam", label: "Tamarindo", cx: 88, cy: 118, delayMs: 450 },
			{ id: "pv", label: "Puerto Viejo", cx: 312, cy: 176, delayMs: 900 },
			{ id: "jac", label: "Jacó", cx: 162, cy: 178, delayMs: 1350 },
		],
		bookingCity: "San José, Costa Rica",
		visitCountry: "CR / Costa Rica",
	},
	us: {
		id: "us",
		label: "USA",
		viewBox: "0 0 420 340",
		// Stylized geographic silhouette of contiguous United States
		path: "M54 84 L98 76 L146 78 L194 78 L244 82 L286 92 L322 88 L356 76 L378 88 L372 112 L352 126 L344 148 L334 176 L322 202 L328 234 L318 258 L306 252 L296 226 L276 218 L250 222 L226 238 L208 264 L188 258 L174 234 L144 230 L114 218 L86 204 L62 178 L48 142 L46 110 Z",
		markers: [
			{ id: "mia", label: "Miami", cx: 318, cy: 244, delayMs: 0 },
			{ id: "nyc", label: "New York", cx: 344, cy: 128, delayMs: 450 },
			{ id: "la", label: "Los Angeles", cx: 74, cy: 186, delayMs: 900 },
			{ id: "atx", label: "Austin", cx: 204, cy: 226, delayMs: 1350 },
		],
		bookingCity: "Miami, FL",
		visitCountry: "US / Estados Unidos",
	},
};

export function LandingAnalyticsSplit() {
	const [regionKey, setRegionKey] = useState<RegionKey>("cr");
	const region = REGIONS[regionKey];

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

					<DitherButtonLink
						href="/acceso"
						className="mt-7 text-[14px] touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f9f9f8]"
						style={
							{
								"--dh-dbutton-colour": "#1b1b18",
							} as CSSProperties
						}
					>
						Empezá ahora
					</DitherButtonLink>
				</div>

				<div className="lg:col-span-7 relative min-h-[420px] sm:min-h-[460px] flex flex-col items-center lg:items-start justify-center gap-6">
					{/* Minimalist Region Switcher: Costa Rica <-> USA */}
					<div
						role="tablist"
						aria-label="Región del mapa en vivo"
						className="inline-flex items-center gap-1 rounded-full border border-[#e7e5e1] bg-[#f1f0ed] p-1"
					>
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
										"cursor-pointer touch-manipulation rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6]",
										active
											? "bg-white text-[#1b1b18] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
											: "text-[#706f6c] hover:text-[#1b1b18]",
									)}
								>
									{REGIONS[key].label}
								</button>
							);
						})}
					</div>

					<div className="relative w-full flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6 sm:gap-0">
						<div className="relative w-full max-w-[380px] sm:max-w-[430px] aspect-[420/340]">
							<svg
								viewBox={region.viewBox}
								className="h-full w-full select-none"
								aria-hidden="true"
							>
								<defs>
									<pattern
										id="gb-map-dots"
										width="10"
										height="10"
										patternUnits="userSpaceOnUse"
									>
										<circle cx="5" cy="5" r="1.55" fill="#706f6c" fillOpacity="0.34" />
									</pattern>
								</defs>

								<path
									d={region.path}
									fill="url(#gb-map-dots)"
									stroke="#d8d6d0"
									strokeWidth={1.25}
									strokeLinejoin="round"
								/>

								{region.markers.map((marker) => (
									<g key={marker.id}>
										<circle
											cx={marker.cx}
											cy={marker.cy}
											r={12}
											fill="#5ba8ff"
											fillOpacity={0.24}
											className="origin-center motion-safe:animate-pulse"
											style={{
												animationDelay: `${marker.delayMs}ms`,
											}}
										/>
										<circle
											cx={marker.cx}
											cy={marker.cy}
											r={4.5}
											fill="#0081f1"
										/>
										<circle
											cx={marker.cx}
											cy={marker.cy}
											r={1.7}
											fill="#fdfdfc"
										/>
									</g>
								))}
							</svg>
						</div>

						<div className="flex flex-col gap-3 w-full max-w-[290px] sm:absolute sm:right-2 sm:top-1/2 sm:-translate-y-1/2">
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
										{region.bookingCity}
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
										{region.visitCountry}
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
