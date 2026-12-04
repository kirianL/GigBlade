import type { Locale } from "@/lib/i18n/locales";

export type LegalSection = {
	title: string;
	content: string;
	isUppercase: boolean;
};

export const TERMS_EFFECTIVE_DATE = "December 3, 2026";
export const TERMS_EFFECTIVE_DATE_ES = "3 de diciembre de 2026";

const termsSectionsEn: LegalSection[] = [
	{
		title: "1. Operator and Acceptance of Terms",
		content:
			'GigBlades (accessible at gigblades.com and app.gigblades.com) is operated by Sorin Labs ("we," "us," or "our"). By accessing, activating, or using GigBlades (the "Services"), you agree to these Terms of Service ("Terms"). If you do not agree, do not use the Services.',
		isUppercase: false,
	},
	{
		title: "2. Description of Services and Custom Domains",
		content:
			"GigBlades provides hosted websites for artists, including curated themes (Light, Dark, and Party), booking inquiry forms, analytics, managed hosting, SSL certificates, and a studio panel. Custom domain names (such as .com or .cr) are purchased separately by you from third-party registrars in your own name and are not included in any GigBlades fee.",
		isUppercase: false,
	},
	{
		title: "3. Account Registration and Eligibility",
		content:
			"You must be at least 18 years old (or the age of majority in your jurisdiction) to create an account or authorize payments. You agree to provide accurate onboarding information, maintain the confidentiality of your credentials, and accept responsibility for all activity occurring under your account.",
		isUppercase: false,
	},
	{
		title: "4. Pricing, Merchant of Record (Polar), and Taxes",
		content:
			"Fees are published on our pricing page: a one-time $120 USD Initial Activation fee (which includes onboarding setup and your first 30 days of platform access) followed by a recurring $30 USD/month Monthly Plan starting on day 31 once authorized. Payments, receipts, invoicing, and calculation or collection of applicable U.S. sales taxes, VAT, or local transaction taxes are processed by Polar (Polar Software, Inc.) acting as our authorized Merchant of Record. We may update future subscription pricing with at least 30 days' advance notice.",
		isUppercase: false,
	},
	{
		title: "5. Auto-Renewal and Cancellation Disclosures (FTC ROSCA & CA ARL)",
		content:
			"If you authorize the $30 USD/month Monthly Plan, your subscription automatically renews every month at $30 USD (plus applicable taxes) until canceled. You may cancel anytime before your next renewal date directly through the self-serve Polar Customer Portal (Panel > Settings > Billing) or by emailing hola@gigblades.com at least 48 hours prior to renewal. When you cancel, your page remains active until the end of the current paid period, after which public access is suspended. Canceling does not automatically delete your stored Artist Content or affect your ownership of any third-party custom domain.",
		isUppercase: false,
	},
	{
		title: "6. Refunds, Failed Payments, and Chargebacks",
		content:
			"The $120 USD Initial Activation fee covers immediate setup, onboarding, and your initial 30-day window and is non-refundable once onboarding or site provisioning begins, except where mandatory consumer protection laws (including Costa Rica Ley 7472 or applicable U.S. statutory rights) require otherwise. Recurring $30 USD monthly renewals are non-refundable once billed, and cancellation takes effect at the end of the current billing cycle. If a renewal fails, your subscription enters past-due status and access may be suspended until payment is updated in Polar. Initiating an unjustified chargeback or payment dispute may result in immediate suspension while the dispute is resolved with Polar.",
		isUppercase: false,
	},
	{
		title: "7. Acceptable Use",
		content:
			"You agree not to use the Services for any unlawful purpose; interfere with, overload, or disrupt platform infrastructure; attempt unauthorized access to other artist accounts or data; distribute malware or spam; or resell or white-label the Services without prior written authorization from Sorin Labs.",
		isUppercase: false,
	},
	{
		title: "8. Artist Content, Third-Party Embeds, and Booking Disclaimer",
		content:
			"You retain ownership of all audio links, press photos, logos, biographies, and event details you upload ('Artist Content'). You grant Sorin Labs a limited, non-exclusive license to host, compress, display, and deliver Artist Content solely to provide the Services. You warrant that you hold all necessary rights, clearances, and licenses for your Artist Content and third-party embeds (such as YouTube, SoundCloud, or Spotify). GigBlades acts solely as a technical venue for booking inquiry forms and is not a party to performance contracts, fees, cancellations, or disputes between artists and event organizers.",
		isUppercase: false,
	},
	{
		title: "9. Copyright and DMCA Notice-and-Takedown Policy (17 U.S.C. 512)",
		content:
			"We respect intellectual property rights and respond to valid copyright infringement notices under the U.S. Digital Millennium Copyright Act (DMCA). Copyright owners or authorized agents may submit a written notice identifying the copyrighted work, the infringing URL on GigBlades, contact details, and a good-faith statement under penalty of perjury to our designated DMCA agent at hola@gigblades.com (Subject: DMCA Notice). We reserve the right to remove allegedly infringing content and terminate accounts of repeat infringers.",
		isUppercase: false,
	},
	{
		title: "10. Platform Intellectual Property and Confidentiality",
		content:
			"The GigBlades software, templates, source code, branding, and designs are owned by Sorin Labs. We grant you a limited, revocable, non-exclusive license to use the Services while your account is in good standing. Each party agrees to protect non-public technical or account information received from the other party.",
		isUppercase: false,
	},
	{
		title: "11. Warranties and Disclaimers",
		content:
			'THE SERVICES ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICES OR THIRD-PARTY INTEGRATIONS WILL BE UNINTERRUPTED OR ERROR-FREE.',
		isUppercase: true,
	},
	{
		title: "12. Limitation of Liability",
		content:
			"TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, SORIN LABS AND GIGBLADES SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF BOOKINGS, REVENUE, PROFITS, OR DATA. OUR TOTAL AGGREGATE LIABILITY ARISING OUT OF THESE TERMS OR THE SERVICES SHALL NOT EXCEED THE AMOUNTS ACTUALLY PAID BY YOU FOR GIGBLADES IN THE TWELVE MONTHS PRECEDING THE CLAIM.",
		isUppercase: true,
	},
	{
		title: "13. Indemnification",
		content:
			"You agree to indemnify and hold harmless Sorin Labs, GigBlades, and our personnel from third-party claims, damages, or expenses arising from your Artist Content, copyright claims on media or embeds you publish, your booking engagements, or your breach of these Terms.",
		isUppercase: false,
	},
	{
		title: "14. Modifications, Governing Law, and Contact",
		content:
			"We may update these Terms by posting a revised version with a new effective date and providing at least 30 days' notice for material changes. These Terms are governed by the laws of Costa Rica, without regard to conflict-of-law principles, except where mandatory consumer protection laws in your U.S. state or country of residence apply. Questions, cancellation assistance, or legal notices: hola@gigblades.com (Sorin Labs / GigBlades, San Jose, Costa Rica).",
		isUppercase: false,
	},
];

const termsSectionsEs: LegalSection[] = [
	{
		title: "1. Operador y aceptación de los términos",
		content:
			'GigBlades (disponible en gigblades.com y app.gigblades.com) es operado por Sorin Labs ("nosotros"). Al acceder, activar una página o utilizar GigBlades (los "Servicios"), aceptás estos Términos de servicio ("Términos"). Si no estás de acuerdo, no utilicés los Servicios.',
		isUppercase: false,
	},
	{
		title: "2. Descripción del servicio y dominio propio",
		content:
			"GigBlades ofrece sitios web hospedados para artistas, incluyendo temas visuales (Claro, Oscuro y Party), formulario de contrataciones (bookings), métricas de visitas, hosting administrado, certificados SSL y panel de edición sin código. El dominio propio (.com, .cr u otro) se compra por separado directamente a tu nombre en el registrador de tu preferencia y no forma parte de los pagos a GigBlades.",
		isUppercase: false,
	},
	{
		title: "3. Registro de cuenta y capacidad",
		content:
			"Debés ser mayor de 18 años (o mayor de edad según tu jurisdicción) para registrar una cuenta o autorizar pagos. Te comprometés a brindar información veraz, resguardar tus credenciales de acceso y asumir responsabilidad por la actividad realizada bajo tu cuenta.",
		isUppercase: false,
	},
	{
		title: "4. Precios, Polar (Merchant of Record) e impuestos",
		content:
			"Los precios vigentes se muestran en nuestra página de precios: un pago único de activación de US$ 120 (que cubre la configuración inicial y tus primeros 30 días de plataforma) y una suscripción mensual de US$ 30/mes a partir del día 31 una vez autorizada. Polar (Polar Software, Inc.) actúa como Merchant of Record autorizado para procesar cobros, emitir comprobantes/facturas y calcular o recaudar impuestos aplicables (sales tax en EE. UU., IVA u otros tributos locales). Podremos ajustar tarifas futuras con al menos 30 días de aviso previo.",
		isUppercase: false,
	},
	{
		title: "5. Renovación automática y cancelación (FTC ROSCA y CA ARL)",
		content:
			"Al autorizar el Plan Mensual de US$ 30/mes, la suscripción se renueva automáticamente cada mes por US$ 30 (más impuestos aplicables) hasta que la cancelés. Podés cancelar en cualquier momento antes de la fecha de renovación directamente desde el Portal de Facturación de Polar (Panel > Ajustes > Facturación) o escribiendo a hola@gigblades.com con al menos 48 horas de antelación. Al cancelar, tu página sigue activa hasta el final del período ya pagado y luego se suspende el acceso público; no eliminamos automáticamente tu contenido ni afectamos la titularidad de tu dominio.",
		isUppercase: false,
	},
	{
		title: "6. Reembolsos, pagos fallidos y contracargos",
		content:
			"El cargo único de activación de US$ 120 cubre la puesta en marcha inmediata y los primeros 30 días de acceso, por lo que no es reembolsable una vez iniciado el aprovisionamiento de tu página, salvo que una ley obligatoria de protección al consumidor (como la Ley 7472 en Costa Rica o normativa estatal aplicable en EE. UU.) disponga lo contrario. Las renovaciones mensuales de US$ 30 no son reembolsables una vez cobradas y la cancelación aplica al cierre del ciclo vigente. Si un cobro mensual falla, la cuenta pasa a estado pendiente de pago y puede suspenderse hasta actualizar el método de pago en Polar. Un contracargo injustificado puede implicar la suspensión inmediata mientras se resuelve ante Polar.",
		isUppercase: false,
	},
	{
		title: "7. Uso aceptable",
		content:
			"Aceptás no utilizar GigBlades para fines ilícitos, interferir o sobrecargar la infraestructura, intentar acceder sin autorización a cuentas o datos de otros artistas, enviar correo no deseado o código malicioso, ni revender el servicio sin autorización escrita previa de Sorin Labs.",
		isUppercase: false,
	},
	{
		title: "8. Contenido del artista, enlaces externos y bookings",
		content:
			"Conservás la titularidad de tus textos, fotografías, logotipos, fechas y enlaces multimedia ('Contenido del Artista'). Otorgás a Sorin Labs una licencia limitada y no exclusiva para alojar, optimizar y mostrar dicho contenido únicamente para operar tu sitio. Garantizás contar con los derechos y autorizaciones necesarias sobre todo material o reproductor incrustado (YouTube, SoundCloud, Spotify). GigBlades solo provee el formulario técnico de contacto y no interviene ni asume responsabilidad en contratos, honorarios o disputas entre artistas y organizadores de eventos.",
		isUppercase: false,
	},
	{
		title: "9. Derechos de autor y política DMCA (17 U.S.C. 512)",
		content:
			"Respetamos la propiedad intelectual y atendemos solicitudes válidas bajo la Ley DMCA de EE. UU. y normativa aplicable. Titulares de derechos pueden enviar una notificación escrita a nuestro agente designado en hola@gigblades.com (Asunto: DMCA Notice) indicando la obra protegida, la URL exacta en GigBlades, datos de contacto y declaración de buena fe bajo pena de perjurio. Podemos retirar material reportado y cancelar cuentas con infracciones reiteradas.",
		isUppercase: false,
	},
	{
		title: "10. Propiedad intelectual de la plataforma y confidencialidad",
		content:
			"El software, plantillas, diseños y código de GigBlades pertenecen a Sorin Labs. Recibís una licencia limitada, no exclusiva y revocable para utilizar la plataforma mientras tu cuenta esté al día. Ambas partes se comprometen a resguardar la información no pública intercambiada para prestar el servicio.",
		isUppercase: false,
	},
	{
		title: "11. Garantías y exclusión de responsabilidad",
		content:
			'LOS SERVICIOS SE PROVEEN "TAL CUAL" Y "SEGÚN DISPONIBILIDAD", SIN GARANTÍAS EXPRESAS NI IMPLÍCITAS DE COMERCIALIZACIÓN, IDONEIDAD PARA UN PROPÓSITO PARTICULAR O NO INFRACCIÓN. NO GARANTIZAMOS DISPONIBILIDAD ININTERRUMPIDA NI AUSENCIA TOTAL DE ERRORES EN LA PLATAFORMA O EN TERCEROS INTEGRADOS.',
		isUppercase: true,
	},
	{
		title: "12. Limitación de responsabilidad",
		content:
			"EN LA MÁXIMA MEDIDA PERMITIDA POR LA LEY, SORIN LABS Y GIGBLADES NO SERÁN RESPONSABLES POR DAÑOS INDIRECTOS, INCIDENTALES, ESPECIALES, CONSECUENTES O PUNITIVOS, NI POR PÉRDIDA DE CONTRATACIONES, INGRESOS O DATOS. NUESTRA RESPONSABILIDAD TOTAL ACUMULADA NO EXCEDERÁ EL MONTO EFECTIVAMENTE PAGADO POR VOS EN GIGBLADES DURANTE LOS DOCE MESES PREVIOS AL RECLAMO.",
		isUppercase: true,
	},
	{
		title: "13. Indemnidad",
		content:
			"Aceptás mantener indemne a Sorin Labs, GigBlades y su equipo frente a reclamos de terceros derivados de tu Contenido del Artista, reclamaciones de derechos sobre música o medios publicados, tus eventos o el incumplimiento de estos Términos.",
		isUppercase: false,
	},
	{
		title: "14. Modificaciones, ley aplicable y contacto",
		content:
			"Podemos actualizar estos Términos publicando la versión revisada con su fecha de vigencia y notificando cambios sustanciales con al menos 30 días de antelación. Se rigen por las leyes de la República de Costa Rica, salvo normas imperativas de protección al consumidor en tu estado o país de residencia. Consultas, cancelaciones o notificaciones legales: hola@gigblades.com (Sorin Labs / GigBlades, San José, Costa Rica).",
		isUppercase: false,
	},
];

export function getTermsSections(locale: Locale): LegalSection[] {
	return locale === "en" ? termsSectionsEn : termsSectionsEs;
}

export const termsSections: LegalSection[] = termsSectionsEn;
