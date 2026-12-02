"use client";

type CountryPin = {
  id: string;
  label: string;
  cx: number;
  cy: number;
  labelX: number;
  labelY: number;
  active?: boolean;
};

const PINS: readonly CountryPin[] = [
  { id: "gt", label: "Guatemala", cx: 196, cy: 138, labelX: 112, labelY: 162 },
  { id: "sv", label: "El Salvador", cx: 232, cy: 184, labelX: 144, labelY: 204 },
  { id: "hn", label: "Honduras", cx: 288, cy: 168, labelX: 304, labelY: 164 },
  { id: "ni", label: "Nicaragua", cx: 318, cy: 232, labelX: 334, labelY: 228 },
  {
    id: "cr",
    label: "Costa Rica",
    cx: 372,
    cy: 304,
    labelX: 280,
    labelY: 300,
    active: true,
  },
  { id: "pa", label: "Panamá", cx: 488, cy: 336, labelX: 504, labelY: 332 },
];

export function CentroamericaMap() {
  return (
    <svg
      viewBox="0 0 720 460"
      className="h-full w-full select-none"
      role="group"
      aria-label="Mapa interactivo de GigBlades en Centroamérica"
    >
      <title>Mapa interactivo de GigBlades en Centroamérica</title>

      {/* Neighboring landmasses (Mexico & Colombia) */}
      <g fill="#e5e3de" stroke="#f9f9f8" strokeWidth={1.2} strokeLinejoin="round">
        {/* Southern Mexico / Yucatan */}
        <path d="M0 0 H215 L228 38 L244 74 L214 96 L186 96 L168 122 L144 138 L108 124 L68 106 L34 94 L0 86 Z" />
        {/* Northern Colombia */}
        <path d="M558 342 L594 334 L636 312 L682 316 L720 332 V460 H534 L544 402 L552 368 Z" />
      </g>

      {/* Central America Countries */}
      <g stroke="#f9f9f8" strokeWidth={1.3} strokeLinejoin="round">
        {/* Belize */}
        <path
          d="M214 96 L236 74 L244 102 L236 132 L222 132 Z"
          fill="#dbeafe"
        />
        {/* Guatemala */}
        <path
          d="M168 122 L186 96 L214 96 L222 132 L236 132 L228 164 L198 182 L166 172 L156 146 Z"
          fill="#dbeafe"
        />
        {/* El Salvador */}
        <path
          d="M198 182 L228 164 L252 178 L248 198 L212 194 Z"
          fill="#dbeafe"
        />
        {/* Honduras */}
        <path
          d="M228 164 L236 132 L292 128 L346 146 L364 176 L326 184 L294 196 L252 178 Z"
          fill="#dbeafe"
        />
        {/* Nicaragua */}
        <path
          d="M252 178 L294 196 L326 184 L364 176 L366 238 L358 274 L318 268 L286 244 L268 208 Z"
          fill="#dbeafe"
        />
        {/* Costa Rica (Highlighted) */}
        <path
          d="M318 268 L358 274 L388 302 L408 326 L388 344 L362 328 L338 302 L316 284 Z"
          fill="#0081f1"
        />
        {/* Panama */}
        <path
          d="M408 326 L448 318 L496 320 L538 332 L558 342 L552 368 L522 362 L486 352 L442 356 L402 344 L388 344 Z"
          fill="#dbeafe"
        />
      </g>

      {/* Country Pins & Labels */}
      {PINS.map((pin) => {
        const isActive = Boolean(pin.active);
        return (
          <g key={pin.id}>
            {isActive ? (
              <>
                <circle
                  cx={pin.cx}
                  cy={pin.cy}
                  r={14}
                  fill="#0081f1"
                  fillOpacity={0.18}
                  className="motion-safe:animate-pulse"
                />
                <circle
                  cx={pin.cx}
                  cy={pin.cy}
                  r={6.5}
                  fill="#ffffff"
                  stroke="#0081f1"
                  strokeWidth={2.5}
                />
                <rect
                  x={pin.labelX}
                  y={pin.labelY - 12}
                  width={80}
                  height={24}
                  rx={6}
                  fill="#ffffff"
                  stroke="#e7e5e1"
                  strokeWidth={1}
                />
                <text
                  x={pin.labelX + 40}
                  y={pin.labelY + 4}
                  textAnchor="middle"
                  fontSize={11.5}
                  fontWeight={600}
                  fill="#1b1b18"
                >
                  {pin.label}
                </text>
              </>
            ) : (
              <>
                <circle
                  cx={pin.cx}
                  cy={pin.cy}
                  r={4.5}
                  fill="#ffffff"
                  stroke="#0081f1"
                  strokeWidth={2}
                />
                <rect
                  x={pin.labelX}
                  y={pin.labelY - 10}
                  width={pin.label.length * 6.8 + 16}
                  height={20}
                  rx={5}
                  fill="#ffffff"
                  fillOpacity={0.92}
                  stroke="#e7e5e1"
                  strokeWidth={1}
                />
                <text
                  x={pin.labelX + (pin.label.length * 6.8 + 16) / 2}
                  y={pin.labelY + 3.5}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={500}
                  fill="#5c5b58"
                >
                  {pin.label}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
