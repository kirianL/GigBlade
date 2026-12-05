"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { GbButtonLink } from "@/components/ui/gb-button";
import { getLocalizedSignInHref } from "@/lib/dashboard-url";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
	DEFAULT_LOCALE,
	LOCALE_COOKIE,
	LOCALES,
	localizePath,
	swapLocaleInPath,
	type Locale,
} from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";
import { GigbladeMark } from "@/panel/GigbladeMark";
import AppLink from "./app-link";

function LocaleSwitcher({
	locale,
	pathname,
	ariaLabel,
	compact = false,
	onSwitch,
}: {
	locale: Locale;
	pathname: string | null;
	ariaLabel: string;
	compact?: boolean;
	onSwitch?: () => void;
}) {
	return (
		<div
			role="group"
			aria-label={ariaLabel}
			className="inline-flex h-8 items-center rounded-[9px] border border-[#e7e5e1] bg-[#f4f3ef]/90 p-0.5"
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
							onSwitch?.();
						}}
						aria-current={active ? "true" : undefined}
						className={cn(
							"inline-flex h-6.5 items-center justify-center rounded-[7px] font-medium uppercase tracking-[0.04em] transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]",
							compact ? "px-2 text-[11px]" : "px-2.5 text-[11.5px]",
							active
								? "bg-white text-[#1b1b18] shadow-[0_1px_2px_rgba(27,27,24,0.08)] ring-1 ring-[#e7e5e1]"
								: "text-[#706f6c] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]",
						)}
					>
						{target.toUpperCase()}
					</Link>
				);
			})}
		</div>
	);
}

export default function Navbar({
	locale = DEFAULT_LOCALE,
}: {
	locale?: Locale;
}) {
	const pathname = usePathname();
	const dict = getDictionary(locale);
	const [scrolled, setScrolled] = useState(false);
	const [menuOpen, setMenuOpen] = useState(false);
	const scrolledRef = useRef(false);

	const homeHref = localizePath(locale, "/");
	const pricingHref = localizePath(locale, "/pricing");
	const accesoHref = localizePath(locale, "/acceso");
	const signInHref = getLocalizedSignInHref(locale);
	const solid = scrolled || menuOpen;

	const navLinks = [
		{ label: dict.nav.product, href: `${homeHref}#resumen`, match: null },
		{ label: dict.nav.pricing, href: pricingHref, match: pricingHref },
		{ label: dict.nav.showcase, href: `${homeHref}#djs`, match: null },
	] as const;

	useEffect(() => {
		let rafId = 0;

		const syncScroll = () => {
			rafId = 0;
			const y = window.scrollY;
			const next = scrolledRef.current ? y > 10 : y > 24;
			if (next !== scrolledRef.current) {
				scrolledRef.current = next;
				setScrolled(next);
			}
		};

		const onScroll = () => {
			if (rafId !== 0) return;
			rafId = window.requestAnimationFrame(syncScroll);
		};

		syncScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			window.removeEventListener("scroll", onScroll);
			if (rafId !== 0) window.cancelAnimationFrame(rafId);
		};
	}, []);

	useEffect(() => {
		setMenuOpen(false);
	}, [pathname]);

	useEffect(() => {
		if (!menuOpen) return;

		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") setMenuOpen(false);
		};
		const onResize = () => {
			if (window.matchMedia("(min-width: 768px)").matches) {
				setMenuOpen(false);
			}
		};

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";

		window.addEventListener("keydown", onKey);
		window.addEventListener("resize", onResize);

		return () => {
			window.removeEventListener("keydown", onKey);
			window.removeEventListener("resize", onResize);
			document.body.style.overflow = previousOverflow;
		};
	}, [menuOpen]);

	return (
		<header className="site-nav fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)]">
			<div
				aria-hidden="true"
				className={cn(
					"pointer-events-none absolute inset-0 -z-10 border-b border-[#e7e5e1]/85 bg-[#f9f9f8]/88 backdrop-blur-md shadow-[0_8px_24px_-18px_rgba(27,27,24,0.18)] transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
					solid ? "opacity-100" : "opacity-0",
				)}
			/>

			<div className="mx-auto flex h-[60px] w-full max-w-[1128px] items-center justify-between gap-3 px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr]">
				<div className="flex items-center justify-self-start">
					<AppLink
						href={homeHref}
						onClick={() => setMenuOpen(false)}
						className="site-brand inline-flex shrink-0 items-center gap-2 rounded-lg py-1 pr-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0081f1]"
						aria-label={dict.nav.brandAriaLabel}
					>
						<GigbladeMark size={20} className="rounded-[5px]" />
						<span className="paage-heading text-[18px] font-medium tracking-[-0.03em] text-[#1b1b18]">
							GigBlades
						</span>
					</AppLink>
				</div>

				<nav
					aria-label={dict.nav.primaryNavLabel}
					className="hidden items-center justify-center gap-1 md:flex"
				>
					{navLinks.map((link) => {
						const isActive = Boolean(link.match && pathname === link.match);

						return (
							<AppLink
								key={link.href}
								href={link.href}
								aria-current={isActive ? "page" : undefined}
								className={cn(
									"inline-flex h-8 items-center rounded-lg px-3 text-[14px] leading-5 font-medium transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]",
									isActive
										? "bg-[#1b1b18]/[0.06] text-[#1b1b18]"
										: "text-[#575652] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#1b1b18]/[0.045] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]",
								)}
							>
								{link.label}
							</AppLink>
						);
					})}
				</nav>

				<div className="hidden items-center justify-end gap-2 justify-self-end md:flex">
					<LocaleSwitcher
						locale={locale}
						pathname={pathname}
						ariaLabel={dict.nav.languageAriaLabel}
					/>
					<GbButtonLink
						href={signInHref}
						variant="secondary"
						size="sm"
						className="px-3"
					>
						{dict.nav.signIn}
					</GbButtonLink>
					<GbButtonLink
						href={accesoHref}
						variant="primary"
						size="sm"
						trailingArrow
						className="px-3.5"
					>
						{dict.nav.createPage}
					</GbButtonLink>
				</div>

				<div className="flex items-center gap-2 md:hidden">
					<LocaleSwitcher
						locale={locale}
						pathname={pathname}
						ariaLabel={dict.nav.languageAriaLabel}
						compact
					/>
					<button
						type="button"
						className="-mr-2 relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] text-[#1b1b18] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#1b1b18]/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]"
						onClick={() => setMenuOpen((open) => !open)}
						aria-label={menuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
						aria-expanded={menuOpen}
						aria-controls="menu-movil"
					>
						<Menu
							className={cn(
								"h-5 w-5 transition-[opacity,transform,filter] duration-[250ms] ease-in-out motion-reduce:transition-none",
								menuOpen
									? "rotate-90 scale-75 opacity-0 blur-[2px]"
									: "rotate-0 scale-100 opacity-100 blur-0",
							)}
							aria-hidden="true"
						/>
						<X
							className={cn(
								"absolute h-5 w-5 transition-[opacity,transform,filter] duration-[250ms] ease-in-out motion-reduce:transition-none",
								menuOpen
									? "rotate-0 scale-100 opacity-100 blur-0"
									: "-rotate-90 scale-75 opacity-0 blur-[2px]",
							)}
							aria-hidden="true"
						/>
					</button>
				</div>
			</div>

			<div
				aria-hidden="true"
				onClick={() => setMenuOpen(false)}
				className={cn(
					"fixed inset-0 top-[calc(60px+env(safe-area-inset-top))] z-30 bg-[#1b1b18]/18 backdrop-blur-[1px] transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:hidden",
					menuOpen
						? "pointer-events-auto opacity-100"
						: "pointer-events-none opacity-0",
				)}
			/>

			<div
				id="menu-movil"
				className={cn(
					"relative z-40 grid transition-[grid-template-rows] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:hidden",
					menuOpen
						? "pointer-events-auto grid-rows-[1fr] duration-300"
						: "pointer-events-none grid-rows-[0fr] duration-200",
				)}
				aria-hidden={!menuOpen}
				inert={!menuOpen ? true : undefined}
			>
				<div className="overflow-hidden">
					<div
						className={cn(
							"origin-top border-b border-[#e7e5e1] bg-[#f9f9f8]/98 px-4 pb-6 shadow-[0_18px_40px_rgba(27,27,24,0.12)] backdrop-blur-md transition-[opacity,filter,transform] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:px-6",
							menuOpen
								? "translate-y-0 opacity-100 blur-0 duration-300"
								: "-translate-y-1 opacity-0 blur-[2px] duration-150",
						)}
					>
						<nav aria-label={dict.nav.mobileNavLabel} className="flex flex-col pt-2">
							{navLinks.map((link, index) => {
								const isActive = Boolean(link.match && pathname === link.match);

								return (
									<AppLink
										key={link.href}
										href={link.href}
										onClick={() => setMenuOpen(false)}
										aria-current={isActive ? "page" : undefined}
										style={{
											transitionDelay: menuOpen ? `${40 + index * 30}ms` : "0ms",
										}}
										className={cn(
											"flex min-h-11 items-center rounded-[10px] px-3 text-[15px] font-medium text-[#1b1b18] transition-[opacity,transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
											menuOpen
												? "translate-y-0 opacity-100"
												: "translate-y-1 opacity-0",
											isActive
												? "bg-[#1b1b18]/[0.06]"
												: "active:bg-[#1b1b18]/[0.04]",
										)}
									>
										{link.label}
									</AppLink>
								);
							})}
						</nav>

						<div
							style={{
								transitionDelay: menuOpen ? "130ms" : "0ms",
							}}
							className={cn(
								"mt-4 flex flex-col gap-2.5 border-t border-[#eeeeec] pt-4 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
								menuOpen
									? "translate-y-0 opacity-100"
									: "translate-y-1 opacity-0",
							)}
						>
							<GbButtonLink
								href={signInHref}
								variant="secondary"
								size="lg"
								onClick={() => setMenuOpen(false)}
								className="w-full"
							>
								{dict.nav.signIn}
							</GbButtonLink>
							<GbButtonLink
								href={accesoHref}
								variant="primary"
								size="lg"
								trailingArrow
								onClick={() => setMenuOpen(false)}
								className="w-full"
							>
								{dict.nav.createPage}
							</GbButtonLink>
						</div>
					</div>
				</div>
			</div>
		</header>
	);
}
