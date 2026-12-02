"use client";

import { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import topologyData from "world-atlas/countries-50m.json";

const WIDTH = 720;
const HEIGHT = 460;
const HIGHLIGHTED = new Set([
	"Costa Rica",
	"Panama",
	"Guatemala",
	"El Salvador",
	"Honduras",
	"Nicaragua",
]);

export type CountryPinData = {
	id: string;
	country: string;
	city: string;
	code: string;
	lat: number;
	lon: number;
	labelSide: "left" | "right";
};

export const CENTROAMERICA_PINS: readonly CountryPinData[] = [
	{
		id: "cr",
		country: "Costa Rica",
		city: "San José, Costa Rica",
		code: "CR / Costa Rica",
		lat: 9.9281,
		lon: -84.0907,
		labelSide: "left",
	},
	{
		id: "pa",
		country: "Panamá",
		city: "Ciudad de Panamá, Panamá",
		code: "PA / Panamá",
		lat: 8.9824,
		lon: -79.5199,
		labelSide: "right",
	},
	{
		id: "gt",
		country: "Guatemala",
		city: "Ciudad de Guatemala, GT",
		code: "GT / Guatemala",
		lat: 14.6349,
		lon: -90.5069,
		labelSide: "left",
	},
	{
		id: "sv",
		country: "El Salvador",
		city: "San Salvador, SV",
		code: "SV / El Salvador",
		lat: 13.6929,
		lon: -89.2182,
		labelSide: "left",
	},
	{
		id: "hn",
		country: "Honduras",
		city: "Tegucigalpa, HN",
		code: "HN / Honduras",
		lat: 14.0723,
		lon: -87.1921,
		labelSide: "right",
	},
	{
		id: "ni",
		country: "Nicaragua",
		city: "Managua, NI",
		code: "NI / Nicaragua",
		lat: 12.1149,
		lon: -86.2362,
		labelSide: "right",
	},
];

interface CountryProperties {
	name: string;
}

export function CentroamericaMap({
	selectedId,
	onSelect,
}: {
	selectedId: string;
	onSelect: (pin: CountryPinData) => void;
}) {
	const { countryPaths, pins } = useMemo(() => {
		const projection = geoMercator()
			.center([-84.8, 12.1])
			.scale(1750)
			.translate([WIDTH / 2, HEIGHT / 2]);
		const pathGen = geoPath(projection);

		const topo = topologyData as unknown as Topology<{
			countries: GeometryCollection<CountryProperties>;
		}>;
		const countries = feature(topo, topo.objects.countries).features;

		const countryPaths = countries
			.filter((c) => c.properties?.name !== "Antarctica")
			.map((c, idx) => {
				const d = pathGen(c);
				const name = c.properties?.name ?? `country-${idx}`;
				return {
					key: `${name}-${idx}`,
					name,
					d: d ?? "",
					highlighted: HIGHLIGHTED.has(name),
				};
			})
			.filter((c) => c.d.length > 0);

		const pins = CENTROAMERICA_PINS.map((p) => {
			const projected = projection([p.lon, p.lat]);
			const [x, y] = projected ?? [0, 0];
			return { ...p, x, y };
		});

		return { countryPaths, pins };
	}, []);

	const selectedPin =
		CENTROAMERICA_PINS.find((p) => p.id === selectedId) ?? CENTROAMERICA_PINS[0];

	return (
		<svg
			viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
			className="h-full w-full select-none"
			role="group"
			aria-label="Mapa interactivo de GigBlades en Centroamérica"
		>
			<title>Mapa interactivo de GigBlades en Centroamérica</title>
			<g>
				{countryPaths.map((c) => {
					const isSelectedCountry =
						c.highlighted &&
						((c.name === "Costa Rica" && selectedPin.id === "cr") ||
							(c.name === "Panama" && selectedPin.id === "pa") ||
							(c.name === "Guatemala" && selectedPin.id === "gt") ||
							(c.name === "El Salvador" && selectedPin.id === "sv") ||
							(c.name === "Honduras" && selectedPin.id === "hn") ||
							(c.name === "Nicaragua" && selectedPin.id === "ni"));

					return (
						<path
							key={c.key}
							d={c.d}
							fill={
								isSelectedCountry
									? "#0081f1"
									: c.highlighted
										? "#dbeafe"
										: "#e5e3de"
							}
							fillOpacity={c.highlighted ? 0.96 : 0.88}
							stroke="#f9f9f8"
							strokeWidth={0.6}
						/>
					);
				})}
			</g>

			{pins.map((pin) => {
				const isSelected = selectedPin.id === pin.id;
				const badgeWidth = pin.country.length * 7.2 + 16;
				const isLeft = pin.labelSide === "left";
				const rectX = isLeft ? -12 - badgeWidth : 12;
				const textX = isLeft ? -12 - badgeWidth + 8 : 20;

				return (
					<g
						key={pin.id}
						transform={`translate(${pin.x}, ${pin.y})`}
						className="cursor-pointer outline-none"
						onMouseEnter={() => onSelect(pin)}
						onClick={() => onSelect(pin)}
						onKeyDown={(e) => {
							if (e.key === "Enter" || e.key === " ") {
								e.preventDefault();
								onSelect(pin);
							}
						}}
						tabIndex={0}
						role="button"
						aria-label={`Seleccionar ${pin.country}`}
						aria-pressed={isSelected}
					>
						<circle r={16} fill="transparent" />
						<circle
							r={isSelected ? 8 : 5.5}
							fill="#ffffff"
							stroke="#0081f1"
							strokeWidth={isSelected ? 2.5 : 2}
						/>
						<rect
							x={rectX}
							y={-11}
							width={badgeWidth}
							height={22}
							rx={5}
							fill={isSelected ? "#1b1b18" : "#ffffff"}
							stroke={isSelected ? "#1b1b18" : "#e7e5e1"}
							strokeWidth={1}
						/>
						<text
							x={textX}
							y={3.5}
							fontSize={11}
							fontWeight={isSelected ? 600 : 500}
							fill={isSelected ? "#ffffff" : "#5c5b58"}
						>
							{pin.country}
						</text>
					</g>
				);
			})}
		</svg>
	);
}
