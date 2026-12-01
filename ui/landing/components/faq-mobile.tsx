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
		<div className="overflow-hidden rounded-[16px] bg-white ring-1 ring-[#eeeeec]">
			<button
				type="button"
				onClick={onToggle}
				aria-expanded={isOpen}
				className="flex w-full items-start justify-between gap-4 px-4 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1a56d6]"
			>
				<span
					className={cn(
						"min-w-0 flex-1 text-[15px] leading-[1.4] text-pretty transition-colors duration-200 motion-reduce:transition-none",
						isOpen
							? "font-semibold text-[#1b1b18]"
							: "font-medium text-[#1b1b18]/85",
					)}
				>
					{faq.question}
				</span>
				<span className="relative mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center text-[#1b1b18]/55">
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
					<div className="flex flex-col gap-3 px-4 pb-4 text-[14px] leading-[1.65] text-[#52524e] text-pretty">
						{faq.answer.split("\n\n").map((paragraph) => (
							<p key={paragraph.slice(0, 24)}>{paragraph}</p>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}

export default function FAQMobile() {
	const [openId, setOpenId] = useState<number | null>(3);

	return (
		<section className="w-full bg-[#f9f9f8] px-5 py-12 sm:px-6">
			<div className="mx-auto flex w-full max-w-[560px] flex-col">
				<p className="text-[12px] font-semibold tracking-[0.14em] text-[#1a56d6] uppercase">
					FAQ
				</p>
				<h2 className="mt-3 text-[28px] leading-[1.05] font-semibold tracking-[-0.035em] text-[#1b1b18]">
					Preguntas frecuentes
				</h2>
				<p className="mt-3 text-[14px] leading-[1.6] text-[#706f6c]">
					Lo que más nos preguntan los DJs antes de empezar.
				</p>

				<div className="mt-6 flex flex-col gap-2.5">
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
