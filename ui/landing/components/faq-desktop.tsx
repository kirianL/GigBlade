"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { getDictionary, type FaqItem } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";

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
				className="flex w-full cursor-pointer touch-manipulation items-center justify-between gap-4 rounded-lg py-4 text-left text-[16px] leading-6 font-medium text-[#1b1b18] transition-colors duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]"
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

export default function FAQDesktop({
	locale = DEFAULT_LOCALE,
}: {
	locale?: Locale;
}) {
	const dict = getDictionary(locale).faq;
	const [openId, setOpenId] = useState<number | null>(dict.items[0]?.id ?? null);

	return (
		<section
			aria-labelledby="faq-heading"
			className="relative flex w-full flex-col items-center bg-[#f9f9f8] px-4 py-20"
		>
			<div className="flex w-full max-w-[720px] flex-col gap-10">
				<div className="flex flex-col items-center gap-4 text-center">
					<h2
						id="faq-heading"
						className="paage-heading text-[32px] leading-[1.1] font-medium tracking-[-1.44px] text-balance text-[#1b1b18] md:text-[48px]"
					>
						{dict.heading}
					</h2>

					<p className="max-w-[540px] text-[17px] leading-[27px] text-balance text-[#575652] sm:text-[18px] sm:leading-[28px]">
						{dict.subtitle}
					</p>
				</div>

				<div className="flex flex-col">
					{dict.items.map((faq) => (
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
