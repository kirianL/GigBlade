import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import FAQDesktop from "./faq-desktop";

export default function FAQ({
	locale = DEFAULT_LOCALE,
}: {
	locale?: Locale;
}) {
	return (
		<div id="faq" className="scroll-mt-20">
			<FAQDesktop locale={locale} />
		</div>
	);
}
