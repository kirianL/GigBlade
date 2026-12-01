"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import AppLink from "./app-link";
import { GigbladeMark } from "@/panel/GigbladeMark";
import { getDashboardSignInUrl } from "@/lib/dashboard-url";
import { getLenis } from "@/lib/smooth-scroll";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
	{ label: "Producto", href: "/#resumen" },
	{ label: "Precios", href: "/pricing" },
	{ label: "Ejemplos", href: "/#djs" },
] as const;

export default function Navbar(_props: { animateIntro?: boolean } = {}) {
	void _props;
	const pathname = usePathname();
	const [scrolled, setScrolled] = useState(false);
	const [menuOpen, setMenuOpen] = useState(false);
	const panelHref = getDashboardSignInUrl();
	const solid = scrolled || menuOpen;

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 16);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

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
		getLenis()?.stop();

		window.addEventListener("keydown", onKey);
		window.addEventListener("resize", onResize);

		return () => {
			window.removeEventListener("keydown", onKey);
			window.removeEventListener("resize", onResize);
			document.body.style.overflow = previousOverflow;
			getLenis()?.start();
		};
	}, [menuOpen]);

	return (
		<header className="fixed inset-x-0 top-0 z-50 h-[52px]">
			<div
				className={cn(
					"h-full w-full border-b transition-[background-color,border-color,backdrop-filter] duration-200 ease-out motion-reduce:transition-none",
					solid
						? "border-[#e7e5e1]/80 bg-[#f9f9f8]/90 backdrop-blur-md"
						: "border-transparent bg-transparent",
				)}
			>
				<div className="mx-auto flex h-full w-full max-w-[1128px] items-center justify-between px-4 sm:px-6">
					<AppLink
						href="/"
						onClick={() => setMenuOpen(false)}
						className="inline-flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0081f1]"
						aria-label="GigBlades, inicio"
					>
						<GigbladeMark size={20} className="rounded-[5px]" />
						<span className="paage-heading text-[18px] font-medium tracking-[-0.03em] text-[#1b1b18]">
							GigBlades
						</span>
					</AppLink>

					<div className="hidden items-center gap-2 md:flex">
						<nav aria-label="Principal" className="flex items-center gap-1">
							{NAV_LINKS.map((link) => {
								const isActive =
									link.href === "/pricing" && pathname === "/pricing";

								return (
									<AppLink
										key={link.href}
										href={link.href}
										onClick={() => setMenuOpen(false)}
										aria-current={isActive ? "page" : undefined}
										className={cn(
											"inline-flex h-8 items-center rounded-lg px-3 text-[14px] leading-5 font-medium text-[#1b1b18] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]",
											isActive
												? "bg-[rgba(27,27,24,0.05)]"
												: "hover:bg-[rgba(27,27,24,0.04)]",
										)}
									>
										{link.label}
									</AppLink>
								);
							})}
						</nav>

						<div className="ml-2 flex items-center gap-2">
							<AppLink
								href={panelHref}
								className="paage-btn-secondary h-8 px-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]"
							>
								Entrar
							</AppLink>
							<AppLink
								href="/acceso"
								className="paage-btn-primary h-8 px-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]"
							>
								Creá tu página
							</AppLink>
						</div>
					</div>

					<button
						type="button"
						className="-mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#1b1b18] transition-colors duration-150 motion-reduce:transition-none hover:bg-[rgba(27,27,24,0.04)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1] md:hidden"
						onClick={() => setMenuOpen((open) => !open)}
						aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
						aria-expanded={menuOpen}
						aria-controls="menu-movil"
					>
						{menuOpen ? (
							<X className="h-5 w-5" aria-hidden="true" />
						) : (
							<Menu className="h-5 w-5" aria-hidden="true" />
						)}
					</button>
				</div>
			</div>

			<div
				id="menu-movil"
				className={cn(
					"absolute inset-x-0 top-[52px] origin-top border-b border-[#e7e5e1] bg-[#f9f9f8]/98 px-4 pb-6 shadow-[0_18px_40px_rgba(27,27,24,0.10)] backdrop-blur-md transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none sm:px-6 md:hidden",
					menuOpen
						? "pointer-events-auto translate-y-0 opacity-100"
						: "pointer-events-none -translate-y-2 opacity-0",
				)}
				aria-hidden={!menuOpen}
				inert={!menuOpen ? true : undefined}
			>
				<nav aria-label="Principal móvil" className="flex flex-col pt-2">
					{NAV_LINKS.map((link) => {
						const isActive =
							link.href === "/pricing" && pathname === "/pricing";

						return (
							<AppLink
								key={link.href}
								href={link.href}
								onClick={() => setMenuOpen(false)}
								aria-current={isActive ? "page" : undefined}
								className={cn(
									"flex min-h-11 items-center rounded-lg px-3 text-[15px] font-medium text-[#1b1b18] transition-colors duration-150 motion-reduce:transition-none",
									isActive
										? "bg-[rgba(27,27,24,0.05)]"
										: "hover:bg-[rgba(27,27,24,0.04)]",
								)}
							>
								{link.label}
							</AppLink>
						);
					})}
				</nav>

				<div className="mt-4 flex flex-col gap-2.5 border-t border-[#eeeeec] pt-4">
					<AppLink
						href={panelHref}
						onClick={() => setMenuOpen(false)}
						className="paage-btn-secondary h-10 w-full"
					>
						Entrar
					</AppLink>
					<AppLink
						href="/acceso"
						onClick={() => setMenuOpen(false)}
						className="paage-btn-primary h-10 w-full"
					>
						Creá tu página
					</AppLink>
				</div>
			</div>
		</header>
	);
}
