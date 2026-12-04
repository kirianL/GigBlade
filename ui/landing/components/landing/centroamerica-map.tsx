import {
	REGION_MAP_PATHS,
	type RegionKey,
} from "@/lib/region-map-paths";

const WIDTH = 720;
const HEIGHT = 460;

export type { RegionKey };

export function RegionMap({
	region,
	ariaLabel,
}: {
	region: RegionKey;
	ariaLabel?: string;
}) {
	const countryPaths = REGION_MAP_PATHS[region];

	return (
		<svg
			viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
			className="h-full w-full select-none"
			role="img"
			aria-label={
				ariaLabel ??
				(region === "cr"
					? "Mapa de Costa Rica"
					: "Mapa de Estados Unidos")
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
