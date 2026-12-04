export function scrollPageToTop() {
	if (typeof window === "undefined") return;
	window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

export function scrollToHashWhenReady(hash: string, timeoutMs = 4000) {
	if (typeof window === "undefined") return;
	const id = hash.startsWith("#") ? hash : `#${hash}`;
	if (document.querySelector(id)) {
		scrollToHash(id);
		return;
	}

	const started = Date.now();
	const tick = () => {
		if (document.querySelector(id)) {
			scrollToHash(id);
			return;
		}
		if (Date.now() - started > timeoutMs) return;
		window.requestAnimationFrame(tick);
	};
	window.requestAnimationFrame(tick);
}

export function scrollToHash(hash: string, offset = -76) {
	if (typeof window === "undefined") return;
	const id = hash.startsWith("#") ? hash : `#${hash}`;
	const el = document.querySelector<HTMLElement>(id);
	if (!el) return;

	const prefersReduced = window.matchMedia(
		"(prefers-reduced-motion: reduce)",
	).matches;
	const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset);
	window.scrollTo({
		top,
		behavior: prefersReduced ? "instant" : "smooth",
	});
}
