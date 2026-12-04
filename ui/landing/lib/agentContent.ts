import {
	PRIVACY_EFFECTIVE_DATE,
	privacyPolicySections,
} from "@/lib/privacyPolicyContent";
import { SITE_URL } from "@/lib/seo";
import { TERMS_EFFECTIVE_DATE, termsSections } from "@/lib/termsContent";

export function buildHomeMarkdown(): string {
	const lines: string[] = [
		"# GigBlades",
		"",
		"> Official artist website platform by Sorin Labs: customizable site, bookings, studio panel, hosting, and SSL. $120 USD one-time activation (includes first 30 days) and $30 USD/month starting day 31. Custom domain sold separately.",
		"",
		"## Included",
		"- Artist website with Light, Dark, and Party themes",
		"- Direct booking inquiry form and WhatsApp reply flow",
		"- No-code editing panel and visit analytics",
		"- Managed hosting and automatic SSL certificates",
		"- Bring your own custom domain",
		"",
		"## Pages (ES / EN)",
		`- [Inicio (ES)](${SITE_URL}/es)`,
		`- [Home (EN)](${SITE_URL}/en)`,
		`- [Precios (ES)](${SITE_URL}/es/pricing)`,
		`- [Pricing (EN)](${SITE_URL}/en/pricing)`,
		`- [Acceso (ES)](${SITE_URL}/es/acceso)`,
		`- [Create page (EN)](${SITE_URL}/en/acceso)`,
		`- [Terms](${SITE_URL}/en/terms)`,
		`- [Privacy](${SITE_URL}/en/privacy)`,
		"",
		"---",
		`Source: ${SITE_URL}/en`,
	];

	return `${lines.join("\n").trim()}\n`;
}

export function buildTermsMarkdown(): string {
	const lines: string[] = [
		"# Terms of Service",
		"",
		`GigBlades (Sorin Labs) - Effective Date: ${TERMS_EFFECTIVE_DATE}`,
		"",
	];

	for (const term of termsSections) {
		lines.push(`## ${term.title}`, "", term.content, "");
	}

	lines.push("---", `Source: ${SITE_URL}/en/terms`);

	return `${lines.join("\n").trim()}\n`;
}

export function buildPrivacyMarkdown(): string {
	const lines: string[] = [
		"# Privacy Policy",
		"",
		`GigBlades (Sorin Labs) - Effective Date: ${PRIVACY_EFFECTIVE_DATE}`,
		"",
	];

	for (const section of privacyPolicySections) {
		lines.push(`## ${section.title}`, "", section.content, "");
	}

	lines.push("---", `Source: ${SITE_URL}/en/privacy`);

	return `${lines.join("\n").trim()}\n`;
}
