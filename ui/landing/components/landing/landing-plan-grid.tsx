"use client";

import { useState } from "react";
import {
	CalendarCheck,
	CreditCard,
	Globe,
	HelpCircle,
	Images,
	MessageCircle,
	Palette,
	ShieldCheck,
	Sparkles,
	type LucideIcon,
} from "lucide-react";
import AppLink from "@/components/app-link";
import { faqItems } from "@/lib/faq-items";
import { planItems } from "@/lib/plan-items";
import { cn } from "@/lib/cn";

type BentoCard = {
	key: string;
	title: string;
	description: string;
	category: string;
	Icon: LucideIcon;
};

function formatAnswer(raw: string): string {
	return raw.replace(/\n+/g, " ");
}

const BENTO_CARDS: readonly BentoCard[] = [
	{
		key: `plan-${planItems[0].id}`,
		title: planItems[0].label,
		description: planItems[0].desc,
		category: "Plan",
		Icon: CreditCard,
	},
	{
		key: `plan-${planItems[1].id}`,
		title: planItems[1].label,
		description: planItems[1].desc,
		category: "Dominio",
		Icon: Globe,
	},
	{
		key: `plan-${planItems[2].id}`,
		title: planItems[2].label,
		description: planItems[2].desc,
		category: "Diseño",
		Icon: Palette,
	},
	{
		key: `plan-${planItems[3].id}`,
		title: planItems[3].label,
		description: planItems[3].desc,
		category: "Contenido",
		Icon: Images,
	},
	{
		key: `plan-${planItems[4].id}`,
		title: planItems[4].label,
		description: planItems[4].desc,
		category: "Bookings",
		Icon: CalendarCheck,
	},
	{
		key: `faq-${faqItems[0].id}`,
		title: faqItems[0].question,
		description: formatAnswer(faqItems[0].answer),
		category: "FAQ",
		Icon: Sparkles,
	},
	{
		key: `faq-${faqItems[2].id}`,
		title: faqItems[2].question,
		description: formatAnswer(faqItems[2].answer),
		category: "FAQ",
		Icon: MessageCircle,
	},
	{
		key: `plan-${planItems[7].id}`,
		title: planItems[7].label,
		description: planItems[7].desc,
		category: "Seguridad",
		Icon: ShieldCheck,
	},
	{
		key: `faq-${faqItems[4].id}`,
		title: faqItems[4].question,
		description: formatAnswer(faqItems[4].answer),
		category: "FAQ",
		Icon: HelpCircle,
	},
] as const;

export function LandingPlanGrid() {
	const [expanded, setExpanded] = useState(false);

	return (
		<section className="py-20 md:py-28 px-5 sm:px-6 max-w-[1128px] mx-auto">
			<div className="mx-auto max-w-[620px] text-center">
				<h2 className="paage-heading text-[32px] leading-[1.1] font-medium tracking-[-1.44px] text-[#1b1b18] md:text-[48px]">
					Todo lo que incluye tu página
				</h2>
				<p className="mt-4 text-[18px] leading-[28px] text-[#1b1b18]">
					Un solo plan sin letras pequeñas: US$ 120 de puesta en marcha y US$
					30 al mes. El dominio propio va por tu cuenta.
				</p>
			</div>

			<div className="relative mt-12">
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
					{BENTO_CARDS.map((card, index) => {
						const isTeaserRow = index >= 6;
						const Icon = card.Icon;

						return (
							<article
								key={card.key}
								className={cn(
									"rounded-[16px] border border-[#eeeeec] bg-white p-6 flex flex-col justify-between gap-6 transition-opacity duration-200 motion-reduce:transition-none",
									!expanded && isTeaserRow && "opacity-60",
								)}
							>
								<div>
									<h3 className="text-[16px] font-medium leading-[1.35] text-[#1b1b18]">
										{card.title}
									</h3>
									<p className="mt-2.5 text-[14px] leading-[1.55] text-[#706f6c]">
										{card.description}
									</p>
								</div>

								<div className="flex items-center gap-2.5">
									<span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(0,129,241,0.1)] bg-[#f7fbff] px-2 py-0.5 text-[11px] font-medium text-[#0081f1]">
										<Icon className="h-3 w-3" aria-hidden="true" />
										<span>{card.category}</span>
									</span>
								</div>
							</article>
						);
					})}
				</div>

				{!expanded && (
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#f9f9f8] via-[#f9f9f8]/90 to-transparent"
					/>
				)}
			</div>

			<div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-4">
				<button
					type="button"
					onClick={() => setExpanded((prev) => !prev)}
					aria-expanded={expanded}
					className="paage-btn-secondary h-9 cursor-pointer touch-manipulation px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f9f9f8]"
				>
					{expanded ? "Ver menos" : "Ver todo"}
				</button>

				<AppLink
					href="/pricing"
					className="text-[14px] font-medium text-[#706f6c] underline decoration-[#d6d4cf] underline-offset-4 transition-colors duration-150 hover:text-[#1b1b18] hover:decoration-[#1b1b18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] rounded-sm motion-reduce:transition-none"
				>
					Ver detalle en Precios
				</AppLink>
			</div>
		</section>
	);
}

export default LandingPlanGrid;
