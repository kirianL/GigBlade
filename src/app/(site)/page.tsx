import type { Metadata } from "next";
import Footer from "@/components/footer";
import JsonLd from "@/components/json-ld";
import LandingAnalyticsSplit from "@/components/landing/landing-analytics-split";
import LandingCommunityDark from "@/components/landing/landing-community-dark";
import LandingFinalCta from "@/components/landing/landing-final-cta";
import LandingHero from "@/components/landing/landing-hero";
import LandingOverview from "@/components/landing/landing-overview";
import LandingPlanGrid from "@/components/landing/landing-plan-grid";
import LandingStudioShowcase from "@/components/landing/landing-studio-showcase";
import {
	faqPageSchema,
	organizationSchema,
	softwareApplicationSchema,
	websiteSchema,
} from "@/lib/seo";

export const metadata: Metadata = {
	alternates: { canonical: "/" },
};

export default function Home() {
	return (
		<>
			<JsonLd
				data={[
					organizationSchema(),
					websiteSchema(),
					softwareApplicationSchema(),
					faqPageSchema(),
				]}
			/>
			<LandingHero />
			<LandingOverview />
			<LandingStudioShowcase />
			<LandingAnalyticsSplit />
			<LandingPlanGrid />
			<LandingCommunityDark />
			<LandingFinalCta />
			<Footer />
		</>
	);
}
