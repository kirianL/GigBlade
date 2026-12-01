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
				<h2 className="text-[34px] sm:text-[42px] md:text-[48px] leading-[1.08] font-medium tracking-[-0.03em] text-[#1b1b18]">
					Todo claro desde el día uno
				</h2>
				<p className="mt-4 text-[16px] leading-[1.55] text-[#706f6c]">
					Un solo plan transparente: US$ 120 para dejar tu página lista y US$
					30 al mes. El dominio lo comprás vos, aparte.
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
									"rounded-[16px] bg-white p-6 ring-1 ring-[#eeeeec] flex flex-col justify-between gap-6 transition-opacity duration-200 motion-reduce:transition-none",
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
									<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e8f2ff] text-[#1a56d6]">
										<Icon className="h-3.5 w-3.5" aria-hidden="true" />
									</span>
									<span className="text-[13px] font-medium text-[#706f6c]">
										{card.category}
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
					className="cursor-pointer touch-manipulation rounded-full bg-white px-5 py-2 text-[14px] font-medium text-[#1b1b18] ring-1 ring-[#e7e5e1] shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-[background-color,box-shadow] duration-150 hover:bg-[#f4f4f1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a56d6] motion-reduce:transition-none"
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
