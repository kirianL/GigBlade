"use client";

import { Menu, X } from "lucide-react";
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

export default function Navbar({
	animateIntro: _animateIntro = true,
}: {
	animateIntro?: boolean;
}) {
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
		<header className="fixed inset-x-0 top-0 z-50 h-[56px]">
			<div
				className={cn(
					"h-full w-full border-b transition-[background-color,border-color,backdrop-filter] duration-200 ease-out motion-reduce:transition-none",
					solid
						? "border-[#e7e5e1]/80 bg-[#f9f9f8]/88 backdrop-blur-md"
						: "border-transparent bg-transparent",
				)}
			>
				<div className="mx-auto flex h-full w-full max-w-[1128px] items-center justify-between px-5 sm:px-6">
					<AppLink
						href="/"
						className="inline-flex shrink-0 items-center gap-2 rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1a56d6]"
						aria-label="GigBlades, inicio"
					>
						<GigbladeMark size={24} className="rounded-[6px]" />
						<span className="text-[18px] font-semibold tracking-[-0.03em] text-[#1b1b18]">
							GigBlades
						</span>
					</AppLink>

					<div className="hidden items-center gap-6 md:flex">
						<nav aria-label="Principal" className="flex items-center gap-6">
							{NAV_LINKS.map((link) => (
								<AppLink
									key={link.href}
									href={link.href}
									onClick={() => setMenuOpen(false)}
									className="text-[14px] font-medium text-[#1b1b18]/75 transition-colors duration-200 motion-reduce:transition-none hover:text-[#1b1b18]"
								>
									{link.label}
								</AppLink>
							))}
						</nav>

						<div className="ml-2 flex items-center gap-2.5">
							<AppLink
								href={panelHref}
								className="rounded-[10px] bg-white px-3.5 py-1.5 text-[14px] font-medium text-[#1b1b18] ring-1 ring-[#e7e5e1] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors duration-200 motion-reduce:transition-none hover:bg-[#f4f4f1]"
							>
								Entrar
							</AppLink>
							<AppLink
								href="/acceso"
								className="rounded-[10px] bg-[#1b1b18] px-3.5 py-1.5 text-[14px] font-medium text-[#fdfdfc] shadow-[0_1px_2px_rgba(0,0,0,0.14),inset_0_1px_0_rgba(255,255,255,0.18)] transition-[background-color,transform] duration-200 ease-out motion-reduce:transition-none hover:bg-[#2c2c28] active:scale-[0.98]"
							>
								Creá tu página
							</AppLink>
						</div>
					</div>

					<button
						type="button"
						className="-mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-[#1b1b18] transition-colors duration-200 motion-reduce:transition-none hover:bg-[#1b1b18]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a56d6] md:hidden"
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
					"absolute inset-x-0 top-[56px] origin-top border-b border-[#e7e5e1] bg-white px-5 pb-6 shadow-[0_18px_40px_rgba(27,27,24,0.10)] transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none md:hidden",
					menuOpen
						? "pointer-events-auto translate-y-0 opacity-100"
						: "pointer-events-none -translate-y-2 opacity-0",
				)}
				aria-hidden={!menuOpen}
				inert={!menuOpen ? true : undefined}
			>
				<nav aria-label="Principal móvil" className="flex flex-col">
					{NAV_LINKS.map((link) => (
						<AppLink
							key={link.href}
							href={link.href}
							onClick={() => setMenuOpen(false)}
							className="flex min-h-12 items-center border-b border-[#f0efec] text-[16px] font-medium text-[#1b1b18] transition-colors duration-200 motion-reduce:transition-none active:text-[#1a56d6]"
						>
							{link.label}
						</AppLink>
					))}
				</nav>

				<div className="mt-5 flex flex-col gap-2.5">
					<AppLink
						href={panelHref}
						onClick={() => setMenuOpen(false)}
						className="flex min-h-11 items-center justify-center rounded-[10px] bg-white px-4 text-[15px] font-medium text-[#1b1b18] ring-1 ring-[#e7e5e1] transition-colors duration-200 motion-reduce:transition-none active:bg-[#f4f4f1]"
					>
						Entrar
					</AppLink>
					<AppLink
						href="/acceso"
						onClick={() => setMenuOpen(false)}
						className="flex min-h-11 items-center justify-center rounded-[10px] bg-[#1b1b18] px-4 text-[15px] font-medium text-[#fdfdfc] transition-[background-color,transform] duration-200 ease-out motion-reduce:transition-none active:scale-[0.99] active:bg-[#2c2c28]"
					>
						Creá tu página
					</AppLink>
				</div>
			</div>
		</header>
	);
}
