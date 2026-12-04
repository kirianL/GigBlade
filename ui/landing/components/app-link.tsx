"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { scrollToHash } from "@/lib/smooth-scroll";

type AppLinkProps = ComponentProps<typeof Link>;

export default function AppLink({
	prefetch = true,
	scroll = false,
	onClick,
	href,
	...props
}: AppLinkProps) {
	const pathname = usePathname();
	const hrefStr = typeof href === "string" ? href : null;
	const isExternal = Boolean(hrefStr && /^https?:\/\//.test(hrefStr));

	if (isExternal && hrefStr) {
		return <a href={hrefStr} onClick={onClick} {...props} />;
	}

	const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
		onClick?.(event);
		if (event.defaultPrevented || !hrefStr) return;

		const hashIdx = hrefStr.indexOf("#");
		if (hashIdx === -1) return;

		const targetPath = hrefStr.slice(0, hashIdx);
		const hash = hrefStr.slice(hashIdx);
		if (!hash || hash === "#") return;

		const samePage =
			targetPath === "" ||
			targetPath === pathname ||
			(targetPath === "/" && (pathname === "/es" || pathname === "/en"));

		if (!samePage) return;
		if (!document.querySelector(hash)) return;

		event.preventDefault();
		scrollToHash(hash);
		try {
			window.history.replaceState(null, "", `${pathname}${hash}`);
		} catch {}
	};

	return (
		<Link
			href={href}
			prefetch={prefetch}
			scroll={scroll}
			onClick={handleClick}
			{...props}
		/>
	);
}
