"use client";

import {
	BadgeCheck,
	CalendarCheck,
	CalendarX2,
	Check,
	Database,
	Globe,
	Image,
	KeyRound,
	LayoutGrid,
	LayoutTemplate,
	Lock,
	MessageSquare,
	Palette,
	Receipt,
	Share2,
	ShieldCheck,
	SlidersHorizontal,
	Smartphone,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import AppLink from "./app-link";
import { Toggle } from "./designs-here/toggle";
import { cn } from "@/lib/utils";

type CardFeature = {
	icon: LucideIcon;
	label: string;
};

type ComparisonRow = {
	title: string;
	description: string;
	separate: string;
};

const SETUP_FEATURES: readonly CardFeature[] = [
	{
		icon: Palette,
		label: "Tres temas listos: Claro, Oscuro y Party",
	},
	{
		icon: LayoutTemplate,
		label: "Bio, fotos, agenda y sets configurados",
	},
	{
		icon: CalendarCheck,
		label: "Formulario directo de bookings",
	},
	{
		icon: Share2,
		label: "Redes musicales completas en un solo lugar",
	},
	{
		icon: Image,
		label: "Fotos optimizadas a WebP",
	},
];

const PLAN_FEATURES: readonly CardFeature[] = [
	{
		icon: Smartphone,
		label: "Móvil y escritorio listos para compartir",
	},
	{
		icon: SlidersHorizontal,
		label: "Panel propio editable sin código",
	},
	{
		icon: MessageSquare,
		label: "Bookings por panel, correo y WhatsApp",
	},
	{
		icon: ShieldCheck,
		label: "Hosting rápido y SSL automático",
	},
	{
		icon: Database,
		label: "Datos aislados por DJ",
	},
	{
		icon: BadgeCheck,
		label: "Cero comisiones por booking",
	},
];

const DOMAIN_FEATURES: readonly CardFeature[] = [
	{
		icon: KeyRound,
		label: "Propiedad 100% tuya, sin intermediarios",
	},
	{
		icon: Receipt,
		label: "Sin cargos extra en setup ni mensualidad",
	},
	{
		icon: Globe,
		label: "Conectá .com, .cr o .dev directo",
	},
	{
		icon: Lock,
		label: "HTTPS automático al apuntar DNS",
	},
	{
		icon: CalendarX2,
		label: "Cancelá la mensualidad cuando querás",
	},
];

const COMPARISON_ROWS: readonly ComparisonRow[] = [
	{
		title: "Sitio oficial y link en bio",
		description:
			"Tu página propia en móvil y escritorio lista para compartir en redes y press kits.",
		separate: "Bio genérica",
	},
	{
		title: "Formulario de bookings y WhatsApp",
		description:
			"Recibí consultas de eventos en tu panel, por correo o directo a tu teléfono.",
		separate: "Formulario externo",
	},
	{
		title: "Agenda de fechas y sets",
		description:
			"Mostrá tus próximas presentaciones y mixes en orden sin depender de mensajes sueltos.",
		separate: "DM dispersos",
	},
	{
		title: "Panel editable y WebP",
		description:
			"Actualizá bio, fotos y enlaces cuando querás con compresión automática de imágenes.",
		separate: "Web DIY sin soporte",
	},
	{
		title: "Hosting, SSL y datos aislados",
		description:
			"Seguridad, certificado HTTPS y espacio propio incluidos en tu mensualidad.",
		separate: "Hosting aparte",
	},
];

function FeatureList({ features }: { features: readonly CardFeature[] }) {
	return (
		<ul className="flex flex-col gap-3">
			{features.map((feature) => {
				const Icon = feature.icon;
				return (
					<li
						key={feature.label}
						className="flex items-start gap-2.5 text-[14px] leading-5 text-[#1b1b18]"
					>
						<Icon
							className="mt-0.5 size-4 shrink-0 text-[#706f6c]"
							strokeWidth={1.75}
							aria-hidden="true"
						/>
						<span>{feature.label}</span>
					</li>
				);
			})}
		</ul>
	);
}

export default function Pricing() {
	const [showYearly, setShowYearly] = useState(false);

	return (
		<>
			<section
				id="pricing"
				className="w-full scroll-mt-20 bg-[#f9f9f8] px-4 pt-28 pb-16 sm:px-6 sm:pt-32"
			>
				<div className="mx-auto flex w-full max-w-[1006px] flex-col items-center">
					<h1 className="paage-heading text-center text-[40px] leading-[40px] font-medium tracking-[-1.86px] text-[#1b1b18] md:text-[62px] md:leading-[1.1]">
						Un solo plan.
						<br />
						Todo listo para tu música.
					</h1>

					<p className="mt-5 text-center text-[18px] leading-[28px] text-[#1b1b18]">
						Precios simples y transparentes.
						<br />
						Sin comisiones por booking ni costos ocultos.
					</p>

					<div className="mt-8 flex items-center justify-center gap-2.5 text-[13px] sm:gap-3 sm:text-[14px]">
						<button
							type="button"
							onClick={() => setShowYearly(false)}
							className={cn(
								"shrink-0 cursor-pointer whitespace-nowrap font-medium transition-colors duration-150 motion-reduce:transition-none",
								!showYearly ? "text-[#1b1b18]" : "text-[#706f6c]",
							)}
						>
							Vista mensual
						</button>

						<span className="inline-flex shrink-0 text-[11px]">
							<Toggle
								checked={showYearly}
								onChange={setShowYearly}
								label="Alternar entre vista mensual y vista anual"
							/>
						</span>

						<div className="flex flex-col items-start text-left leading-tight">
							<button
								type="button"
								onClick={() => setShowYearly(true)}
								className={cn(
									"shrink-0 cursor-pointer whitespace-nowrap font-medium transition-colors duration-150 motion-reduce:transition-none",
									showYearly ? "text-[#1b1b18]" : "text-[#706f6c]",
								)}
							>
								Vista anual
							</button>
							<span className="mt-0.5 text-[13px] font-medium text-[#0081f1]">
								{showYearly
									? "US$ 360 al año (12 meses de US$ 30)"
									: "Dominio aparte, 100% tuyo"}
							</span>
						</div>
					</div>

					<div className="mx-auto mt-12 grid w-full max-w-[1006px] grid-cols-1 items-stretch gap-5 md:grid-cols-3">
						{/* Card 1: Puesta en marcha */}
						<article className="relative z-0 flex w-full flex-1 flex-col overflow-hidden rounded-2xl border border-[#e7e5e1] bg-[rgba(41,41,5,0.03)] bg-top bg-no-repeat shadow-[0px_2px_4px_rgba(0,0,0,0.05)]">
							<div className="relative z-0 -mx-px -mt-px flex min-h-[105px] flex-col gap-2 border-x border-t border-[#e7e5e1] p-5">
								<h2 className="text-[15px] leading-5 font-medium text-[#1b1b18]">
									Puesta en marcha
								</h2>
								<div className="mt-auto flex items-baseline gap-1.5">
									<span className="text-2xl leading-none font-semibold tracking-[-0.02em] text-[#1b1b18]">
										US$ 120
									</span>
									<span className="text-sm text-[#706f6c]">pago único</span>
								</div>
							</div>

							<div className="-mx-px -mb-px flex flex-1 flex-col gap-5 rounded-2xl border border-[#e7e5e1] bg-white p-5">
								<p className="text-[14px] leading-5 text-[#706f6c]">
									Dejamos tu sitio oficial diseñado, conectado y publicado desde
									el día uno.
								</p>

								<AppLink
									href="/acceso"
									className="paage-btn-secondary h-10 w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]"
								>
									Agendar reunión
								</AppLink>

								<FeatureList features={SETUP_FEATURES} />
							</div>
						</article>

						{/* Card 2: Featured Plan DJ */}
						<article
							className="relative z-0 flex w-full flex-1 flex-col overflow-hidden rounded-2xl border border-[#e7e5e1] bg-[#f4f8ff] bg-[length:100%_auto] bg-top bg-no-repeat shadow-[0px_2px_4px_rgba(0,0,0,0.05)]"
							style={{
								backgroundImage:
									"url(/images/showcase/pricing-featured-gradient.webp)",
							}}
						>
							<div className="relative z-0 -mx-px -mt-px flex min-h-[105px] flex-col gap-2 border-x border-t border-[#e7e5e1] p-5">
								<div className="flex items-center justify-between gap-2">
									<h2 className="text-[15px] leading-5 font-medium text-[#1b1b18]">
										Plan DJ
									</h2>
									<span className="paage-popular-badge">Principal</span>
								</div>
								<div className="mt-auto flex items-baseline gap-1.5">
									<span className="text-2xl leading-none font-semibold tracking-[-0.02em] text-[#1b1b18]">
										{showYearly ? "US$ 360" : "US$ 30"}
									</span>
									<span className="text-sm text-[#706f6c]">
										{showYearly ? "/ año" : "/ mes"}
									</span>
								</div>
							</div>

							<div className="-mx-px -mb-px flex flex-1 flex-col gap-5 rounded-2xl border border-[#e7e5e1] bg-white p-5">
								<p className="text-[14px] leading-5 text-[#706f6c]">
									Tu página activa, panel editable sin código, hosting rápido y
									seguridad continua.
								</p>

								<AppLink
									href="/acceso"
									className="paage-btn-primary h-10 w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]"
								>
									Empezá ahora
								</AppLink>

								<FeatureList features={PLAN_FEATURES} />
							</div>
						</article>

						{/* Card 3: Tu dominio */}
						<article className="relative z-0 flex w-full flex-1 flex-col overflow-hidden rounded-2xl border border-[#e7e5e1] bg-[rgba(41,41,5,0.03)] bg-top bg-no-repeat shadow-[0px_2px_4px_rgba(0,0,0,0.05)]">
							<div className="relative z-0 -mx-px -mt-px flex min-h-[105px] flex-col gap-2 border-x border-t border-[#e7e5e1] p-5">
								<h2 className="text-[15px] leading-5 font-medium text-[#1b1b18]">
									Tu dominio
								</h2>
								<div className="mt-auto flex items-baseline gap-1.5">
									<span className="text-2xl leading-none font-semibold tracking-[-0.02em] text-[#1b1b18]">
										Aparte
									</span>
									<span className="text-sm text-[#706f6c]">a tu nombre</span>
								</div>
							</div>

							<div className="-mx-px -mb-px flex flex-1 flex-col gap-5 rounded-2xl border border-[#e7e5e1] bg-white p-5">
								<p className="text-[14px] leading-5 text-[#706f6c]">
									Comprás tu dominio en el registrador que prefirás; nosotros lo
									conectamos.
								</p>

								<AppLink
									href="/acceso"
									className="paage-btn-secondary h-10 w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]"
								>
									Consultar conexión
								</AppLink>

								<FeatureList features={DOMAIN_FEATURES} />
							</div>
						</article>
					</div>
				</div>
			</section>

			<section
				aria-labelledby="todo-en-uno-heading"
				className="flex w-full flex-col items-center gap-10 bg-[#f9f9f8] px-4 py-16 md:py-20"
			>
				<div className="flex flex-col items-center gap-4 text-center">
					<div className="paage-eyebrow">
						<LayoutGrid
							className="size-3.5"
							strokeWidth={2}
							aria-hidden="true"
						/>
						<span>Todo en uno</span>
					</div>

					<h2
						id="todo-en-uno-heading"
						className="paage-heading max-w-[640px] text-center text-[32px] leading-[1.1] font-medium tracking-[-1.44px] text-balance text-[#1b1b18] md:text-[48px]"
					>
						Un solo GigBlades en lugar de herramientas sueltas
					</h2>

					<p className="max-w-[640px] text-center text-[18px] leading-[28px] text-balance text-[#1b1b18]">
						Centralizá tu sitio oficial, bookings, agenda y hosting en un único
						panel pensado para tu proyecto musical.
					</p>
				</div>

				<div className="w-full max-w-[1006px] overflow-x-auto rounded-[24px] border border-[#eeeeec] bg-white p-4 lg:p-10">
					<table className="w-full min-w-[520px] table-fixed border-separate border-spacing-0">
						<colgroup>
							<col className="w-[48%]" />
							<col className="w-[26%]" />
							<col className="w-[26%]" />
						</colgroup>
						<thead>
							<tr>
								<th
									scope="col"
									className="border-b border-[#eeeeec] pr-4 pb-5 text-left align-bottom text-[13px] font-medium text-[#706f6c]"
								>
									Comparar
								</th>
								<th
									scope="col"
									className="rounded-t-2xl border-x-[1.5px] border-t-[1.5px] border-[#0081f1] bg-[rgba(0,129,241,0.04)] px-4 py-5 text-center align-bottom shadow-[inset_0_-1px_0_#eeeeec]"
								>
									<span className="paage-heading block text-[18px] leading-6 font-medium tracking-[-0.02em] text-[#1b1b18]">
										GigBlades
									</span>
									<span className="mt-1 block text-[11px] font-semibold tracking-[0.08em] text-[#0081f1] uppercase">
										TODO EN UNO
									</span>
								</th>
								<th
									scope="col"
									className="border-b border-[#eeeeec] px-4 py-5 text-center align-bottom"
								>
									<span className="paage-heading block text-[18px] leading-6 font-medium tracking-[-0.02em] text-[#1b1b18]">
										Por separado
									</span>
									<span className="mt-1 block text-[11px] font-semibold tracking-[0.08em] text-[#706f6c] uppercase">
										MÚLTIPLES CUENTAS
									</span>
								</th>
							</tr>
						</thead>
						<tbody>
							{COMPARISON_ROWS.map((row, index) => {
								const isLast = index === COMPARISON_ROWS.length - 1;

								return (
									<tr key={row.title}>
										<td
											className={cn(
												"py-5 pr-4 align-middle",
												!isLast && "border-b border-[#eeeeec]",
											)}
										>
											<p className="text-[15px] leading-5 font-medium text-[#1b1b18]">
												{row.title}
											</p>
											<p className="mt-1 text-[13px] leading-5 text-[#706f6c]">
												{row.description}
											</p>
										</td>
										<td
											className={cn(
												"border-x-[1.5px] border-[#0081f1] bg-[rgba(0,129,241,0.04)] px-4 py-5 text-center align-middle",
												isLast
													? "rounded-b-2xl border-b-[1.5px] shadow-none"
													: "shadow-[inset_0_-1px_0_#eeeeec]",
											)}
										>
											<span
												className="mx-auto inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0081f1] text-white"
												aria-label="Incluido en GigBlades"
											>
												<Check
													className="h-3.5 w-3.5"
													strokeWidth={2.6}
													aria-hidden="true"
												/>
											</span>
										</td>
										<td
											className={cn(
												"border-b border-[#eeeeec] px-4 py-5 text-center align-middle",
												isLast && "border-b-0",
											)}
										>
											<span className="inline-flex items-center rounded-full bg-[#f1f0ed] px-2.5 py-1 text-[12px] font-medium text-[#1b1b18]">
												{row.separate}
											</span>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			</section>
		</>
	);
}
