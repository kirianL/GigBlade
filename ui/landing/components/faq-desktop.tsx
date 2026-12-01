"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { faqItems } from "@/lib/faq-items";
import { cn } from "@/lib/utils";

type FaqItem = (typeof faqItems)[number];

function FaqCard({
	faq,
	isOpen,
	onToggle,
}: {
	faq: FaqItem;
	isOpen: boolean;
	onToggle: () => void;
}) {
	return (
		<div className="overflow-hidden rounded-[16px] bg-white ring-1 ring-[#eeeeec] transition-shadow duration-200 ease-out motion-reduce:transition-none hover:shadow-[0_4px_16px_rgba(27,27,24,0.06)]">
			<button
				type="button"
				onClick={onToggle}
				aria-expanded={isOpen}
				className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1a56d6]"
			>
				<span
					className={cn(
						"text-[15px] leading-[1.4] transition-colors duration-200 motion-reduce:transition-none sm:text-[16px]",
						isOpen
							? "font-semibold text-[#1b1b18]"
							: "font-medium text-[#1b1b18]/85",
					)}
				>
					{faq.question}
				</span>
				<span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center text-[#1b1b18]/55">
					<Plus
						className={cn(
							"h-4 w-4 transition-opacity duration-200 motion-reduce:transition-none",
							isOpen ? "opacity-0" : "opacity-100",
						)}
						aria-hidden="true"
					/>
					<Minus
						className={cn(
							"absolute h-4 w-4 transition-opacity duration-200 motion-reduce:transition-none",
							isOpen ? "opacity-100" : "opacity-0",
						)}
						aria-hidden="true"
					/>
				</span>
			</button>

			<div
				className={cn(
					"grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
					isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
				)}
			>
				<div className="overflow-hidden">
					<div className="flex flex-col gap-3 px-5 pb-5 text-[14px] leading-[1.65] text-[#52524e]">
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
	const [openId, setOpenId] = useState<number | null>(3);

	return (
		<section className="w-full bg-[#f9f9f8] px-5 py-16 sm:px-6 lg:py-20">
			<div className="mx-auto grid w-full max-w-[1128px] grid-cols-1 gap-8 lg:grid-cols-[300px_1fr] lg:gap-16">
				<div className="lg:sticky lg:top-24 lg:self-start">
					<p className="text-[12px] font-semibold tracking-[0.14em] text-[#1a56d6] uppercase">
						FAQ
					</p>
					<h2 className="mt-3 text-[32px] leading-[1.05] font-semibold tracking-[-0.035em] text-[#1b1b18]">
						Preguntas
						<br />
						frecuentes
					</h2>
					<p className="mt-4 max-w-[260px] text-[14px] leading-[1.6] text-[#706f6c]">
						Lo que más nos preguntan los DJs antes de empezar.
					</p>
				</div>

				<div className="flex flex-col gap-3">
					{faqItems.map((faq) => (
						<FaqCard
							key={faq.id}
							faq={faq}
							isOpen={openId === faq.id}
							onToggle={() =>
								setOpenId(openId === faq.id ? null : faq.id)
							}
						/>
					))}
				</div>
			</div>
		</section>
	);
}
