"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
	ArrowSquareOutIcon,
	CheckCircleIcon,
	CreditCardIcon,
	WarningCircleIcon,
} from "@phosphor-icons/react";
import type { PolarBillingStatus } from "@/domain/polar";
import { getPanelCsrfToken } from "@/panel/panel-session";
import { PanelButton, StatusBadge } from "@/panel/ui";

const API = "/api/payments/polar";
const POLL_INTERVAL_MS = 4000;
const MAX_POLLS = 8;
const STATUS_QUERY_KEY = ["panel", "polar-billing-status"] as const;

function formatDate(value: string | null): string | null {
	if (!value) return null;
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return null;
	return new Intl.DateTimeFormat("es", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	}).format(date);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
	const headers = new Headers(init?.headers);
	const method = (init?.method ?? "GET").toUpperCase();
	if (method !== "GET") {
		headers.set("content-type", "application/json");
		const csrf = getPanelCsrfToken();
		if (csrf) headers.set("x-panel-csrf", csrf);
	}
	const response = await fetch(`${API}${path}`, {
		credentials: "include",
		...init,
		headers,
	});
	const body = await response.json().catch(() => null);
	if (!response.ok) {
		throw new Error(body?.message || "No se pudo completar la operación.");
	}
	return body as T;
}

const ACCESS_LABEL: Record<PolarBillingStatus["accessStatus"], string> = {
	pending: "Pendiente de pago",
	active: "Activo",
	past_due: "Pago pendiente",
	canceled: "Cancelado",
	revoked: "Sin acceso",
};

const ACCESS_TONE: Record<
	PolarBillingStatus["accessStatus"],
	"neutral" | "emerald" | "amber" | "red"
> = {
	pending: "neutral",
	active: "emerald",
	past_due: "amber",
	canceled: "red",
	revoked: "red",
};

export function PolarBillingCard() {
	// Se lee una sola vez al montar: después la URL no cambia sin recargar.
	const [returnedFromPolar] = useState(
		() =>
			typeof window !== "undefined" &&
			new URLSearchParams(window.location.search).get("polar") === "return",
	);
	const [busy, setBusy] = useState<
		"initial" | "subscription" | "portal" | null
	>(null);
	const [actionError, setActionError] = useState<string | null>(null);

	const query = useQuery({
		queryKey: STATUS_QUERY_KEY,
		queryFn: () => request<{ status: PolarBillingStatus }>("/status"),
		staleTime: 0,
		retry: 1,
		// Al volver de Polar se refresca hasta que el webhook cambie el estado.
		// El tope evita consultar para siempre si el webhook no llega.
		refetchInterval: (current) => {
			if (!returnedFromPolar) return false;
			const status = current.state.data?.status;
			if (!status || status.accessStatus !== "pending") return false;
			if (current.state.dataUpdateCount >= MAX_POLLS) return false;
			return POLL_INTERVAL_MS;
		},
	});

	const status = query.data?.status ?? null;
	const access = status?.accessStatus ?? "pending";
	const trialEnd = formatDate(status?.trialEndsAt ?? null);
	const periodEnd = formatDate(status?.currentPeriodEnd ?? null);
	const initialPaidAt = formatDate(status?.initialPaidAt ?? null);
	const error =
		actionError ??
		(query.isError
			? query.error instanceof Error
				? query.error.message
				: "No se pudo leer la facturación."
			: null);

	const startCheckout = async (stage: "initial" | "subscription") => {
		setBusy(stage);
		setActionError(null);
		try {
			const result = await request<{ url: string }>("/checkout", {
				method: "POST",
				body: JSON.stringify({ stage }),
			});
			window.location.assign(result.url);
		} catch (cause) {
			setActionError(
				cause instanceof Error ? cause.message : "No se pudo abrir el pago.",
			);
			setBusy(null);
		}
	};

	const openPortal = async () => {
		setBusy("portal");
		setActionError(null);
		try {
			const result = await request<{ url: string }>("/portal", {
				method: "POST",
			});
			window.location.assign(result.url);
		} catch (cause) {
			setActionError(
				cause instanceof Error
					? cause.message
					: "No se pudo abrir el portal de facturación.",
			);
			setBusy(null);
		}
	};

	return (
		<section className="card-shell">
			<div className="card-panel space-y-5 p-5">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div>
						<h2 className="text-[14px] font-semibold text-grayscale-12">
							Facturación
						</h2>
						<p className="mt-0.5 text-[12.5px] text-grayscale-10">
							Activación única y mensualidad del plan, procesadas por Polar.
						</p>
					</div>
					<StatusBadge tone={ACCESS_TONE[access]} dot={false}>
						{ACCESS_LABEL[access]}
					</StatusBadge>
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
					<div className="surface-soft p-3.5">
						<span className="section-label block">Activación</span>
						<p className="mt-1 text-[13px] font-medium text-grayscale-12">
							$120 <span className="text-grayscale-9">USD</span>
						</p>
						<p className="mt-0.5 text-[11.5px] text-grayscale-9">
							{status?.initialPaid
								? `Pagada${initialPaidAt ? ` el ${initialPaidAt}` : ""}`
								: "Pago único"}
						</p>
					</div>
					<div className="surface-soft p-3.5">
						<span className="section-label block">Mensualidad</span>
						<p className="mt-1 text-[13px] font-medium text-grayscale-12">
							$30 <span className="text-grayscale-9">USD / mes</span>
						</p>
						<p className="mt-0.5 text-[11.5px] text-grayscale-9">
							{status?.subscriptionStatus
								? status.subscriptionStatus
								: "Empieza después de la activación"}
						</p>
					</div>
					<div className="surface-soft p-3.5">
						<span className="section-label block">Próximo cobro</span>
						<p className="mt-1 text-[13px] font-medium text-grayscale-12">
							{status?.subscriptionStatus === "trialing"
								? (trialEnd ?? "En prueba")
								: (periodEnd ?? "Sin fecha")}
						</p>
						<p className="mt-0.5 text-[11.5px] text-grayscale-9">
							{status?.cancelAtPeriodEnd
								? "Cancelada al final del período"
								: status?.subscriptionStatus === "trialing"
									? "Prueba de 30 días"
									: "Renovación automática"}
						</p>
					</div>
				</div>

				{returnedFromPolar && access === "pending" ? (
					<div className="surface-soft flex items-start gap-2.5 p-3.5 text-[12.5px] text-grayscale-11">
						<CheckCircleIcon
							size={16}
							className="mt-0.5 shrink-0 text-blue-9"
						/>
						<span>
							Volviste de Polar. Estamos esperando la confirmación firmada del
							webhook; esta tarjeta se actualiza sola cuando llega.
						</span>
					</div>
				) : null}

				{error ? (
					<div className="flex items-start gap-2.5 rounded-md bg-red-3/60 p-3 text-[12.5px] text-red-11">
						<WarningCircleIcon size={16} className="mt-0.5 shrink-0" />
						<span>{error}</span>
					</div>
				) : null}

				<div className="space-y-2.5">
					<div className="flex flex-wrap items-center gap-2">
						{!query.isPending && status?.nextStep === "payment" ? (
							<PanelButton
								onClick={() => void startCheckout("initial")}
								disabled={busy !== null}
							>
								<CreditCardIcon size={15} />
								{busy === "initial"
									? "Abriendo checkout seguro..."
									: "Pagar activación ($120)"}
							</PanelButton>
						) : null}

						{!query.isPending && status?.nextStep === "subscription" ? (
							<PanelButton
								onClick={() => void startCheckout("subscription")}
								disabled={busy !== null}
							>
								<CreditCardIcon size={15} />
								{busy === "subscription"
									? "Abriendo checkout seguro..."
									: "Configurar cobro mensual"}
							</PanelButton>
						) : null}

						{!query.isPending &&
						(status?.initialPaid || status?.subscriptionStatus) ? (
							<PanelButton
								variant="secondary"
								onClick={() => void openPortal()}
								disabled={busy !== null}
							>
								<ArrowSquareOutIcon size={15} />
								{busy === "portal"
									? "Abriendo portal..."
									: "Portal de facturación"}
							</PanelButton>
						) : null}

						{query.isPending ? (
							<span className="text-[12.5px] text-grayscale-9">
								Leyendo estado de facturación...
							</span>
						) : null}
					</div>

					{!query.isPending &&
					(status?.nextStep === "payment" ||
						status?.nextStep === "subscription") ? (
						<p className="text-[11.5px] leading-relaxed text-grayscale-9">
							La activación de $120 incluye los primeros 30 días. Al activar el
							plan mensual se renueva por $30 USD/mes automáticamente desde el
							día 31 hasta que cancelés desde el portal de Polar. Al continuar
							aceptás nuestros{" "}
							<Link
								href="/es/terms"
								className="underline decoration-grayscale-6 underline-offset-2 hover:text-grayscale-12"
							>
								Términos de servicio
							</Link>{" "}
							y{" "}
							<Link
								href="/es/privacy"
								className="underline decoration-grayscale-6 underline-offset-2 hover:text-grayscale-12"
							>
								Política de privacidad
							</Link>
							.
						</p>
					) : null}
				</div>
			</div>
			<div className="px-5 py-2.5 text-[11px] text-grayscale-9">
				Polar (Merchant of Record) procesa los pagos e impuestos. GigBlades no
				guarda datos de tarjeta.
			</div>
		</section>
	);
}
