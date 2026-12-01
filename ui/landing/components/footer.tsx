import {
	CalendarCheck,
	Globe,
	LayoutDashboard,
	Palette,
	ShieldCheck,
	Smartphone,
} from "lucide-react";
import AppLink from "./app-link";
import { GigbladeMark } from "@/panel/GigbladeMark";
import { getDashboardSignInUrl } from "@/lib/dashboard-url";

const PRODUCT_LINKS = [
	{
		label: "Página móvil",
		href: "/#resumen",
		Icon: Smartphone,
		tint: "#1a56d6",
	},
	{
		label: "Sitio completo",
		href: "/#resumen",
		Icon: Globe,
		tint: "#7c3aed",
	},
	{
		label: "Bookings",
		href: "/#bookings",
		Icon: CalendarCheck,
		tint: "#0f172a",
	},
	{
		label: "Panel DJ",
		href: "/#panel",
		Icon: LayoutDashboard,
		tint: "#1a56d6",
	},
	{ label: "Temas", href: "/#panel", Icon: Palette, tint: "#7c3aed" },
] as const;

const linkClass =
	"inline-flex items-center text-[14px] leading-[1.5] text-[#52524e] transition-colors duration-200 motion-reduce:transition-none hover:text-[#1b1b18]";

export default function Footer() {
	const panelHref = getDashboardSignInUrl();

	return (
		<footer className="relative w-full overflow-hidden border-t border-[#eeeeec] bg-[#f9f9f8] text-[#1b1b18]">
			<div className="mx-auto grid w-full max-w-[1128px] grid-cols-1 gap-10 px-5 pt-16 pb-12 sm:px-6 md:grid-cols-12">
				<div className="md:col-span-4">
					<AppLink
						href="/"
						className="inline-flex items-center gap-2 rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1a56d6]"
						aria-label="GigBlades, inicio"
					>
						<GigbladeMark size={26} className="rounded-[6px]" />
						<span className="text-[17px] font-semibold tracking-[-0.03em]">
							GigBlades
						</span>
					</AppLink>
					<p className="mt-4 max-w-[260px] text-[14px] leading-[1.6] text-[#52524e]">
						Página propia, bookings y panel para DJs en Costa Rica.
					</p>
					<a
						href="mailto:hola@gigblade.com"
						className="mt-4 inline-block text-[14px] font-medium text-[#1b1b18] underline decoration-[#d9d7d2] underline-offset-4 transition-colors duration-200 motion-reduce:transition-none hover:decoration-[#1b1b18]"
					>
						hola@gigblade.com
					</a>
				</div>

				<div className="grid grid-cols-2 gap-8 text-[14px] sm:grid-cols-3 md:col-span-8">
					<div>
						<h2 className="text-[12px] font-semibold tracking-[0.12em] text-[#1b1b18]/55 uppercase">
							Producto
						</h2>
						<ul className="mt-4 flex flex-col gap-3">
							{PRODUCT_LINKS.map((item) => (
								<li key={`${item.label}-${item.href}`}>
									<AppLink
										href={item.href}
										className="group inline-flex items-center gap-2 text-[14px] leading-[1.5] text-[#52524e] transition-colors duration-200 motion-reduce:transition-none hover:text-[#1b1b18]"
									>
										<span
											className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px]"
											style={{ backgroundColor: item.tint }}
											aria-hidden="true"
										>
											<item.Icon
												className="h-2.5 w-2.5 text-white"
												strokeWidth={2.4}
												aria-hidden="true"
											/>
										</span>
										<span>{item.label}</span>
									</AppLink>
								</li>
							))}
						</ul>
					</div>

					<div>
						<h2 className="text-[12px] font-semibold tracking-[0.12em] text-[#1b1b18]/55 uppercase">
							Plataforma
						</h2>
						<ul className="mt-4 flex flex-col gap-3">
							<li>
								<AppLink href="/pricing" className={linkClass}>
									Precios
								</AppLink>
							</li>
							<li>
								<AppLink href="/acceso" className={linkClass}>
									Agendar reunión
								</AppLink>
							</li>
							<li>
								<AppLink href={panelHref} className={linkClass}>
									Entrar al panel
								</AppLink>
							</li>
							<li>
								<AppLink href="/#djs" className={linkClass}>
									DJs en vivo
								</AppLink>
							</li>
						</ul>
					</div>

					<div>
						<h2 className="text-[12px] font-semibold tracking-[0.12em] text-[#1b1b18]/55 uppercase">
							Legal y soporte
						</h2>
						<ul className="mt-4 flex flex-col gap-3">
							<li>
								<AppLink href="/terms" className={linkClass}>
									Términos de servicio
								</AppLink>
							</li>
							<li>
								<AppLink href="/privacy" className={linkClass}>
									Política de privacidad
								</AppLink>
							</li>
							<li>
								<a href="mailto:hola@gigblade.com" className={linkClass}>
									hola@gigblade.com
								</a>
							</li>
						</ul>
					</div>
				</div>
			</div>

			<div className="relative w-full overflow-hidden bg-gradient-to-b from-[#f9f9f8] via-[#dceaff] to-[#1a56d6] pt-8">
				<div className="mx-auto flex w-full max-w-[1128px] flex-wrap items-center justify-between gap-4 px-5 pb-8 text-[13px] text-[#1b1b18]/75 sm:px-6">
					<div className="flex flex-wrap items-center gap-4">
						<span>© 2026 GigBlades</span>
						<span>Costa Rica</span>
					</div>
					<div className="flex flex-wrap items-center gap-3">
						<span className="inline-flex items-center gap-1.5">
							<ShieldCheck
								className="h-3.5 w-3.5"
								strokeWidth={1.8}
								aria-hidden="true"
							/>
							Hosting y SSL incluidos
						</span>
						<span className="rounded-full border border-[#1b1b18]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#1b1b18]/65">
							USD
						</span>
						<span className="rounded-full border border-[#1b1b18]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#1b1b18]/65">
							Español (CR)
						</span>
					</div>
				</div>

				<div
					aria-hidden="true"
					className="w-full overflow-hidden pt-2 text-center leading-[0.78] select-none"
				>
					<span className="inline-block translate-y-[22%] font-sans text-[clamp(4.4rem,16.5vw,14rem)] font-semibold tracking-[-0.045em] text-white/35">
						GigBlades
					</span>
				</div>
			</div>
		</footer>
	);
}
