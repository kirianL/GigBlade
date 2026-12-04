"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
	LOCALE_COOKIE,
	LOCALES,
	swapLocaleInPath,
	type Locale,
} from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";

export function FooterLocaleSwitch({
	locale,
	ariaLabel,
}: {
	locale: Locale;
	ariaLabel: string;
}) {
	const pathname = usePathname();

	return (
		<div
			role="group"
			aria-label={ariaLabel}
			className="inline-flex items-center rounded-full border border-[#1b1b18]/15 bg-white/45 p-0.5"
		>
			{LOCALES.map((target) => {
				const active = target === locale;
				return (
					<Link
						key={target}
						href={swapLocaleInPath(pathname, target)}
						hrefLang={target}
						prefetch
						onClick={() => {
							try {
								document.cookie = `${LOCALE_COOKIE}=${target}; Path=/; Max-Age=31536000; SameSite=Lax`;
							} catch {}
						}}
						aria-current={active ? "true" : undefined}
						className={cn(
							"inline-flex h-5.5 items-center justify-center rounded-full px-2 text-[11px] font-medium uppercase tracking-[0.04em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]",
							active
								? "bg-[#1b1b18] text-white"
								: "text-[#1b1b18]/75 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]",
						)}
					>
						{target.toUpperCase()}
					</Link>
				);
			})}
		</div>
	);
}
