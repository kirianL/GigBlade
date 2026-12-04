import {
	BadgeCheck,
	CalendarCheck,
	CalendarX2,
	Check,
	Database,
	Globe,
	Image as ImageIcon,
	KeyRound,
	LayoutTemplate,
	Lock,
	MessageSquare,
	Palette,
	Receipt,
	Share2,
	ShieldCheck,
	SlidersHorizontal,
	Smartphone,
	type LucideIcon,
} from "lucide-react";
import { GbButtonLink } from "@/components/ui/gb-button";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";
import AppLink from "./app-link";

const SETUP_ICONS: readonly LucideIcon[] = [
	Palette,
	LayoutTemplate,
	CalendarCheck,
	Share2,
	ImageIcon,
];

const PLAN_ICONS: readonly LucideIcon[] = [
	Smartphone,
	SlidersHorizontal,
	MessageSquare,
	ShieldCheck,
	Database,
	BadgeCheck,
];

const DOMAIN_ICONS: readonly LucideIcon[] = [
	KeyRound,
	Receipt,
	Globe,
	Lock,
	CalendarX2,
];

function FeatureList({
	features,
	icons,
}: {
	features: readonly string[];
	icons: readonly LucideIcon[];
}) {
	return (
		<ul className="flex flex-col gap-3">
			{features.map((label, idx) => {
				const Icon = icons[idx] ?? Check;
				return (
					<li
						key={label}
						className="flex items-start gap-2.5 text-[14px] leading-5 text-[#1b1b18]"
					>
						<Icon
							className="mt-0.5 size-4 shrink-0 text-[#706f6c]"
							strokeWidth={1.75}
							aria-hidden="true"
						/>
						<span>{label}</span>
					</li>
				);
			})}
		</ul>
	);
}

export default function Pricing({
	locale = DEFAULT_LOCALE,
}: {
	locale?: Locale;
}) {
	const dict = getDictionary(locale).pricing;
	const accesoHref = localizePath(locale, "/acceso");
	const termsHref = localizePath(locale, "/terms");
	const privacyHref = localizePath(locale, "/privacy");

	return (
		<>
			<section
				id="pricing"
				className="w-full scroll-mt-20 bg-[#f9f9f8] px-4 pt-28 pb-16 sm:px-6 sm:pt-32"
			>
				<div className="mx-auto flex w-full max-w-[1006px] flex-col items-center">
					<h1 className="paage-heading text-center text-[38px] leading-[1.06] font-medium tracking-[-1.86px] text-balance text-[#1b1b18] md:text-[62px] md:leading-[1.1]">
						{dict.headingLine1}
						<br />
						{dict.headingLine2}
					</h1>

					<p className="mt-5 max-w-[680px] text-center text-[17px] leading-[27px] text-[#575652] text-pretty sm:text-[18px] sm:leading-[28px]">
						{dict.subtitleLine1}
						<br />
						{dict.subtitleLine2}
					</p>

					<div className="mx-auto mt-12 grid w-full max-w-[1006px] grid-cols-1 items-stretch gap-5 md:grid-cols-3">
						{/* Card 1: Initial activation */}
						<article className="relative z-0 flex w-full flex-1 flex-col overflow-hidden rounded-2xl border border-[#e7e5e1] bg-[rgba(41,41,5,0.03)] shadow-[0px_2px_4px_rgba(0,0,0,0.05)]">
							<div className="relative z-0 -mx-px -mt-px flex min-h-[120px] flex-col gap-1.5 border-x border-t border-[#e7e5e1] p-5">
								<span className="paage-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#706f6c]">
									{dict.setupCard.stepLabel}
								</span>
								<h2 className="text-[15px] leading-5 font-medium text-[#1b1b18]">
									{dict.setupCard.title}
								</h2>
								<div className="mt-auto pt-2 flex items-baseline gap-1.5">
									<span className="text-2xl leading-none font-semibold tracking-[-0.02em] text-[#1b1b18]">
										{dict.setupCard.price}
									</span>
									<span className="text-sm text-[#706f6c]">
										{dict.setupCard.unit}
									</span>
								</div>
							</div>

							<div className="-mx-px -mb-px flex flex-1 flex-col gap-5 rounded-2xl border border-[#e7e5e1] bg-white p-5">
								<p className="text-[14px] leading-5 text-[#706f6c] text-pretty">
									{dict.setupCard.description}
								</p>

								<GbButtonLink
									href={accesoHref}
									variant="secondary"
									size="lg"
									trailingArrow
									className="w-full justify-center"
								>
									{dict.setupCard.cta}
								</GbButtonLink>

								<FeatureList
									features={dict.setupCard.features}
									icons={SETUP_ICONS}
								/>
							</div>
						</article>

						{/* Card 2: Monthly Plan */}
						<article
							className="relative z-0 flex w-full flex-1 flex-col overflow-hidden rounded-2xl border border-[#e7e5e1] bg-[#fafbff] shadow-[0px_2px_4px_rgba(0,0,0,0.05)]"
							style={{
								backgroundImage: [
									"radial-gradient(58% 125% at -4% 28%, rgba(102, 212, 232, 0.84) 0%, rgba(132, 222, 238, 0.46) 44%, rgba(168, 232, 244, 0.14) 70%, rgba(250, 251, 255, 0) 92%)",
									"radial-gradient(66% 112% at 80% 88%, rgba(178, 128, 255, 0.82) 0%, rgba(196, 156, 255, 0.54) 40%, rgba(218, 192, 255, 0.22) 68%, rgba(250, 251, 255, 0) 94%)",
									"radial-gradient(55% 85% at 100% 0%, rgba(212, 184, 255, 0.40) 0%, rgba(232, 216, 255, 0.16) 55%, rgba(250, 251, 255, 0) 88%)",
								].join(", "),
								backgroundSize: "100% 172px",
								backgroundPosition: "top center",
								backgroundRepeat: "no-repeat",
							}}
						>
							<div className="relative z-0 -mx-px -mt-px flex min-h-[120px] flex-col gap-1.5 border-x border-t border-[#e7e5e1] p-5">
								<span className="paage-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#52514e]">
									{dict.monthlyCard.stepLabel}
								</span>
								<h2 className="text-[15px] leading-5 font-medium text-[#1b1b18]">
									{dict.monthlyCard.title}
								</h2>
								<div className="mt-auto pt-2 flex items-baseline gap-1.5">
									<span className="text-2xl leading-none font-semibold tracking-[-0.02em] text-[#1b1b18]">
										{dict.monthlyCard.price}
									</span>
									<span className="text-sm text-[#575652]">
										{dict.monthlyCard.unit}
									</span>
								</div>
							</div>

							<div className="-mx-px -mb-px flex flex-1 flex-col gap-5 rounded-2xl border border-[#e7e5e1] bg-white p-5">
								<p className="text-[14px] leading-5 text-[#706f6c] text-pretty">
									{dict.monthlyCard.description}
								</p>

								<GbButtonLink
									href={accesoHref}
									variant="primary"
									size="lg"
									trailingArrow
									className="w-full justify-center"
								>
									{dict.monthlyCard.cta}
								</GbButtonLink>

								<FeatureList
									features={dict.monthlyCard.features}
									icons={PLAN_ICONS}
								/>
							</div>
						</article>

						{/* Card 3: Custom Domain */}
						<article className="relative z-0 flex w-full flex-1 flex-col overflow-hidden rounded-2xl border border-[#e7e5e1] bg-[rgba(41,41,5,0.03)] shadow-[0px_2px_4px_rgba(0,0,0,0.05)]">
							<div className="relative z-0 -mx-px -mt-px flex min-h-[120px] flex-col gap-1.5 border-x border-t border-[#e7e5e1] p-5">
								<span className="paage-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#706f6c]">
									{dict.domainCard.stepLabel}
								</span>
								<h2 className="text-[15px] leading-5 font-medium text-[#1b1b18]">
									{dict.domainCard.title}
								</h2>
								<div className="mt-auto pt-2 flex items-baseline gap-1.5">
									<span className="text-2xl leading-none font-semibold tracking-[-0.02em] text-[#1b1b18]">
										{dict.domainCard.price}
									</span>
									<span className="text-sm text-[#706f6c]">
										{dict.domainCard.unit}
									</span>
								</div>
							</div>

							<div className="-mx-px -mb-px flex flex-1 flex-col gap-5 rounded-2xl border border-[#e7e5e1] bg-white p-5">
								<p className="text-[14px] leading-5 text-[#706f6c] text-pretty">
									{dict.domainCard.description}
								</p>

								<GbButtonLink
									href={accesoHref}
									variant="secondary"
									size="lg"
									trailingArrow
									className="w-full justify-center"
								>
									{dict.domainCard.cta}
								</GbButtonLink>

								<FeatureList
									features={dict.domainCard.features}
									icons={DOMAIN_ICONS}
								/>
							</div>
						</article>
					</div>

					<p className="mx-auto mt-6 max-w-[740px] text-center text-[12.5px] leading-[1.6] text-[#706f6c] text-pretty">
						{dict.polarDisclosurePrefix}{" "}
						<AppLink
							href={termsHref}
							className="font-medium text-[#1b1b18] underline decoration-[#d8d8d8] underline-offset-2 [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-[#1b1b18]"
						>
							{dict.polarDisclosureTerms}
						</AppLink>{" "}
						{dict.polarDisclosureAnd}{" "}
						<AppLink
							href={privacyHref}
							className="font-medium text-[#1b1b18] underline decoration-[#d8d8d8] underline-offset-2 [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-[#1b1b18]"
						>
							{dict.polarDisclosurePrivacy}
						</AppLink>
						.
					</p>
				</div>
			</section>

			<section
				aria-labelledby="todo-en-uno-heading"
				className="flex w-full flex-col items-center gap-10 bg-[#f9f9f8] px-4 py-16 md:py-20"
			>
				<div className="flex flex-col items-center gap-4 text-center">
					<h2
						id="todo-en-uno-heading"
						className="paage-heading max-w-[640px] text-center text-[32px] leading-[1.1] font-medium tracking-[-1.44px] text-balance text-[#1b1b18] md:text-[48px]"
					>
						{dict.compare.heading}
					</h2>

					<p className="max-w-[640px] text-center text-[17px] leading-[27px] text-balance text-[#575652] sm:text-[18px] sm:leading-[28px]">
						{dict.compare.subtitle}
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
									{dict.compare.columnCompare}
								</th>
								<th
									scope="col"
									className="rounded-t-2xl border-x-[1.5px] border-t-[1.5px] border-[#0081f1] bg-[rgba(0,129,241,0.04)] px-4 py-5 text-center align-bottom shadow-[inset_0_-1px_0_#eeeeec]"
								>
									<span className="paage-heading block text-[18px] leading-6 font-medium tracking-[-0.02em] text-[#1b1b18]">
										GigBlades
									</span>
									<span className="mt-1 block text-[11px] font-semibold tracking-[0.08em] text-[#0081f1] uppercase">
										{dict.compare.columnBrandSubtitle}
									</span>
								</th>
								<th
									scope="col"
									className="border-b border-[#eeeeec] px-4 py-5 text-center align-bottom"
								>
									<span className="paage-heading block text-[18px] leading-6 font-medium tracking-[-0.02em] text-[#1b1b18]">
										{dict.compare.columnSeparate}
									</span>
									<span className="mt-1 block text-[11px] font-semibold tracking-[0.08em] text-[#706f6c] uppercase">
										{dict.compare.columnSeparateSubtitle}
									</span>
								</th>
							</tr>
						</thead>
						<tbody>
							{dict.compare.rows.map((row, index) => {
								const isLast = index === dict.compare.rows.length - 1;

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
												aria-label={dict.compare.includedAriaLabel}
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
