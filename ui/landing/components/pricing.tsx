"use client";

import { ArrowRight, Check } from "lucide-react";
import AppLink from "./app-link";

type PlanFeature = { label: string; note?: string };

const FEATURES: PlanFeature[] = [
	{ label: "Página móvil con tu bio, fotos, agenda y sets" },
	{
		label: "Tres temas",
		note: "claro, oscuro y party",
	},
	{
		label: "Bookings",
		note: "correo, teléfono y enlace de WhatsApp",
	},
	{
		label: "Tus redes en un solo lugar",
		note: "Instagram, TikTok, YouTube, Facebook, X, SoundCloud y Spotify",
	},
	{ label: "Panel para editar tu contenido" },
	{
		label: "Hosting, SSL y seguridad",
		note: "van incluidos en la mensualidad de US$ 30",
	},
	{ label: "Tus datos van separados de los de otros DJs" },
	{
		label: "Dominio",
		note: "lo comprás vos, aparte",
	},
];

export default function Pricing() {
	return (
		<section
			id="pricing"
			className="w-full scroll-mt-20 bg-[#f9f9f8] px-5 pt-28 pb-16 sm:px-6"
		>
			<div className="mx-auto flex w-full max-w-[1128px] flex-col items-center">
				<p className="text-[12px] font-semibold tracking-[0.14em] text-[#1a56d6] uppercase">
					Precios
				</p>

				<h1 className="mt-3 text-center text-[36px] leading-[1.02] font-semibold tracking-[-0.04em] text-[#1b1b18] sm:text-[52px]">
					Un solo plan.
				</h1>

				<p className="mt-4 max-w-[540px] text-center text-[15px] leading-[1.6] text-[#52524e] text-pretty sm:text-[16px]">
					US$ 120 para dejar tu página lista. Después US$ 30 al mes por la
					página, el panel, hosting y seguridad. El dominio lo comprás vos,
					aparte.
				</p>

				<div className="mt-10 w-full max-w-[520px] rounded-[20px] bg-white p-6 ring-1 ring-[#e7e5e1] shadow-[0_8px_24px_rgba(0,0,0,0.05)] sm:p-8">
					<span className="inline-flex items-center rounded-full bg-[#eef3ff] px-3 py-1 text-[12px] font-medium text-[#1a56d6]">
						US$ 120 pago inicial
					</span>

					<div className="mt-5 flex items-baseline gap-1.5">
						<span className="text-[40px] leading-none font-semibold tracking-[-0.04em] text-[#1b1b18]">
							$30
						</span>
						<span className="text-[15px] font-medium text-[#706f6c]">
							/mes
						</span>
					</div>
					<p className="mt-2 text-[13px] leading-[1.5] text-[#706f6c]">
						Página, panel, hosting y seguridad.
					</p>

					<div className="mt-6 h-px w-full bg-[#eeeeec]" aria-hidden="true" />

					<ul className="mt-6 flex flex-col gap-3">
						{FEATURES.map((feature) => (
							<li
								key={feature.label}
								className="flex items-start gap-2.5"
							>
								<Check
									className="mt-0.5 h-4 w-4 shrink-0 text-[#1a56d6]"
									strokeWidth={2.4}
									aria-hidden="true"
								/>
								<span className="text-[14px] leading-[1.55] text-[#3f3f3b]">
									{feature.label}
									{feature.note && (
										<span className="block text-[13px] text-[#706f6c]">
											{feature.note}
										</span>
									)}
								</span>
							</li>
						))}
					</ul>

					<AppLink
						href="/acceso"
						className="mt-8 flex min-h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[#1b1b18] px-5 text-[15px] font-medium text-[#fdfdfc] shadow-[0_1px_2px_rgba(0,0,0,0.14),inset_0_1px_0_rgba(255,255,255,0.18)] transition-[background-color,transform] duration-200 ease-out motion-reduce:transition-none hover:bg-[#2c2c28] active:scale-[0.99]"
					>
						Empezá ahora
						<ArrowRight className="h-4 w-4" aria-hidden="true" />
					</AppLink>
				</div>

				<p className="mt-5 max-w-[420px] text-center text-[13px] leading-[1.6] text-[#706f6c]">
					Sin contrato de permanencia. Podés dejar la mensualidad cuando
					quieras.
				</p>
			</div>
		</section>
	);
}
