"use client";

export default function GlobalError({
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	return (
		<html lang="es">
			<body
				style={{
					margin: 0,
					minHeight: "100dvh",
					display: "grid",
					placeItems: "center",
					background: "#f9f9f8",
					color: "#1b1b18",
					fontFamily: "Inter, system-ui, -apple-system, sans-serif",
					padding: "24px",
				}}
			>
				<div
					style={{
						maxWidth: "420px",
						textAlign: "center",
						background: "#ffffff",
						border: "1px solid #e7e5e1",
						borderRadius: "18px",
						padding: "28px 24px",
						boxShadow: "0 12px 32px -12px rgba(27, 27, 24, 0.08)",
					}}
				>
					<h1
						style={{
							fontSize: "20px",
							fontWeight: 600,
							letterSpacing: "-0.02em",
							margin: "0 0 8px",
						}}
					>
						Algo salió mal
					</h1>
					<p style={{ fontSize: "14px", color: "#706f6c", margin: "0 0 20px", lineHeight: 1.55 }}>
						No pudimos cargar esta página en este momento.
					</p>
					<button
						type="button"
						onClick={() => reset()}
						style={{
							background: "#1b1b18",
							color: "#fdfdfc",
							border: "1px solid #2f3037",
							borderRadius: "9px",
							padding: "10px 18px",
							fontSize: "14px",
							fontWeight: 500,
							cursor: "pointer",
						}}
					>
						Reintentar
					</button>
				</div>
			</body>
		</html>
	);
}
