"use client";

import { BarChart3, CalendarCheck, Disc3, MousePointerClick } from "lucide-react";
import AppLink from "@/components/app-link";

type GlobeDot = {
	cx: number;
	cy: number;
	r: number;
	opacity: number;
};

type PulseMarker = {
	id: string;
	cx: number;
	cy: number;
	delayMs: number;
};

function buildGlobeDots(): readonly GlobeDot[] {
	const dots: GlobeDot[] = [];
	const centerX = 210;
	const centerY = 210;
	const radius = 172;
	const tiltX = (20 * Math.PI) / 180;
	const yawY = (-18 * Math.PI) / 180;

	const cosTilt = Math.cos(tiltX);
	const sinTilt = Math.sin(tiltX);
	const cosYaw = Math.cos(yawY);
	const sinYaw = Math.sin(yawY);

	for (let latDeg = -78; latDeg <= 78; latDeg += 12) {
		const lat = (latDeg * Math.PI) / 180;
		const cosLat = Math.cos(lat);
		const sinLat = Math.sin(lat);
		const ringSamples = Math.max(8, Math.round(32 * cosLat));

		for (let i = 0; i < ringSamples; i++) {
			const lon = (i / ringSamples) * Math.PI * 2;
			const x0 = cosLat * Math.sin(lon);
			const y0 = sinLat;
			const z0 = cosLat * Math.cos(lon);

			// Yaw around Y axis
			const x1 = x0 * cosYaw + z0 * sinYaw;
			const z1 = -x0 * sinYaw + z0 * cosYaw;

			// Tilt around X axis
			const y2 = y0 * cosTilt - z1 * sinTilt;
			const z2 = y0 * sinTilt + z1 * cosTilt;

			if (z2 <= 0.04) continue;

			const cx = Number((centerX + x1 * radius).toFixed(2));
			const cy = Number((centerY - y2 * radius).toFixed(2));
			const r = Number((1.25 + z2 * 1.05).toFixed(2));
			const opacity = Number((0.16 + z2 * 0.42).toFixed(2));

			dots.push({ cx, cy, r, opacity });
		}
	}

	return dots;
}

const GLOBE_DOTS = buildGlobeDots();

const PULSE_MARKERS: readonly PulseMarker[] = [
	{ id: "cr", cx: 146, cy: 222, delayMs: 0 },
	{ id: "us", cx: 162, cy: 146, delayMs: 450 },
	{ id: "eu", cx: 266, cy: 138, delayMs: 900 },
	{ id: "sa", cx: 214, cy: 288, delayMs: 1350 },
] as const;

export function LandingAnalyticsSplit() {
	return (
		<section
			id="bookings"
			className="py-20 md:py-28 px-5 sm:px-6 max-w-[1128px] mx-auto scroll-mt-16"
		>
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
				<div className="lg:col-span-5">
					<div className="bg-[#e8f2ff] text-[#1a56d6] rounded-full px-3 py-1 text-[13px] font-medium inline-flex items-center gap-1.5">
						<BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
						<span>Bookings y visitas</span>
					</div>

					<h2 className="mt-4 text-[32px] sm:text-[38px] md:text-[40px] leading-[1.15] font-medium tracking-[-0.03em] text-[#1b1b18]">
						Visitas en vivo, bookings al instante
					</h2>

					<p className="mt-4 text-[16px] leading-[1.55] text-[#706f6c]">
						Mirá quién entra a tu página y recibí cada solicitud de
						contratación directo en tu panel, junto a WhatsApp y correo.
					</p>

					<AppLink
						href="/acceso"
						className="mt-7 inline-flex touch-manipulation items-center justify-center bg-[#1b1b18] text-[#fdfdfc] rounded-[10px] px-5 py-2.5 text-[15px] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-[#2c2c28] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f9f9f8] motion-reduce:transition-none"
					>
						Empezá ahora
					</AppLink>
				</div>

				<div className="lg:col-span-7 relative min-h-[420px] sm:min-h-[460px] flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6 sm:gap-0">
					<div className="relative w-full max-w-[380px] sm:max-w-[420px] aspect-square">
						<svg
							viewBox="0 0 420 420"
							className="h-full w-full select-none"
							aria-hidden="true"
						>
							<circle
								cx={210}
								cy={210}
								r={174}
								fill="none"
								stroke="#e7e5e1"
								strokeWidth={1}
							/>

							{GLOBE_DOTS.map((dot, index) => (
								<circle
									key={index}
									cx={dot.cx}
									cy={dot.cy}
									r={dot.r}
									fill="#706f6c"
									fillOpacity={dot.opacity}
								/>
							))}

							{PULSE_MARKERS.map((marker) => (
								<g key={marker.id}>
									<circle
										cx={marker.cx}
										cy={marker.cy}
										r={11}
										fill="#5ba8ff"
										fillOpacity={0.22}
										className="origin-center motion-safe:animate-pulse"
										style={{
											animationDelay: `${marker.delayMs}ms`,
										}}
									/>
									<circle
										cx={marker.cx}
										cy={marker.cy}
										r={4.2}
										fill="#1a56d6"
									/>
									<circle
										cx={marker.cx}
										cy={marker.cy}
										r={1.6}
										fill="#fdfdfc"
									/>
								</g>
							))}
						</svg>
					</div>

					<div className="flex flex-col gap-3 w-full max-w-[290px] sm:absolute sm:right-2 sm:top-1/2 sm:-translate-y-1/2">
						<div className="bg-white/95 backdrop-blur-sm rounded-[14px] p-3.5 ring-1 ring-[#e7e5e1] shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
							<div className="flex items-center gap-2 text-[13px] font-medium text-[#1b1b18]">
								<span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e8f2ff] text-[#1a56d6]">
									<CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
								</span>
								<span>Nueva solicitud de booking</span>
							</div>
							<div className="mt-2.5 flex flex-col gap-1.5">
								<div className="bg-[#fafaf9] ring-1 ring-[#eeeeec] rounded-[10px] px-3 py-2 text-[13px] text-[#1b1b18]">
									Club / Festival
								</div>
								<div className="bg-[#fafaf9] ring-1 ring-[#eeeeec] rounded-[10px] px-3 py-2 text-[13px] text-[#1b1b18]">
									San José, Costa Rica
								</div>
							</div>
						</div>

						<div className="bg-white/95 backdrop-blur-sm rounded-[14px] p-3.5 ring-1 ring-[#e7e5e1] shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
							<div className="flex items-center gap-2 text-[13px] font-medium text-[#1b1b18]">
								<span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e8f2ff] text-[#1a56d6]">
									<MousePointerClick
										className="h-3.5 w-3.5"
										aria-hidden="true"
									/>
								</span>
								<span>Nueva visita</span>
							</div>
							<div className="mt-2.5 flex flex-col gap-1.5">
								<div className="bg-[#fafaf9] ring-1 ring-[#eeeeec] rounded-[10px] px-3 py-2 text-[13px] text-[#1b1b18]">
									CR / Costa Rica
								</div>
								<div className="bg-[#fafaf9] ring-1 ring-[#eeeeec] rounded-[10px] px-3 py-2 text-[13px] text-[#1b1b18]">
									Móvil
								</div>
							</div>
						</div>

						<div className="hidden sm:block opacity-60 bg-white/95 backdrop-blur-sm rounded-[14px] p-3.5 ring-1 ring-[#e7e5e1] shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
							<div className="flex items-center gap-2 text-[13px] font-medium text-[#1b1b18]">
								<span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e8f2ff] text-[#1a56d6]">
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
		</section>
	);
}

export default LandingAnalyticsSplit;
