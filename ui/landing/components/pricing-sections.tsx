import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locales";
import FAQ from "./faq";
import Footer from "./footer";
import Pricing from "./pricing";

export default function PricingSections({
	locale = DEFAULT_LOCALE,
}: {
	locale?: Locale;
}) {
	return (
		<>
			<Pricing locale={locale} />
			<FAQ locale={locale} />
			<Footer locale={locale} />
		</>
	);
}
