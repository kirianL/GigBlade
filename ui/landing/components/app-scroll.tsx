"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { scrollPageToTop, scrollToHash } from "@/lib/smooth-scroll";

export default function AppScroll() {
	const pathname = usePathname();
	const first = useRef(true);

	useEffect(() => {
		if (first.current) {
			first.current = false;
			if (window.location.hash) {
				requestAnimationFrame(() => scrollToHash(window.location.hash));
			}
			return;
		}

		if (window.location.hash) {
			requestAnimationFrame(() => scrollToHash(window.location.hash));
			return;
		}

		scrollPageToTop();
	}, [pathname]);

	return null;
}
