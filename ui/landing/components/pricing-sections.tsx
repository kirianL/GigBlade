"use client";

import dynamic from "next/dynamic";
import LazySection from "./lazy-section";
import Pricing from "./pricing";

const FAQ = dynamic(() => import("./faq"));
const Footer = dynamic(() => import("./footer"));

export default function PricingSections() {
	return (
		<>
			<Pricing />
			<LazySection>
				<FAQ />
			</LazySection>
			<LazySection>
				<Footer />
			</LazySection>
		</>
	);
}
