import { describe, expect, it } from "vitest";
import {
	calculateNetRevenueSplit,
	type ReferralCommissionSettings,
} from "@/domain/referral";

const settings: ReferralCommissionSettings = {
	currency: "USD",
	exchangeRateCrc: 515,
	initialSetupPriceUsd: 120,
	initialSetupPercent: 20,
	monthlyPriceUsd: 30,
	monthlyPercent: 15,
	developerPercent: 50,
	founderPercent: 50,
	maintenanceMonthlyCostUsd: 0,
	maintenancePercent: 0,
	processingFeePercent: 4,
	processingFeeFixedUsd: 0.4,
	percentages: { initial_setup: 20, monthly: 15 },
	packagePrices: { initial_setup: 120, monthly: 30 },
	isActive: true,
	updatedAt: new Date().toISOString(),
};

describe("net revenue waterfall", () => {
	it("descuenta la comisión de Polar antes de referido, infra y socios", () => {
		const split = calculateNetRevenueSplit({
			chargeType: "initial_setup",
			hasReferral: true,
			settings,
		});

		expect(split.grossAmountUsd).toBe(120);
		expect(split.processingFeeUsd).toBe(5.2); // 4% de 120 + 0.40
		expect(split.netReceivedUsd).toBe(114.8);
		expect(split.referralAmountUsd).toBe(24); // 20% del bruto
		expect(split.maintenanceCostUsd).toBe(0);
		expect(split.netDistributableUsd).toBe(90.8);
		expect(split.developerAmountUsd).toBe(45.4);
		expect(split.founderAmountUsd).toBe(45.4);
	});

	it("no deja margen negativo cuando la tarifa se come el cobro", () => {
		const split = calculateNetRevenueSplit({
			chargeType: "monthly",
			hasReferral: true,
			settings: { ...settings, processingFeeFixedUsd: 40 },
		});

		expect(split.netReceivedUsd).toBe(0);
		expect(split.netDistributableUsd).toBe(0);
		expect(split.developerAmountUsd).toBe(0);
		expect(split.founderAmountUsd).toBe(0);
	});
});
