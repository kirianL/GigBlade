"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
	Calculator,
	Code2,
	Crown,
	DollarSign,
	RefreshCw,
	Server,
	Settings,
	Share2,
	Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/panel/auth-client";
import { useLanguage } from "@/panel/LanguageProvider";
import {
	fetchPlatformReferrals,
	updatePlatformReferralSettings,
	type PlatformReferralSettings,
} from "@/panel/site-api";
import { PLATFORM_REFERRALS_QUERY_KEY } from "@/panel/platform-referrals-query";
import {
	FieldNumericInput,
	NumericInput,
	parseNumericField,
} from "@/panel/numeric-input";
import {
	EmptyState,
	PageContainer,
	PageHeader,
	PanelButton,
	PanelModal,
	SegmentedControl,
} from "@/panel/ui";

const DEFAULT_FEE_PERCENT = 5;
const DEFAULT_FEE_FIXED_USD = 0.5;

function formatUsd(amount: number) {
	return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatCrc(amount: number) {
	return `₡${Math.round(amount).toLocaleString("es-CR")}`;
}

function formatDate(isoString: string, lang = "es") {
	const date = new Date(isoString);
	if (Number.isNaN(date.getTime())) return isoString;
	return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "es-CR", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	}).format(date);
}

type Waterfall = {
	grossUsd: number;
	grossCrc: number;
	feeUsd: number;
	feeCrc: number;
	netReceivedUsd: number;
	netReceivedCrc: number;
	referralUsd: number;
	referralCrc: number;
	maintenanceUsd: number;
	maintenanceCrc: number;
	distributableUsd: number;
	distributableCrc: number;
	devUsd: number;
	devCrc: number;
	founderUsd: number;
	founderCrc: number;
};

function computeWaterfall(input: {
	grossUsd: number;
	referralUsd: number;
	maintenanceUsd: number;
	feePercent: number;
	feeFixedUsd: number;
	exchangeRate: number;
	devPercent: number;
	founderPercent: number;
}): Waterfall {
	const grossUsd = Math.max(0, input.grossUsd);
	const grossCrc = Math.round(grossUsd * input.exchangeRate);
	const feeUsd = Math.min(
		grossUsd,
		Number(
			(
				(grossUsd * input.feePercent) / 100 +
				input.feeFixedUsd
			).toFixed(2),
		),
	);
	const feeCrc = Math.round(feeUsd * input.exchangeRate);
	const netReceivedUsd = Number((grossUsd - feeUsd).toFixed(2));
	const netReceivedCrc = grossCrc - feeCrc;
	const referralUsd = Math.min(
		Math.max(0, input.referralUsd),
		netReceivedUsd,
	);
	const referralCrc = Math.round(referralUsd * input.exchangeRate);
	const maintenanceUsd = Math.min(
		Math.max(0, input.maintenanceUsd),
		Math.max(0, netReceivedUsd - referralUsd),
	);
	const maintenanceCrc = Math.round(maintenanceUsd * input.exchangeRate);
	const distributableUsd = Math.max(
		0,
		Number((netReceivedUsd - referralUsd - maintenanceUsd).toFixed(2)),
	);
	const distributableCrc = Math.max(
		0,
		netReceivedCrc - referralCrc - maintenanceCrc,
	);
	const team = input.devPercent + input.founderPercent || 100;
	const devUsd = Number(
		((distributableUsd * input.devPercent) / team).toFixed(2),
	);
	const devCrc = Math.round((distributableCrc * input.devPercent) / team);
	const founderUsd = Number((distributableUsd - devUsd).toFixed(2));
	const founderCrc = distributableCrc - devCrc;

	return {
		grossUsd,
		grossCrc,
		feeUsd,
		feeCrc,
		netReceivedUsd,
		netReceivedCrc,
		referralUsd,
		referralCrc,
		maintenanceUsd,
		maintenanceCrc,
		distributableUsd,
		distributableCrc,
		devUsd,
		devCrc,
		founderUsd,
		founderCrc,
	};
}

function sumWaterfalls(rows: Waterfall[]): Waterfall {
	return rows.reduce<Waterfall>(
		(acc, row) => ({
			grossUsd: acc.grossUsd + row.grossUsd,
			grossCrc: acc.grossCrc + row.grossCrc,
			feeUsd: acc.feeUsd + row.feeUsd,
			feeCrc: acc.feeCrc + row.feeCrc,
			netReceivedUsd: acc.netReceivedUsd + row.netReceivedUsd,
			netReceivedCrc: acc.netReceivedCrc + row.netReceivedCrc,
			referralUsd: acc.referralUsd + row.referralUsd,
			referralCrc: acc.referralCrc + row.referralCrc,
			maintenanceUsd: acc.maintenanceUsd + row.maintenanceUsd,
			maintenanceCrc: acc.maintenanceCrc + row.maintenanceCrc,
			distributableUsd: acc.distributableUsd + row.distributableUsd,
			distributableCrc: acc.distributableCrc + row.distributableCrc,
			devUsd: acc.devUsd + row.devUsd,
			devCrc: acc.devCrc + row.devCrc,
			founderUsd: acc.founderUsd + row.founderUsd,
			founderCrc: acc.founderCrc + row.founderCrc,
		}),
		{
			grossUsd: 0,
			grossCrc: 0,
			feeUsd: 0,
			feeCrc: 0,
			netReceivedUsd: 0,
			netReceivedCrc: 0,
			referralUsd: 0,
			referralCrc: 0,
			maintenanceUsd: 0,
			maintenanceCrc: 0,
			distributableUsd: 0,
			distributableCrc: 0,
			devUsd: 0,
			devCrc: 0,
			founderUsd: 0,
			founderCrc: 0,
		},
	);
}

const FALLBACK_SETTINGS: PlatformReferralSettings = {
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
	processingFeePercent: DEFAULT_FEE_PERCENT,
	processingFeeFixedUsd: DEFAULT_FEE_FIXED_USD,
	percentages: { initial_setup: 20, monthly: 15, polar_fee_percent: 5 },
	packagePrices: { initial_setup: 120, monthly: 30, polar_fee_fixed_usd: 0.5 },
	isActive: true,
	updatedAt: new Date().toISOString(),
};

type FlowKind =
	| "gross"
	| "fee"
	| "netReceived"
	| "referral"
	| "maintenance"
	| "distributable";

const FLOW_RAIL: Record<FlowKind, string> = {
	gross: "bg-grayscale-12",
	fee: "bg-red-9",
	netReceived: "bg-sky-9",
	referral: "bg-amber-9",
	maintenance: "bg-grayscale-7",
	distributable: "bg-green-9",
};

function FlowRow({
	kind,
	label,
	hint,
	amountUsd,
	amountCrc,
	tone = "neutral",
	strong = false,
}: {
	kind: FlowKind;
	label: string;
	hint?: string;
	amountUsd: number;
	amountCrc: number;
	tone?: "neutral" | "deduction" | "result";
	strong?: boolean;
}) {
	const sign = tone === "deduction" ? "-" : "";
	const toneClass =
		tone === "deduction"
			? "text-grayscale-10"
			: tone === "result"
				? "text-green-11"
				: "text-grayscale-12";
	return (
		<div
			className={`flex items-center gap-3 py-3 ${
				tone === "result" ? "rounded-lg bg-green-2 px-3 -mx-3" : ""
			}`}
		>
			<span
				aria-hidden="true"
				className={`h-8 w-[3px] shrink-0 rounded-full ${FLOW_RAIL[kind]}`}
			/>
			<div className="flex min-w-0 flex-1 items-baseline justify-between gap-4">
				<div className="min-w-0">
					<p
						className={`text-[13px] ${
							strong
								? "font-semibold text-grayscale-12"
								: "font-medium text-grayscale-11"
						}`}
					>
						{label}
					</p>
					{hint ? (
						<p className="mt-0.5 text-[11px] leading-relaxed text-grayscale-8">
							{hint}
						</p>
					) : null}
				</div>
				<div className="shrink-0 text-right">
					<p
						className={`font-mono text-[13px] tabular-nums ${toneClass} ${
							strong ? "font-semibold" : "font-medium"
						}`}
					>
						{sign}
						{formatUsd(amountUsd)}
					</p>
					<p className="mt-0.5 font-mono text-[10.5px] tabular-nums text-grayscale-8">
						{sign}
						{formatCrc(amountCrc)}
					</p>
				</div>
			</div>
		</div>
	);
}

function FlowBar({ w, label }: { w: Waterfall; label: string }) {
	const segments = [
		{ key: "fee", value: w.feeUsd, className: "bg-red-9" },
		{ key: "referral", value: w.referralUsd, className: "bg-amber-9" },
		{ key: "maintenance", value: w.maintenanceUsd, className: "bg-grayscale-7" },
		{ key: "founder", value: w.founderUsd, className: "bg-accent-9" },
		{ key: "developer", value: w.devUsd, className: "bg-purple-9" },
	].filter((segment) => segment.value > 0);
	const total = segments.reduce((acc, segment) => acc + segment.value, 0);
	if (total <= 0) {
		return (
			<div aria-hidden="true" className="h-2.5 w-full rounded-full bg-grayscale-3" />
		);
	}
	return (
		<div
			role="img"
			aria-label={label}
			className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full"
		>
			{segments.map((segment) => (
				<div
					key={segment.key}
					style={{ flex: `${segment.value} 1 0%` }}
					className={`${segment.className} transition-[flex] duration-300 ease-[var(--ease-out-soft)]`}
				/>
			))}
		</div>
	);
}

function SplitBar({
	founderPercent,
	devPercent,
	founderUsd,
	devUsd,
	distributableUsd,
	t,
}: {
	founderPercent: number;
	devPercent: number;
	founderUsd: number;
	devUsd: number;
	distributableUsd: number;
	t: (key: string, fallback?: string) => string;
}) {
	const teamTotal = founderPercent + devPercent || 100;
	const founderShare = (founderPercent / teamTotal) * 100;
	const devShare = 100 - founderShare;
	return (
		<div className="space-y-4">
			<div>
				<p className="text-[11px] font-medium text-grayscale-8">
					{t("finance.netMargin", "Margen repartible")}
				</p>
				<p className="mt-1 font-mono text-[26px] font-semibold leading-none tracking-tight tabular-nums text-grayscale-12">
					{formatUsd(distributableUsd)}
				</p>
			</div>
			<div className="flex h-10 w-full gap-1">
				<div
					style={{ flex: `${founderShare} 1 0%` }}
					className="flex min-w-0 items-center rounded-lg bg-linear-to-br from-accent-9 to-accent-10 px-3 transition-[flex] duration-300 ease-[var(--ease-out-soft)]"
				>
					{founderShare >= 16 ? (
						<span className="font-mono text-[12px] font-semibold tabular-nums text-white">
							{founderPercent}%
						</span>
					) : null}
				</div>
				<div
					style={{ flex: `${devShare} 1 0%` }}
					className="flex min-w-0 items-center justify-end rounded-lg bg-linear-to-br from-purple-9 to-purple-10 px-3 transition-[flex] duration-300 ease-[var(--ease-out-soft)]"
				>
					{devShare >= 16 ? (
						<span className="font-mono text-[12px] font-semibold tabular-nums text-white">
							{devPercent}%
						</span>
					) : null}
				</div>
			</div>
			<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
				<div className="rounded-lg border border-accent-4 bg-accent-2 p-3">
					<span className="flex items-center gap-1.5 text-[12px] font-medium text-accent-11">
						<Crown size={13} />
						{t("finance.founderPartner", "Socio fundador")}
					</span>
					<p className="mt-1.5 font-mono text-[17px] font-semibold tabular-nums text-accent-11">
						{formatUsd(founderUsd)}
					</p>
				</div>
				<div className="rounded-lg border border-purple-4 bg-purple-2 p-3">
					<span className="flex items-center gap-1.5 text-[12px] font-medium text-purple-11">
						<Code2 size={13} />
						{t("finance.developer", "Desarrollador")}
					</span>
					<p className="mt-1.5 font-mono text-[17px] font-semibold tabular-nums text-purple-11">
						{formatUsd(devUsd)}
					</p>
				</div>
			</div>
		</div>
	);
}

export default function PlatformFinance() {
	const { data: session } = useSession();
	const queryClient = useQueryClient();
	const { t, language } = useLanguage();
	const isPlatform =
		(session?.user as { role?: string } | undefined)?.role === "platform";

	const [settingsModalOpen, setSettingsModalOpen] = useState(false);
	const [activeTab, setActiveTab] = useState<
		"desglose" | "simulador" | "infraestructura"
	>("desglose");
	const [activeSimChargeType, setActiveSimChargeType] = useState<
		"initial_setup" | "monthly"
	>("initial_setup");
	const [activeSimChannel, setActiveSimChannel] = useState<
		"referral" | "direct"
	>("referral");
	const [customSimMaintenanceRaw, setCustomSimMaintenanceRaw] = useState<
		string | null
	>(null);

	const query = useQuery({
		queryKey: PLATFORM_REFERRALS_QUERY_KEY,
		queryFn: ({ signal }) => fetchPlatformReferrals(signal),
		enabled: Boolean(isPlatform),
		staleTime: 15_000,
		retry: 1,
	});

	useEffect(() => {
		if (!query.isError) return;
		toast.error(
			t(
				"finance.loadError",
				"No se pudieron cargar finanzas y comisiones. Recargá la página.",
			),
		);
	}, [query.isError, t]);

	const conversions = useMemo(
		() => query.data?.conversions ?? [],
		[query.data?.conversions],
	);
	const settings = query.data?.settings ?? FALLBACK_SETTINGS;

	const exchangeRate = settings.exchangeRateCrc || 515;
	const setupPriceUsd = settings.initialSetupPriceUsd ?? 120;
	const monthlyPriceUsd = settings.monthlyPriceUsd ?? 30;
	const devPercent = settings.developerPercent ?? 50;
	const founderPercent = settings.founderPercent ?? 50;
	const maintenanceMonthlyCostUsd = settings.maintenanceMonthlyCostUsd ?? 0;
	const maintenancePercent = settings.maintenancePercent ?? 0;
	const feePercent = settings.processingFeePercent ?? DEFAULT_FEE_PERCENT;
	const feeFixedUsd =
		settings.processingFeeFixedUsd ?? DEFAULT_FEE_FIXED_USD;

	const totalConversionGross = useMemo(
		() =>
			conversions.reduce((acc, conv) => {
				const gross =
					conv.amountUsd ??
					(conv.amountCrc ? conv.amountCrc / exchangeRate : setupPriceUsd);
				return acc + gross;
			}, 0),
		[conversions, exchangeRate, setupPriceUsd],
	);

	const ledger = useMemo(() => {
		return conversions.map((conv) => {
			const grossUsd =
				conv.amountUsd ??
				(conv.amountCrc ? conv.amountCrc / exchangeRate : setupPriceUsd);
			const referralUsd =
				conv.commissionAmountUsd ??
				(conv.commissionAmountCrc
					? conv.commissionAmountCrc / exchangeRate
					: 0);
			const maintenanceUsd =
				maintenancePercent > 0
					? (grossUsd * maintenancePercent) / 100
					: maintenanceMonthlyCostUsd > 0 && totalConversionGross > 0
						? maintenanceMonthlyCostUsd * (grossUsd / totalConversionGross)
						: 0;
			const waterfall = computeWaterfall({
				grossUsd,
				referralUsd,
				maintenanceUsd,
				feePercent,
				feeFixedUsd,
				exchangeRate,
				devPercent,
				founderPercent,
			});
			return {
				...waterfall,
				id: conv.id,
				name: conv.djName,
				email: conv.djEmail,
				chargeType: conv.chargeType,
				commissionPercentage: conv.commissionPercentage,
				affiliateName: conv.affiliateName,
				affiliateCode: conv.affiliateCode,
				date: conv.createdAt,
			};
		});
	}, [
		conversions,
		exchangeRate,
		setupPriceUsd,
		maintenancePercent,
		maintenanceMonthlyCostUsd,
		totalConversionGross,
		feePercent,
		feeFixedUsd,
		devPercent,
		founderPercent,
	]);

	const totals = useMemo(() => sumWaterfalls(ledger), [ledger]);

	const simCalculation = useMemo(() => {
		const isMonthly = activeSimChargeType === "monthly";
		const grossUsd = isMonthly ? monthlyPriceUsd : setupPriceUsd;
		const referralPercent =
			activeSimChannel === "referral"
				? isMonthly
					? (settings.monthlyPercent ?? 15)
					: (settings.initialSetupPercent ?? 20)
				: 0;
		const referralUsd = (grossUsd * referralPercent) / 100;
		const effectiveMaintenanceUsd =
			customSimMaintenanceRaw !== null
				? parseNumericField(customSimMaintenanceRaw, 0)
				: maintenanceMonthlyCostUsd > 0
					? maintenanceMonthlyCostUsd
					: (grossUsd * maintenancePercent) / 100;
		const waterfall = computeWaterfall({
			grossUsd,
			referralUsd,
			maintenanceUsd: effectiveMaintenanceUsd,
			feePercent,
			feeFixedUsd,
			exchangeRate,
			devPercent,
			founderPercent,
		});
		return {
			...waterfall,
			referralPercent,
			effectiveMaintenanceUsd,
			isMonthly,
		};
	}, [
		activeSimChargeType,
		activeSimChannel,
		monthlyPriceUsd,
		setupPriceUsd,
		settings,
		customSimMaintenanceRaw,
		maintenanceMonthlyCostUsd,
		maintenancePercent,
		feePercent,
		feeFixedUsd,
		exchangeRate,
		devPercent,
		founderPercent,
	]);

	const feeShare =
		totals.grossUsd > 0 ? (totals.feeUsd / totals.grossUsd) * 100 : 0;

	return (
		<PageContainer wide>
			<PageHeader
				title={t("finance.title", "Finanzas y reparto")}
				subtitle={t(
					"finance.subtitle",
					"Distribución de ingresos en tiempo real: comisión de Polar, referidos, infraestructura y reparto entre socios.",
				)}
			>
				<Link
					href="/referidos"
					className="inline-flex h-9 items-center gap-1.5 rounded-md border border-grayscale-4 bg-grayscale-1 px-3.5 text-[12.5px] font-medium text-grayscale-11 shadow-[0_1px_2px_rgba(28,22,16,0.04)] transition-colors hover:bg-grayscale-2 hover:text-grayscale-12 dark:bg-grayscale-2 dark:hover:bg-grayscale-3"
				>
					<Share2 size={13} />
					<span>{t("finance.viewAffiliates", "Afiliados")}</span>
				</Link>
				<PanelButton
					variant="secondary"
					onClick={() => void query.refetch()}
					disabled={query.isFetching}
				>
					<RefreshCw
						size={13}
						className={query.isFetching ? "animate-spin" : ""}
					/>
					<span>{t("finance.refresh", "Actualizar")}</span>
				</PanelButton>
				<PanelButton
					variant="primary"
					onClick={() => setSettingsModalOpen(true)}
				>
					<Settings size={13} />
					<span>{t("finance.configSplit", "Configurar reparto")}</span>
				</PanelButton>
			</PageHeader>

			{/* Resumen editorial */}
			<section className="card overflow-hidden">
				<div className="grid grid-cols-1 divide-y divide-grayscale-3/70 md:grid-cols-[1.15fr_1fr] md:divide-x md:divide-y-0 dark:divide-white/[0.08]">
					<div className="bg-linear-to-br from-accent-3 via-accent-2 to-transparent p-5 sm:p-6">
						<p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-accent-11">
							{t("finance.netReceived", "Neto recibido de Polar")}
						</p>
						<p className="mt-3 font-mono text-[30px] font-semibold leading-none tracking-tight tabular-nums text-accent-12 sm:text-[36px]">
							{formatUsd(totals.netReceivedUsd)}
						</p>
						<p className="mt-2 font-mono text-[12px] tabular-nums text-grayscale-9">
							≈ {formatCrc(totals.netReceivedCrc)}
						</p>
						<p className="mt-4 max-w-sm text-[12px] leading-relaxed text-grayscale-9">
							{t("finance.netReceivedHint", "Bruto cobrado menos la comisión de tarjeta de Polar. Sobre esto se pagan referidos e infraestructura, y el resto se reparte entre socios.")}
						</p>
					</div>
					<div className="grid grid-cols-2 gap-x-5 gap-y-5 p-5 sm:p-6">
						<div className="border-l-2 pl-3 border-grayscale-12">
							<p className="text-[11px] font-medium text-grayscale-8">
								{t("finance.grossBilled", "Facturado bruto")}
							</p>
							<p className="mt-1.5 font-mono text-[16px] font-semibold tabular-nums text-grayscale-12">
								{formatUsd(totals.grossUsd)}
							</p>
						</div>
						<div className="border-l-2 pl-3 border-red-9">
							<p className="text-[11px] font-medium text-grayscale-8">
								{t("finance.polarFee", "Comisión Polar")}
							</p>
							<p className="mt-1.5 font-mono text-[16px] font-semibold tabular-nums text-grayscale-12">
								-{formatUsd(totals.feeUsd)}
							</p>
							<p className="mt-0.5 font-mono text-[10px] tabular-nums text-grayscale-8">
								{feeShare.toFixed(1)}% {t("finance.ofGross", "del bruto")}
							</p>
						</div>
						<div className="border-l-2 pl-3 border-amber-9">
							<p className="text-[11px] font-medium text-grayscale-8">
								{t("finance.affiliateCommissions", "Comisiones a afiliados")}
							</p>
							<p className="mt-1.5 font-mono text-[16px] font-semibold tabular-nums text-grayscale-12">
								-{formatUsd(totals.referralUsd)}
							</p>
						</div>
						<div className="border-l-2 pl-3 border-grayscale-7">
							<p className="text-[11px] font-medium text-grayscale-8">
								{t("finance.maintenanceCost", "Mantenimiento")}
							</p>
							<p className="mt-1.5 font-mono text-[16px] font-semibold tabular-nums text-grayscale-12">
								-{formatUsd(totals.maintenanceUsd)}
							</p>
						</div>
						<div className="col-span-2 rounded-lg border-l-2 border-green-9 bg-green-2 px-3 py-3">
							<div className="flex items-baseline justify-between gap-3">
								<p className="text-[11px] font-medium text-grayscale-8">
									{t("finance.netMargin", "Margen repartible")}
								</p>
								<p className="font-mono text-[16px] font-semibold tabular-nums text-grayscale-12">
									{formatUsd(totals.distributableUsd)}
								</p>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Cascada + reparto */}
			<section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
				<div className="card p-5 sm:p-6">
					<div className="flex items-baseline justify-between gap-3">
						<h2 className="text-[13.5px] font-semibold text-grayscale-12">
							{t("finance.waterfallTitle", "Cascada de un cobro")}
						</h2>
						<span className="font-mono text-[10.5px] text-grayscale-8">
							{feePercent}% + {formatUsd(feeFixedUsd)}
						</span>
					</div>
					<div className="mt-4">
						<FlowBar
							w={totals}
							label={t("finance.waterfallBarLabel", "Distribución del cobro: comisión Polar, referidos, infraestructura y socios")}
						/>
					</div>
					<div className="mt-2 divide-y divide-grayscale-3/70 dark:divide-white/[0.07]">
						<FlowRow
							kind="gross"
							label={t("finance.flow.gross", "Cobro bruto")}
							hint={t("finance.flow.grossHint", "Lo que paga el artista en Polar.")}
							amountUsd={totals.grossUsd}
							amountCrc={totals.grossCrc}
						/>
						<FlowRow
							kind="fee"
							label={t("finance.flow.fee", "Comisión de tarjeta Polar")}
							hint={t("finance.flow.feeHint", "4% + $0.40 por transacción, configurable.")}
							amountUsd={totals.feeUsd}
							amountCrc={totals.feeCrc}
							tone="deduction"
						/>
						<FlowRow
							kind="netReceived"
							label={t("finance.flow.netReceived", "Neto recibido")}
							amountUsd={totals.netReceivedUsd}
							amountCrc={totals.netReceivedCrc}
							strong
						/>
						<FlowRow
							kind="referral"
							label={t("finance.flow.referral", "Comisión de referido")}
							hint={t("finance.flow.referralHint", "Solo si el cobro vino de un afiliado.")}
							amountUsd={totals.referralUsd}
							amountCrc={totals.referralCrc}
							tone="deduction"
						/>
						<FlowRow
							kind="maintenance"
							label={t("finance.flow.maintenance", "Infraestructura")}
							amountUsd={totals.maintenanceUsd}
							amountCrc={totals.maintenanceCrc}
							tone="deduction"
						/>
						<FlowRow
							kind="distributable"
							label={t("finance.flow.distributable", "Margen para socios")}
							amountUsd={totals.distributableUsd}
							amountCrc={totals.distributableCrc}
							tone="result"
							strong
						/>
					</div>
				</div>
				<div className="card flex flex-col justify-between gap-5 p-5 sm:p-6">
					<div>
						<h2 className="text-[13.5px] font-semibold text-grayscale-12">
							{t("finance.partnerSplitTitle", "Reparto entre socios")}
						</h2>
						<p className="mt-1 text-[12px] leading-relaxed text-grayscale-9">
							{t("finance.partnerSplitHint", "El margen repartible se divide según el porcentaje configurado.")}
						</p>
					</div>
					<SplitBar
						founderPercent={founderPercent}
						devPercent={devPercent}
						founderUsd={totals.founderUsd}
						devUsd={totals.devUsd}
						distributableUsd={totals.distributableUsd}
						t={t}
					/>
					<div className="flex items-center justify-between border-t border-grayscale-3/70 pt-4 text-[11px] dark:border-white/[0.08]">
						<span className="text-grayscale-8">
							{t("finance.exchangeRate", "Tipo de cambio")}
						</span>
						<span className="font-mono tabular-nums text-grayscale-10">
							₡{exchangeRate} / $1
						</span>
					</div>
				</div>
			</section>

			<SegmentedControl
				value={activeTab}
				onChange={setActiveTab}
				options={[
					{
						value: "desglose",
						label: t("finance.tabs.ledger", "Desglose en tiempo real"),
						count: conversions.length,
					},
					{
						value: "simulador",
						label: t("finance.tabs.simulator", "Simulador"),
					},
					{
						value: "infraestructura",
						label: t("finance.tabs.infrastructure", "Infraestructura"),
					},
				]}
			/>

			{activeTab === "desglose" ? (
				conversions.length === 0 ? (
					<EmptyState
						icon={<DollarSign size={22} />}
						title={t("finance.emptyLedger", "Aún no hay cobros registrados")}
						description={t(
							"finance.emptyLedgerDesc",
							"Cuando los artistas completen el registro mediante enlaces de afiliados o directo, verás el reparto exacto aquí.",
						)}
					/>
				) : (
					<div className="card overflow-hidden">
						<div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-grayscale-3/70 p-5 sm:p-6 dark:border-white/[0.08]">
							<div>
								<h2 className="text-[13.5px] font-semibold text-grayscale-12">
									{t("finance.ledgerTitle", "Conversiones y reparto")}
								</h2>
								<p className="mt-1 text-[12px] text-grayscale-9">
									{t("finance.ledgerSubtitle", "Cada cobro con su comisión de Polar, referido e infraestructura.")}
								</p>
							</div>
							<span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-grayscale-8">
								{conversions.length} {t("finance.registeredTransactions", "transacciones")}
							</span>
						</div>
						<div className="overflow-x-auto">
							<table className="w-full min-w-[920px] text-left text-[12px]">
								<thead className="border-b border-grayscale-3/70 text-[10px] uppercase tracking-[0.08em] text-grayscale-8 dark:border-white/[0.08]">
									<tr>
										<th className="px-5 py-3 font-medium">{t("finance.th.client", "Artista")}</th>
										<th className="px-3 py-3 font-medium">{t("finance.th.chargeType", "Tipo")}</th>
										<th className="px-3 py-3 text-right font-medium">{t("finance.th.grossCharge", "Bruto")}</th>
										<th className="px-3 py-3 text-right font-medium">{t("finance.th.polarFee", "Fee Polar")}</th>
										<th className="px-3 py-3 text-right font-medium">{t("finance.th.netReceived", "Neto")}</th>
										<th className="px-3 py-3 text-right font-medium">{t("finance.th.affiliateCommission", "Referido")}</th>
										<th className="px-3 py-3 text-right font-medium">{t("finance.th.maintenance", "Infra")}</th>
										<th className="px-3 py-3 text-right font-medium">{t("finance.th.founder", "Fundador")}</th>
										<th className="px-3 py-3 text-right font-medium">{t("finance.th.developer", "Dev")}</th>
										<th className="px-5 py-3 text-right font-medium">{t("finance.th.date", "Fecha")}</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-grayscale-3/70 dark:divide-white/[0.07]">
									{ledger.map((row) => (
										<tr key={row.id} className="transition-colors hover:bg-grayscale-2/50">
											<td className="px-5 py-3.5">
												<p className="font-medium text-grayscale-12">{row.name}</p>
												<p className="mt-0.5 text-[10.5px] text-grayscale-8">{row.email}</p>
											</td>
											<td className="px-3 py-3.5">
												<span className="font-mono text-[10px] uppercase tracking-[0.06em] text-grayscale-9">
													{row.chargeType === "monthly"
														? t("finance.monthly", "Mensualidad")
														: t("finance.setup", "Setup inicial")}
												</span>
											</td>
											<td className="px-3 py-3.5 text-right font-mono tabular-nums text-grayscale-12">
												{formatUsd(row.grossUsd)}
											</td>
											<td className="px-3 py-3.5 text-right font-mono tabular-nums text-grayscale-9">
												-{formatUsd(row.feeUsd)}
											</td>
											<td className="px-3 py-3.5 text-right font-mono font-medium tabular-nums text-grayscale-12">
												{formatUsd(row.netReceivedUsd)}
											</td>
											<td className="px-3 py-3.5 text-right font-mono tabular-nums">
												{row.referralUsd > 0 ? (
													<div>
														<p className="text-grayscale-11">
															-{formatUsd(row.referralUsd)} ({row.commissionPercentage}%)
														</p>
														<p className="mt-0.5 text-[10px] text-grayscale-8">
															{row.affiliateName} ({row.affiliateCode})
														</p>
													</div>
												) : (
													<span className="text-grayscale-8">
														{t("finance.direct", "Directo ($0)")}
													</span>
												)}
											</td>
											<td className="px-3 py-3.5 text-right font-mono tabular-nums text-grayscale-9">
												-{formatUsd(row.maintenanceUsd)}
											</td>
											<td className="px-3 py-3.5 text-right font-mono tabular-nums text-grayscale-11">
												{formatUsd(row.founderUsd)}
											</td>
											<td className="px-3 py-3.5 text-right font-mono tabular-nums text-grayscale-11">
												{formatUsd(row.devUsd)}
											</td>
											<td className="px-5 py-3.5 text-right font-mono text-[10.5px] tabular-nums text-grayscale-8">
												{formatDate(row.date, language)}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>
				)
			) : null}

			{activeTab === "simulador" ? (
				<div className="card space-y-6 p-5 sm:p-7">
					<div className="space-y-4 border-b border-grayscale-3/70 pb-5 dark:border-white/[0.08]">
						<div>
							<h2 className="flex items-center gap-2 text-[13.5px] font-semibold text-grayscale-12">
								<Calculator size={14} className="text-grayscale-9" />
								<span>{t("finance.simulatorTitle", "Simulador de cascada")}</span>
							</h2>
							<p className="mt-1 text-[12px] text-grayscale-9">
								{t("finance.simulatorSubtitle", "Visualizá cómo se reparte cada cobro antes y después de la comisión de Polar.")}
							</p>
						</div>
						<div className="flex flex-wrap items-center gap-3">
							<SegmentedControl
								value={activeSimChargeType}
								onChange={setActiveSimChargeType}
								options={[
									{
										value: "initial_setup",
										label: `${t("finance.setupCharge", "Setup inicial")} (${formatUsd(setupPriceUsd)})`,
									},
									{
										value: "monthly",
										label: `${t("finance.monthlyCharge", "Mensualidad")} (${formatUsd(monthlyPriceUsd)})`,
									},
								]}
							/>
							<SegmentedControl
								value={activeSimChannel}
								onChange={setActiveSimChannel}
								options={[
									{ value: "referral", label: t("finance.withReferral", "Con referido") },
									{ value: "direct", label: t("finance.directDj", "Artista directo") },
								]}
							/>
							<div className="inline-flex items-center gap-2 rounded-md border border-grayscale-4 bg-grayscale-1 px-3 py-1.5 text-[12px] dark:bg-grayscale-2">
								<Wrench size={12} className="text-grayscale-9" />
								<span className="font-medium text-grayscale-10">
									{t("finance.maintenanceCost", "Infra")} $
								</span>
								<NumericInput
									mode="decimal"
									value={
										customSimMaintenanceRaw ??
										String(simCalculation.effectiveMaintenanceUsd)
									}
									onValueChange={setCustomSimMaintenanceRaw}
									className="w-16 rounded-md border border-grayscale-4 bg-grayscale-1 px-2 py-0.5 text-[12px] font-semibold dark:border-white/[0.1] dark:bg-[#1b1b1a]"
								/>
								{customSimMaintenanceRaw !== null ? (
									<button
										type="button"
										onClick={() => setCustomSimMaintenanceRaw(null)}
										className="cursor-pointer text-[11px] text-grayscale-9 underline hover:text-grayscale-12"
									>
										{t("finance.reset", "Reset")}
									</button>
								) : null}
							</div>
						</div>
					</div>

					<div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
						<div className="divide-y divide-grayscale-3/70 dark:divide-white/[0.07]">
							<FlowRow
								kind="gross"
								label={t("finance.flow.gross", "Cobro bruto")}
								amountUsd={simCalculation.grossUsd}
								amountCrc={simCalculation.grossCrc}
							/>
							<FlowRow
								kind="fee"
								label={t("finance.flow.fee", "Comisión de tarjeta Polar")}
								hint={`${simCalculation.feeUsd > 0 ? `${feePercent}% + ${formatUsd(feeFixedUsd)}` : ""}`}
								amountUsd={simCalculation.feeUsd}
								amountCrc={simCalculation.feeCrc}
								tone="deduction"
							/>
							<FlowRow
								kind="netReceived"
								label={t("finance.flow.netReceived", "Neto recibido")}
								amountUsd={simCalculation.netReceivedUsd}
								amountCrc={simCalculation.netReceivedCrc}
								strong
							/>
						</div>
						<div className="divide-y divide-grayscale-3/70 dark:divide-white/[0.07]">
							<FlowRow
								kind="referral"
								label={`${t("finance.flow.referral", "Comisión de referido")} (${simCalculation.referralPercent}%)`}
								amountUsd={simCalculation.referralUsd}
								amountCrc={simCalculation.referralCrc}
								tone="deduction"
							/>
							<FlowRow
								kind="maintenance"
								label={t("finance.flow.maintenance", "Infraestructura")}
								amountUsd={simCalculation.maintenanceUsd}
								amountCrc={simCalculation.maintenanceCrc}
								tone="deduction"
							/>
							<FlowRow
								kind="distributable"
								label={t("finance.flow.distributable", "Margen para socios")}
								amountUsd={simCalculation.distributableUsd}
								amountCrc={simCalculation.distributableCrc}
								tone="result"
								strong
							/>
						</div>
					</div>

					<div className="space-y-4 border-t border-grayscale-3/70 pt-5 dark:border-white/[0.08]">
						<SplitBar
							founderPercent={founderPercent}
							devPercent={devPercent}
							founderUsd={simCalculation.founderUsd}
							devUsd={simCalculation.devUsd}
							distributableUsd={simCalculation.distributableUsd}
							t={t}
						/>
					</div>
				</div>
			) : null}

			{activeTab === "infraestructura" ? (
				<div className="card space-y-5 p-5 sm:p-7">
					<div className="flex flex-wrap items-end justify-between gap-3">
						<div>
							<h2 className="flex items-center gap-2 text-[13.5px] font-semibold text-grayscale-12">
								<Server size={14} className="text-grayscale-9" />
								<span>{t("finance.infraServicesTitle", "Servicios cloud")}</span>
							</h2>
							<p className="mt-1 text-[12px] text-grayscale-9">
								{t("finance.infraServicesDesc", "Infraestructura serverless de GigBlades: Next.js, Supabase y Cloudflare.")}
							</p>
						</div>
						<div className="text-right">
							<p className="text-[11px] text-grayscale-8">
								{t("finance.fixedMaintenance", "Infra mensual")}
							</p>
							<p className="mt-1 font-mono text-[18px] font-semibold tabular-nums text-grayscale-12">
								{formatUsd(maintenanceMonthlyCostUsd)}
								<span className="ml-1 text-[11px] font-normal text-grayscale-8">
									/ {t("finance.perMonth", "mes")}
								</span>
							</p>
							<p className="mt-0.5 font-mono text-[10.5px] tabular-nums text-grayscale-8">
								≈ {formatCrc(maintenanceMonthlyCostUsd * exchangeRate)}
							</p>
						</div>
					</div>
					<div className="grid grid-cols-1 divide-y divide-grayscale-3/70 border-t border-grayscale-3/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-white/[0.08] dark:border-white/[0.08]">
						{[
							{
								name: "Vercel",
								tag: "Next.js",
								desc: t("finance.infraVercelDesc", "Alojamiento del panel y APIs con CDN global."),
							},
							{
								name: "Supabase",
								tag: "PostgreSQL",
								desc: t("finance.infraSupabaseDesc", "Base de datos, autenticación y almacenamiento."),
							},
							{
								name: "Cloudflare",
								tag: "DNS",
								desc: t("finance.infraCloudflareDesc", "DNS, seguridad perimetral y analítica de visitas."),
							},
						].map((svc) => (
							<div key={svc.name} className="space-y-2 py-5 sm:px-5 sm:py-0">
								<div className="flex items-baseline justify-between gap-2">
									<span className="text-[12.5px] font-semibold text-grayscale-12">
										{svc.name}
									</span>
									<span className="font-mono text-[10px] uppercase tracking-[0.06em] text-grayscale-8">
										{svc.tag}
									</span>
								</div>
								<p className="text-[12px] leading-relaxed text-grayscale-9">
									{svc.desc}
								</p>
							</div>
						))}
					</div>
					<div className="flex flex-wrap items-center justify-between gap-3 border-t border-grayscale-3/70 pt-5 dark:border-white/[0.08]">
						<p className="max-w-xl text-[12px] leading-relaxed text-grayscale-9">
							{t("finance.infraScaleDesc", "La reserva mensual de infraestructura se descuenta antes de repartir el margen entre socios.")}
						</p>
						<PanelButton
							variant="secondary"
							size="sm"
							onClick={() => setSettingsModalOpen(true)}
						>
							<Settings size={13} />
							<span>{t("finance.configRules", "Ajustar reglas")}</span>
						</PanelButton>
					</div>
				</div>
			) : null}

			<FinanceSettingsModal
				open={settingsModalOpen}
				onClose={() => setSettingsModalOpen(false)}
				currentSettings={settings}
				onSaved={() => {
					setSettingsModalOpen(false);
					setCustomSimMaintenanceRaw(null);
					void query.refetch();
					void queryClient.invalidateQueries({
						queryKey: PLATFORM_REFERRALS_QUERY_KEY,
					});
				}}
			/>
		</PageContainer>
	);
}

function FinanceSettingsModal(props: {
	open: boolean;
	onClose: () => void;
	currentSettings: PlatformReferralSettings;
	onSaved: () => void;
}) {
	if (!props.open) return null;
	return <FinanceSettingsModalInner {...props} />;
}

function FinanceSettingsModalInner({
	open,
	onClose,
	currentSettings,
	onSaved,
}: {
	open: boolean;
	onClose: () => void;
	currentSettings: PlatformReferralSettings;
	onSaved: () => void;
}) {
	const { t } = useLanguage();
	const [devPercentRaw, setDevPercentRaw] = useState(
		String(currentSettings.developerPercent ?? 50),
	);
	const [founderPercentRaw, setFounderPercentRaw] = useState(
		String(currentSettings.founderPercent ?? 50),
	);
	const [maintenanceMonthlyCostUsdRaw, setMaintenanceMonthlyCostUsdRaw] =
		useState(String(currentSettings.maintenanceMonthlyCostUsd ?? 0));
	const [exchangeRateCrcRaw, setExchangeRateCrcRaw] = useState(
		String(currentSettings.exchangeRateCrc ?? 515),
	);
	const [feePercentRaw, setFeePercentRaw] = useState(
		String(currentSettings.processingFeePercent ?? DEFAULT_FEE_PERCENT),
	);
	const [feeFixedRaw, setFeeFixedRaw] = useState(
		String(currentSettings.processingFeeFixedUsd ?? DEFAULT_FEE_FIXED_USD),
	);
	const [saving, setSaving] = useState(false);

	const devPercent = parseNumericField(devPercentRaw, 0);
	const founderPercent = parseNumericField(founderPercentRaw, 0);
	const maintenanceMonthlyCostUsd = parseNumericField(
		maintenanceMonthlyCostUsdRaw,
		0,
	);
	const exchangeRateCrc = parseNumericField(exchangeRateCrcRaw, 0);
	const feePercent = parseNumericField(feePercentRaw, DEFAULT_FEE_PERCENT);
	const feeFixed = parseNumericField(feeFixedRaw, DEFAULT_FEE_FIXED_USD);
	const totalPartnerPercent = devPercent + founderPercent;
	const isValidSum = totalPartnerPercent === 100;

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (!isValidSum) {
			toast.error(
				t("finance.splitMustBe100", "La suma de socios debe ser 100%."),
			);
			return;
		}
		try {
			setSaving(true);
			await updatePlatformReferralSettings({
				developerPercent: devPercent,
				founderPercent,
				maintenanceMonthlyCostUsd,
				maintenancePercent: currentSettings.maintenancePercent ?? 0,
				exchangeRateCrc,
				processingFeePercent: feePercent,
				processingFeeFixedUsd: feeFixed,
			});
			toast.success(
				t("finance.saved", "Reglas de reparto actualizadas."),
			);
			onSaved();
		} catch (err) {
			toast.error(
				err instanceof Error
					? err.message
					: t("finance.saveError", "Error al guardar configuración."),
			);
		} finally {
			setSaving(false);
		}
	}

	return (
		<PanelModal
			open={open}
			onClose={onClose}
			title={t("finance.modalTitle", "Configurar reparto financiero")}
			description={t(
				"finance.modalDesc",
				"Definí cómo se divide el margen neto, la reserva de infraestructura y la comisión de Polar.",
			)}
		>
			<form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<div>
						<label className="mb-1.5 block text-[12px] font-semibold text-grayscale-11">
							{t("finance.developer", "Desarrollador")} (%)
						</label>
						<FieldNumericInput
							mode="int"
							required
							suffix="%"
							value={devPercentRaw}
							onValueChange={(next) => {
								setDevPercentRaw(next);
								const val = parseNumericField(next, Number.NaN);
								if (Number.isFinite(val) && val >= 0 && val <= 100) {
									setFounderPercentRaw(String(Math.round(100 - val)));
								}
							}}
						/>
					</div>
					<div>
						<label className="mb-1.5 block text-[12px] font-semibold text-grayscale-11">
							{t("finance.founderPartner", "Socio fundador")} (%)
						</label>
						<FieldNumericInput
							mode="int"
							required
							suffix="%"
							value={founderPercentRaw}
							onValueChange={(next) => {
								setFounderPercentRaw(next);
								const val = parseNumericField(next, Number.NaN);
								if (Number.isFinite(val) && val >= 0 && val <= 100) {
									setDevPercentRaw(String(Math.round(100 - val)));
								}
							}}
						/>
					</div>
				</div>

				<div
					className={`rounded-md border px-3 py-2 text-[12px] ${
						isValidSum
							? "border-grayscale-4 bg-grayscale-2 text-grayscale-11"
							: "border-red-6/60 bg-red-3/60 text-red-11"
					}`}
				>
					{t("finance.totalPartners", "Suma total socios")}:{" "}
					<strong>{totalPartnerPercent}%</strong>{" "}
					{isValidSum
						? t("finance.balanced", "Equilibrado")
						: t("finance.mustBe100", "Debe sumar exactamente 100%")}
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<div>
						<label className="mb-1.5 block text-[12px] font-semibold text-grayscale-11">
							{t("finance.fixedMaintenance", "Infra mensual")} (USD)
						</label>
						<FieldNumericInput
							mode="decimal"
							prefix="$"
							value={maintenanceMonthlyCostUsdRaw}
							onValueChange={setMaintenanceMonthlyCostUsdRaw}
						/>
					</div>
					<div>
						<label className="mb-1.5 block text-[12px] font-semibold text-grayscale-11">
							{t("finance.exchangeRate", "Tipo de cambio")} (₡/USD)
						</label>
						<FieldNumericInput
							mode="int"
							prefix="₡"
							value={exchangeRateCrcRaw}
							onValueChange={setExchangeRateCrcRaw}
						/>
					</div>
				</div>

				<div className="rounded-md border border-grayscale-4 bg-grayscale-2/50 p-3 dark:border-white/[0.08]">
					<p className="mb-2 text-[12px] font-semibold text-grayscale-11">
						{t("finance.polarFeeConfig", "Comisión de tarjeta Polar")}
					</p>
					<div className="grid grid-cols-2 gap-3">
						<div>
							<label className="mb-1 block text-[11px] text-grayscale-9">
								{t("finance.feePercent", "Porcentaje")} (%)
							</label>
							<FieldNumericInput
								mode="decimal"
								suffix="%"
								value={feePercentRaw}
								onValueChange={setFeePercentRaw}
							/>
						</div>
						<div>
							<label className="mb-1 block text-[11px] text-grayscale-9">
								{t("finance.feeFixed", "Fijo por cobro")} (USD)
							</label>
							<FieldNumericInput
								mode="decimal"
								prefix="$"
								value={feeFixedRaw}
								onValueChange={setFeeFixedRaw}
							/>
						</div>
					</div>
					<p className="mt-2 text-[11px] leading-relaxed text-grayscale-8">
						{t("finance.polarFeeHelp", "Polar cobra 4% + $0.40 por transacción con tarjeta. Ajustá los valores si tu cuenta usa otra tarifa.")}
					</p>
				</div>

				<div className="flex justify-end gap-2 border-t border-grayscale-3/70 pt-3 dark:border-white/[0.08]">
					<PanelButton variant="ghost" onClick={onClose} disabled={saving}>
						{t("action.cancel", "Cancelar")}
					</PanelButton>
					<PanelButton type="submit" disabled={saving || !isValidSum}>
						{saving
							? t("finance.saving", "Guardando…")
							: t("finance.saveDistribution", "Guardar distribución")}
					</PanelButton>
				</div>
			</form>
		</PanelModal>
	);
}
