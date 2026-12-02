"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type * as LeafletNS from "leaflet";
import { BarChart3, CalendarCheck, Disc3, MousePointerClick } from "lucide-react";
import { DitherButtonLink } from "../designs-here/dither-button";
import { cn } from "@/lib/utils";

type RegionKey = "cr" | "us";

type RegionConfig = {
	id: RegionKey;
	label: string;
	center: [number, number];
	zoom: number;
	pinLabel: string;
	bookingCity: string;
	visitCountry: string;
};

const REGIONS: Record<RegionKey, RegionConfig> = {
	cr: {
		id: "cr",
		label: "Costa Rica",
		center: [9.9281, -84.0907],
		zoom: 8,
		pinLabel: "San José, Costa Rica — Bookings activos",
		bookingCity: "San José, Costa Rica",
		visitCountry: "CR / Costa Rica",
	},
	us: {
		id: "us",
		label: "USA",
		center: [25.7617, -80.1918],
		zoom: 5,
		pinLabel: "Miami, FL — Bookings activos",
		bookingCity: "Miami, FL",
		visitCountry: "US / Estados Unidos",
	},
};

export function LandingAnalyticsSplit() {
	const [regionKey, setRegionKey] = useState<RegionKey>("cr");
	const region = REGIONS[regionKey];
	const mapContainerRef = useRef<HTMLDivElement>(null);
	const mapRef = useRef<LeafletNS.Map | null>(null);
	const markerRef = useRef<LeafletNS.Marker | null>(null);

	useEffect(() => {
		let cancelled = false;

		void Promise.all([
			import("leaflet"),
			import("leaflet/dist/leaflet.css" as string),
		]).then(([L]) => {
			if (cancelled || !mapContainerRef.current || mapRef.current) return;

			const map = L.map(mapContainerRef.current, {
				center: REGIONS.cr.center,
				zoom: REGIONS.cr.zoom,
				zoomControl: true,
				scrollWheelZoom: false,
				attributionControl: true,
			});

			L.tileLayer(
				"https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
				{
					attribution: "&copy; OpenStreetMap &copy; CARTO",
					subdomains: "abcd",
					maxZoom: 19,
				},
			).addTo(map);

			const pinIcon = L.divIcon({
				className: "gb-leaflet-pin",
				html: `<svg viewBox="0 0 28 40" width="28" height="40" aria-hidden="true">
					<path d="M14 0C6.3 0 0 6.3 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.3 21.7 0 14 0z" fill="#0081f1"></path>
					<circle cx="14" cy="14" r="5" fill="#ffffff"></circle>
				</svg>`,
				iconSize: [28, 40],
				iconAnchor: [14, 40],
			});

			const marker = L.marker(REGIONS.cr.center, { icon: pinIcon }).addTo(map);

			mapRef.current = map;
			markerRef.current = marker;
		});

		return () => {
			cancelled = true;
			mapRef.current?.remove();
			mapRef.current = null;
			markerRef.current = null;
		};
	}, []);

	useEffect(() => {
		const map = mapRef.current;
		const marker = markerRef.current;
		if (!map || !marker) return;

		marker.setLatLng(region.center);
		const prefersReducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		map.flyTo(region.center, region.zoom, {
			duration: prefersReducedMotion ? 0 : 0.85,
		});
	}, [region]);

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

				<div className="lg:col-span-7 relative flex flex-col items-center lg:items-start justify-center gap-5">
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

					<div className="relative w-full flex flex-col sm:flex-row items-center lg:items-stretch gap-5 sm:gap-0">
						{/* Interactive Light Leaflet Map */}
						<div className="relative w-full sm:w-[78%] h-[300px] sm:h-[360px] overflow-hidden rounded-[18px] border border-[#e7e5e1] bg-[#f4f4f1] shadow-[0_12px_32px_rgba(0,0,0,0.06)]">
							<div
								ref={mapContainerRef}
								className="h-full w-full z-0"
								aria-label={`Mapa interactivo de ${region.label}`}
							/>
							<div className="pointer-events-none absolute bottom-3 left-3 z-[400] rounded-lg border border-[#e7e5e1] bg-white/95 px-3 py-1.5 text-[12px] font-medium text-[#1b1b18] shadow-sm">
								{region.pinLabel}
							</div>
						</div>

						{/* Live Activity Cards */}
						<div className="flex flex-col gap-3 w-full max-w-[290px] sm:w-[270px] sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 z-[500]">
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
