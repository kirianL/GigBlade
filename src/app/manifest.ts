import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: "GigBlades",
		short_name: "GigBlades",
		description:
			"Página oficial, formulario de bookings y panel propio para artistas. El dominio propio va aparte.",
		start_url: "/es",
		display: "standalone",
		background_color: "#f9f9f8",
		theme_color: "#f9f9f8",
		icons: [
			{
				src: "/apple-touch-icon.png",
				sizes: "180x180",
				type: "image/png",
			},
			{
				src: "/icon-192.png",
				sizes: "192x192",
				type: "image/png",
			},
			{
				src: "/icon-512.png",
				sizes: "512x512",
				type: "image/png",
			},
		],
	};
}
