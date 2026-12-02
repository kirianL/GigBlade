"use client";

import { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import topologyData from "world-atlas/countries-50m.json";

const WIDTH = 720;
const HEIGHT = 460;

export type RegionKey = "cr" | "us";

type RegionViewport = {
	countryName: string;
	center: [number, number];
	scale: number;
};

const REGION_VIEWPORT: Record<RegionKey, RegionViewport> = {
	cr: {
		countryName: "Costa Rica",
		center: [-84.2, 9.7],
		scale: 4200,
	},
	us: {
		countryName: "United States of America",
		center: [-96.5, 38.5],
		scale: 520,
	},
};

interface CountryProperties {
	name: string;
}

export function RegionMap({ region }: { region: RegionKey }) {
	const config = REGION_VIEWPORT[region];

	const countryPaths = useMemo(() => {
		const projection = geoMercator()
			.center(config.center)
			.scale(config.scale)
			.translate([WIDTH / 2, HEIGHT / 2]);
		const pathGen = geoPath(projection);

		const topo = topologyData as unknown as Topology<{
			countries: GeometryCollection<CountryProperties>;
		}>;
		const countries = feature(topo, topo.objects.countries).features;

		return countries
			.filter((c) => c.properties?.name !== "Antarctica")
			.map((c, idx) => {
				const d = pathGen(c);
				const name = c.properties?.name ?? `country-${idx}`;
				return {
					key: `${name}-${idx}`,
					d: d ?? "",
					highlighted: name === config.countryName,
				};
			})
			.filter((c) => c.d.length > 0);
	}, [config.center, config.countryName, config.scale]);

	return (
		<svg
			viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
			className="h-full w-full select-none"
			role="img"
			aria-label={
				region === "cr"
					? "Mapa de Costa Rica"
					: "Mapa de Estados Unidos"
			}
		>
			<g>
				{countryPaths.map((c) => (
					<path
						key={c.key}
						d={c.d}
						fill={c.highlighted ? "#0081f1" : "#e5e3de"}
						fillOpacity={c.highlighted ? 0.96 : 0.88}
						stroke="#f9f9f8"
						strokeWidth={0.6}
					/>
				))}
			</g>
		</svg>
	);
}
