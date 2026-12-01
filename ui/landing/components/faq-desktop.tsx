"use client";

import { MessageCircleQuestion, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { faqItems } from "@/lib/faq-items";
import { cn } from "@/lib/utils";

type FaqItem = (typeof faqItems)[number];

function FaqRow({
	faq,
	isOpen,
	onToggle,
}: {
	faq: FaqItem;
	isOpen: boolean;
	onToggle: () => void;
}) {
	const panelId = `faq-panel-${faq.id}`;
	const triggerId = `faq-trigger-${faq.id}`;

	return (
		<div className="border-b border-[#eeeeec] py-3 last:border-b-0 last:pb-0">
			<button
				id={triggerId}
				type="button"
				onClick={onToggle}
				aria-expanded={isOpen}
				aria-controls={panelId}
				className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg py-4 text-left text-[16px] leading-6 font-medium text-[#1b1b18] transition-colors duration-150 motion-reduce:transition-none hover:text-[#1b1b18]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]"
			>
				<span className="min-w-0 flex-1 text-pretty">{faq.question}</span>
				<span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center text-[#706f6c]">
					<Plus
						className={cn(
							"h-4 w-4 transition-opacity duration-200 motion-reduce:transition-none",
							isOpen ? "opacity-0" : "opacity-100",
						)}
						strokeWidth={1.9}
						aria-hidden="true"
					/>
					<Minus
						className={cn(
							"absolute h-4 w-4 transition-opacity duration-200 motion-reduce:transition-none",
							isOpen ? "opacity-100" : "opacity-0",
						)}
						strokeWidth={1.9}
						aria-hidden="true"
					/>
				</span>
			</button>

			<div
				id={panelId}
				role="region"
				aria-labelledby={triggerId}
				className={cn(
					"grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
					isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
				)}
			>
				<div className="overflow-hidden">
					<div className="flex flex-col gap-3 pb-4 text-[15px] leading-6 text-[#706f6c] text-pretty">
						{faq.answer.split("\n\n").map((paragraph) => (
							<p key={paragraph.slice(0, 24)}>{paragraph}</p>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}

export default function FAQDesktop() {
	const [openId, setOpenId] = useState<number | null>(faqItems[0]?.id ?? null);

	return (
		<section
			aria-labelledby="faq-heading"
			className="relative flex w-full flex-col items-center bg-[#f9f9f8] px-4 py-20"
		>
			<div className="flex w-full max-w-[720px] flex-col gap-10">
				<div className="flex flex-col items-center gap-4 text-center">
					<div className="paage-eyebrow">
						<MessageCircleQuestion
							className="size-3.5"
							strokeWidth={2}
							aria-hidden="true"
						/>
						<span>FAQ</span>
					</div>

					<h2
						id="faq-heading"
						className="paage-heading text-[32px] leading-[1.1] font-medium tracking-[-1.44px] text-[#1b1b18] md:text-[48px]"
					>
						¿Tenés dudas?
					</h2>

					<p className="max-w-[540px] text-[18px] leading-[28px] text-[#1b1b18] text-balance">
						Lo que más nos preguntan los DJs antes de empezar con su página.
					</p>
				</div>

				<div className="flex flex-col">
					{faqItems.map((faq) => (
						<FaqRow
							key={faq.id}
							faq={faq}
							isOpen={openId === faq.id}
							onToggle={() => setOpenId(openId === faq.id ? null : faq.id)}
						/>
					))}
				</div>
			</div>
		</section>
	);
}
