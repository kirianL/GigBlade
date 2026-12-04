/**
 * Sanitiza el parámetro `next` del login para que solo redirija a rutas
 * internas. Rechaza `//host`, backslashes (los navegadores los normalizan a
 * `/`) y caracteres de control, que permitirían una redirección abierta.
 */
export function getSafeNext(raw: string | null): string {
	if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
	if (raw.includes("\\") || /[\u0000-\u001f\u007f]/.test(raw)) return "/";
	return raw;
}
