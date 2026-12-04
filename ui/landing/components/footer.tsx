import {
	CalendarCheck,
	Globe,
	LayoutDashboard,
	Palette,
	ShieldCheck,
	Smartphone,
	type LucideIcon,
} from "lucide-react";
import { getLocalizedSignInHref } from "@/lib/dashboard-url";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/lib/i18n/locales";
import { GigbladeMark } from "@/panel/GigbladeMark";
import AppLink from "./app-link";
import { FooterLocaleSwitch } from "./footer-locale-switch";

const PRODUCT_META: ReadonlyArray<{ Icon: LucideIcon; tint: string }> = [
	{ Icon: Smartphone, tint: "#ff954a" },
	{ Icon: Globe, tint: "#0081f1" },
	{ Icon: CalendarCheck, tint: "#c99eff" },
	{ Icon: LayoutDashboard, tint: "#79db88" },
	{ Icon: Palette, tint: "#ff954a" },
];

const linkClass =
	"inline-flex items-center text-[14px] leading-5 text-[#706f6c] transition-colors duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]";

export default function Footer({
	locale = DEFAULT_LOCALE,
}: {
	locale?: Locale;
}) {
	const dict = getDictionary(locale);
	const f = dict.footer;
	const homeHref = localizePath(locale, "/");
	const signInHref = getLocalizedSignInHref(locale);

	return (
		<footer className="relative w-full overflow-hidden border-t border-[#eeeeec] bg-[#f9f9f8] text-[#1b1b18]">
			<div className="mx-auto grid w-full max-w-[1128px] grid-cols-1 gap-10 px-4 pt-16 pb-12 sm:px-6 md:grid-cols-12">
				<div className="md:col-span-4">
					<AppLink
						href={homeHref}
						className="inline-flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0081f1]"
						aria-label={dict.nav.brandAriaLabel}
					>
						<GigbladeMark size={22} className="rounded-[5px]" />
						<span className="paage-heading text-[18px] font-medium tracking-[-0.03em] text-[#1b1b18]">
							GigBlades
						</span>
					</AppLink>
					<p className="mt-4 max-w-[270px] text-[14px] leading-[1.6] text-[#706f6c]">
						{f.tagline}
					</p>
					<a
						href="mailto:hola@gigblades.com"
						className="mt-4 inline-block text-[14px] font-medium text-[#1b1b18] underline decoration-[#e7e5e1] underline-offset-4 transition-colors duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-[#1b1b18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]"
					>
						hola@gigblades.com
					</a>
				</div>

				<div className="grid grid-cols-2 gap-8 text-[14px] sm:grid-cols-3 md:col-span-8">
					<div>
						<h2 className="text-[12px] font-medium tracking-[0.08em] text-[#706f6c] uppercase">
							{f.productHeading}
						</h2>
						<ul className="mt-4 flex flex-col gap-3">
							{f.productLinks.map((item, idx) => {
								const meta = PRODUCT_META[idx] ?? PRODUCT_META[0];
								return (
									<li key={`${item.label}-${idx}`}>
										<AppLink
											href={localizePath(locale, item.href)}
											className="group inline-flex items-center gap-2 text-[14px] leading-5 text-[#706f6c] transition-colors duration-150 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]"
										>
											<span
												className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px]"
												style={{ backgroundColor: meta.tint }}
												aria-hidden="true"
											>
												<meta.Icon
													className="h-2.5 w-2.5 text-white"
													strokeWidth={2.4}
													aria-hidden="true"
												/>
											</span>
											<span>{item.label}</span>
										</AppLink>
									</li>
								);
							})}
						</ul>
					</div>

					<div>
						<h2 className="text-[12px] font-medium tracking-[0.08em] text-[#706f6c] uppercase">
							{f.platformHeading}
						</h2>
						<ul className="mt-4 flex flex-col gap-3">
							<li>
								<AppLink
									href={localizePath(locale, "/pricing")}
									className={linkClass}
								>
									{f.platformLinks.pricing}
								</AppLink>
							</li>
							<li>
								<AppLink
									href={localizePath(locale, "/acceso")}
									className={linkClass}
								>
									{f.platformLinks.createPage}
								</AppLink>
							</li>
							<li>
								<AppLink href={signInHref} className={linkClass}>
									{f.platformLinks.signIn}
								</AppLink>
							</li>
							<li>
								<AppLink
									href={localizePath(locale, "/#djs")}
									className={linkClass}
								>
									{f.platformLinks.liveSites}
								</AppLink>
							</li>
						</ul>
					</div>

					<div>
						<h2 className="text-[12px] font-medium tracking-[0.08em] text-[#706f6c] uppercase">
							{f.legalHeading}
						</h2>
						<ul className="mt-4 flex flex-col gap-3">
							<li>
								<AppLink
									href={localizePath(locale, "/terms")}
									className={linkClass}
								>
									{f.terms}
								</AppLink>
							</li>
							<li>
								<AppLink
									href={localizePath(locale, "/privacy")}
									className={linkClass}
								>
									{f.privacy}
								</AppLink>
							</li>
							<li>
								<a href="mailto:hola@gigblades.com" className={linkClass}>
									hola@gigblades.com
								</a>
							</li>
						</ul>
					</div>
				</div>
			</div>

			<div className="relative w-full overflow-hidden bg-gradient-to-b from-[#f9f9f8] via-[#dceaff] to-[#0081f1] pt-8">
				<div className="mx-auto flex w-full max-w-[1128px] flex-wrap items-center justify-between gap-4 px-4 pb-8 text-[13px] text-[#1b1b18]/75 sm:px-6">
					<div className="flex flex-wrap items-center gap-4">
						<span>{f.copyright}</span>
						<span>{f.region}</span>
					</div>
					<div className="flex flex-wrap items-center gap-3">
						<span className="inline-flex items-center gap-1.5">
							<ShieldCheck
								className="h-3.5 w-3.5"
								strokeWidth={1.8}
								aria-hidden="true"
							/>
							{f.sslNote}
						</span>
						<span className="rounded-full border border-[#1b1b18]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#1b1b18]/75">
							{f.currency}
						</span>
						<FooterLocaleSwitch
							locale={locale}
							ariaLabel={dict.nav.languageAriaLabel}
						/>
					</div>
				</div>

				<div
					aria-hidden="true"
					className="w-full overflow-hidden pt-2 text-center leading-[0.78] select-none"
				>
					<span className="paage-heading inline-block translate-y-[22%] text-[clamp(4.4rem,16.5vw,14rem)] font-medium tracking-[-0.045em] text-white/35">
						GigBlades
					</span>
				</div>
			</div>
		</footer>
	);
}
