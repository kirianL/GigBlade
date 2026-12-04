import type { WaitlistSignup } from "@/panel/site-api";

const DEFAULT_MONTHLY_USD = 30;

function formatUsdAmount(amount: number): string {
	const value = Number.isFinite(amount) && amount >= 0 ? amount : DEFAULT_MONTHLY_USD;
	const rounded = Math.round(value * 100) / 100;
	if (Number.isInteger(rounded)) return `$${rounded}`;
	return `$${rounded.toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	})}`;
}

function whatsappDigits(phone: string, country: WaitlistSignup["country"]): string | null {
	let digits = phone.replace(/\D/g, "");
	if (!digits) return null;
	if (country === "CR" && digits.length === 8) digits = `506${digits}`;
	return digits;
}

export function buildWaitlistWhatsappMessage(
	signup: WaitlistSignup,
	monthlyPriceUsd: number,
): string {
	const name = signup.artistName.trim() || "artista";
	const monthly = formatUsdAmount(monthlyPriceUsd);
	const lines = [
		`¡Hola ${name}!`,
		"",
		"Soy del equipo de GigBlades. Recibimos tu solicitud en la lista de espera para crear tu página web de artista.",
		"",
		`El pago para dejar tu página lista es de $120 USD. La mensualidad es de ${monthly} USD.`,
		"El dominio lo comprás vos, aparte. No va incluido.",
		"",
		"En GigBlades podés tener:",
		"• Tu página con bookings y contacto",
		"• Panel para editar la página y las solicitudes",
		"• Hosting y seguridad",
	];

	if (signup.meetingAt?.trim()) {
		const d = new Date(signup.meetingAt.trim());
		if (!Number.isNaN(d.getTime())) {
			const formatted = new Intl.DateTimeFormat("es-CR", {
				weekday: "long",
				day: "numeric",
				month: "long",
				hour: "numeric",
				minute: "2-digit",
				hour12: true,
				timeZone: "America/Costa_Rica",
			}).format(d);
			lines.push(
				"",
				`📅 Reunión agendada: ${formatted} (Hora de Costa Rica).`,
			);
		}
	}

	if (signup.city?.trim()) {
		lines.push("", `Ciudad que indicaste: ${signup.city.trim()}.`);
	}

	if (signup.note?.trim()) {
		lines.push("", "Nota de tu solicitud:", signup.note.trim());
	}

	lines.push(
		"",
		"¿Te parece si lo vemos por acá y te contamos la disponibilidad para activar tu página?",
		"",
		"Saludos,",
		"Equipo GigBlades",
	);

	return lines.join("\n");
}

export function waitlistWhatsappHref(
	signup: WaitlistSignup,
	monthlyPriceUsd: number,
): string | null {
	if (!signup.phone?.trim()) return null;
	const digits = whatsappDigits(signup.phone, signup.country);
	if (!digits) return null;
	const text = buildWaitlistWhatsappMessage(signup, monthlyPriceUsd);
	return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
