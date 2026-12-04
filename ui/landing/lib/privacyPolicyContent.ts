import type { Locale } from "@/lib/i18n/locales";
import type { LegalSection } from "@/lib/termsContent";

export const PRIVACY_EFFECTIVE_DATE = "December 3, 2026";
export const PRIVACY_EFFECTIVE_DATE_ES = "3 de diciembre de 2026";

const privacySectionsEn: LegalSection[] = [
	{
		title: "1. Controller and Scope",
		content:
			'This Privacy Policy explains how Sorin Labs, operating GigBlades ("we," "us," or "our"), collects, processes, and protects personal information across gigblades.com, app.gigblades.com, our onboarding checkout, and hosted artist pages (the "Services").',
		isUppercase: false,
	},
	{
		title: "2. Information We Collect",
		content:
			"We collect information you provide directly: artist name, account name, email address, optional phone/WhatsApp number, country, province or city, social/music handles, referral code, onboarding schedule, and Artist Content (bios, press photos, dates, and media links). We also record first-party page visit counts (such as route path, device category, country header, and timestamp) without building cross-site advertising profiles, plus server security logs (IP address, user-agent, and anti-bot challenge verification). Payment card details are collected and stored solely by our payment processors (Polar and fallback gateways); GigBlades never stores card numbers or CVVs.",
		isUppercase: false,
	},
	{
		title: "3. Booking Inquiries and Organizer Data",
		content:
			"When event organizers, brands, or clients submit a booking inquiry through an artist's public website, GigBlades acts as a service provider/processor on behalf of that artist to deliver the inquiry to their studio panel, email, and WhatsApp link. Each artist is responsible for handling inquiry contact details lawfully.",
		isUppercase: false,
	},
	{
		title: "4. Purposes and Legal Bases",
		content:
			"We use personal information to provision and host artist pages, process activation and subscription billing, verify security challenges, deliver booking alerts, provide customer support, calculate partner/referral commissions where applicable, and comply with legal obligations. Where required (including GDPR and Costa Rica Law 8968), we rely on contract performance, legitimate security and operational interests, legal compliance, and your explicit consent.",
		isUppercase: false,
	},
	{
		title: "5. Named Sub-Processors and Data Sharing",
		content:
			"We do not sell or share personal information for cross-context behavioral advertising. We share data strictly as needed with infrastructure and service sub-processors bound by security and confidentiality obligations: Polar (Polar Software, Inc., Merchant of Record billing, invoicing, and tax compliance), Supabase (managed PostgreSQL database, authentication, and media storage), Vercel (web hosting, edge routing, and serverless APIs), Cloudflare (Turnstile bot mitigation, DNS routing, and network security), and Resend (transactional access and notification emails).",
		isUppercase: false,
	},
	{
		title: "6. International Transfers",
		content:
			"Because Sorin Labs operates from Costa Rica and serves artists in Costa Rica, the United States, and globally, personal information may be processed on cloud infrastructure located in the United States, Costa Rica, or the European Economic Area. We apply contractual safeguards (such as Standard Contractual Clauses or equivalent frameworks) where required by applicable law.",
		isUppercase: false,
	},
	{
		title: "7. Data Retention and Account Cancellation",
		content:
			"We retain account, billing order records, and Artist Content while your account remains active and as required for tax, accounting, fraud prevention, or legal compliance. If you cancel your monthly subscription, your public page is suspended at the end of the paid period, while your stored Artist Content is preserved rather than automatically deleted so you may reactivate or request export/deletion at any time by writing to hola@gigblades.com.",
		isUppercase: false,
	},
	{
		title: "8. Essential Cookies and Local Storage",
		content:
			"GigBlades uses strictly necessary cookies and browser storage to operate the platform securely: HttpOnly authentication session and CSRF cookies for the studio panel, language preference cookie (gb_locale), referral attribution cookie (gb_ref), checkout order state cookies, and Cloudflare Turnstile security tokens. We do not use third-party advertising trackers.",
		isUppercase: false,
	},
	{
		title: "9. Security",
		content:
			"We protect data with HTTPS/TLS encryption in transit, tenant-isolated database access controls, signed webhook verification, hashed passwords, and HttpOnly session tokens. No online system can guarantee absolute security.",
		isUppercase: false,
	},
	{
		title: "10. Your Privacy Rights (Costa Rica Law 8968, US CCPA/CPRA, GDPR)",
		content:
			"Under Costa Rica Law No. 8968 (Ley de Protección de la Persona frente al Tratamiento de sus Datos Personales, regulated by PRODHAB), you may exercise ARCO rights to access, rectify, cancel/delete, or revoke consent regarding personal data stored in our database. Under U.S. state privacy laws (including California CCPA/CPRA), you have the right to know categories of data collected, request access or deletion, correct inaccurate information, confirm that we do not sell or share personal data for targeted advertising, and receive non-discriminatory treatment. EEA and UK users additionally hold rights to portability, restriction, objection, and lodging a complaint with a supervisory authority. Submit any privacy request to hola@gigblades.com.",
		isUppercase: false,
	},
	{
		title: "11. Children's Privacy",
		content:
			"GigBlades is not intended for individuals under 16 years old (or 18 for paid accounts). We do not knowingly collect personal data from children. If you believe a minor has provided personal data, contact hola@gigblades.com so we can promptly remove it.",
		isUppercase: false,
	},
	{
		title: "12. Updates and Contact Information",
		content:
			"We may update this Privacy Policy and will post the revised version with a new effective date. Privacy inquiries, data export requests, or deletion requests: hola@gigblades.com (Sorin Labs / GigBlades, San Jose, Costa Rica).",
		isUppercase: false,
	},
];

const privacySectionsEs: LegalSection[] = [
	{
		title: "1. Responsable del tratamiento y alcance",
		content:
			'Esta Política de privacidad explica cómo Sorin Labs, operador de GigBlades ("nosotros"), recopila, utiliza y protege los datos personales en gigblades.com, app.gigblades.com, el proceso de registro/pago y las páginas públicas de artistas (los "Servicios").',
		isUppercase: false,
	},
	{
		title: "2. Información que recopilamos",
		content:
			"Recopilamos la información que brindás directamente: nombre artístico, nombre de cuenta, correo electrónico, teléfono/WhatsApp opcional, país, provincia o ciudad, enlaces sociales o de proyecto, código de referido, horario de bienvenida y Contenido del Artista (bio, fotos de prensa, fechas y enlaces multimedia). También registramos conteos de visitas de primera parte (ruta, tipo de dispositivo, país estimado y fecha) sin perfiles publicitarios entre sitios, además de registros técnicos de seguridad (IP, navegador y validación anti-bots). Los datos de tarjeta los procesan exclusivamente Polar y pasarelas habilitadas; GigBlades nunca almacena números de tarjeta ni códigos CVV.",
		isUppercase: false,
	},
	{
		title: "3. Consultas de contratación (bookings)",
		content:
			"Cuando un organizador, marca o cliente envía una solicitud en la página pública de un artista, GigBlades actúa como encargado técnico del tratamiento por cuenta del artista para entregar esa consulta en su panel, correo y enlace de WhatsApp. Cada artista es responsable del uso lícito de los datos de contacto recibidos.",
		isUppercase: false,
	},
	{
		title: "4. Finalidades y bases jurídicas",
		content:
			"Tratamos los datos para alojar y administrar páginas de artistas, procesar pagos de activación y suscripción, validar controles de seguridad, entregar alertas de bookings, atender soporte, liquidar comisiones de referidos cuando aplique y cumplir deberes legales. Según corresponda (incluyendo la Ley 8968 de Costa Rica y el RGPD), nos apoyamos en la ejecución del contrato, el interés legítimo de seguridad y operación, obligaciones legales y tu consentimiento informado.",
		isUppercase: false,
	},
	{
		title: "5. Subencargados de tratamiento y no venta de datos",
		content:
			"No vendemos ni compartimos datos personales para publicidad conductual cruzada. Compartimos datos únicamente en lo estrictamente necesario con proveedores bajo acuerdos de confidencialidad y seguridad: Polar (Polar Software, Inc., cobros como Merchant of Record, facturación e impuestos), Supabase (base de datos PostgreSQL, autenticación y almacenamiento de imágenes), Vercel (alojamiento web, enrutamiento edge y APIs), Cloudflare (protección anti-bots Turnstile, DNS y seguridad de red) y Resend (envío de correos transaccionales).",
		isUppercase: false,
	},
	{
		title: "6. Transferencias internacionales de datos",
		content:
			"Debido a que Sorin Labs opera desde Costa Rica y atiende artistas en Costa Rica, Estados Unidos y otros mercados, los datos pueden procesarse en servidores ubicados en Estados Unidos, Costa Rica o el Espacio Económico Europeo mediante garantías contractuales adecuadas conforme a la legislación aplicable.",
		isUppercase: false,
	},
	{
		title: "7. Conservación de datos y cancelación",
		content:
			"Conservamos la información de cuenta, registros fiscales de órdenes y Contenido del Artista mientras tu cuenta esté activa y durante los plazos legales, tributarios o de prevención de fraude aplicables. Si cancelás tu suscripción mensual, la página pública se suspende al finalizar el período pagado, pero conservamos tu contenido guardado (sin borrado automático) para que podás reactivarlo o pedir su exportación o eliminación escribiendo a hola@gigblades.com.",
		isUppercase: false,
	},
	{
		title: "8. Cookies esenciales y almacenamiento local",
		content:
			"Utilizamos únicamente cookies y almacenamiento técnico necesario para el funcionamiento seguro del servicio: cookies HttpOnly de sesión y CSRF del panel, preferencia de idioma (gb_locale), atribución de referido (gb_ref), estado de orden en checkout y tokens de seguridad de Cloudflare Turnstile. No usamos rastreadores publicitarios de terceros.",
		isUppercase: false,
	},
	{
		title: "9. Medidas de seguridad",
		content:
			"Protegemos la información mediante cifrado TLS/HTTPS en tránsito, aislamiento de datos por artista, verificación criptográfica de webhooks, hash seguro de contraseñas y sesiones HttpOnly. Ningún sistema en internet es invulnerable al 100 %.",
		isUppercase: false,
	},
	{
		title: "10. Tus derechos (Costa Rica Ley 8968, EE. UU. CCPA/CPRA y RGPD)",
		content:
			"Conforme a la Ley N.° 8968 de Costa Rica (supervisada por PRODHAB), tenés derecho de acceso, rectificación, cancelación/supresión y revocación del consentimiento (derechos ARCO) sobre los datos personales tratados por Sorin Labs. Conforme a leyes de privacidad estatales de Estados Unidos (como CCPA/CPRA en California), tenés derecho a conocer las categorías de datos recopiladas, solicitar acceso, corrección o eliminación, confirmar que no vendemos ni compartimos datos personales para publicidad dirigida y no recibir discriminación al ejercer tus derechos. Usuarios del EEE y Reino Unido cuentan además con portabilidad, limitación, oposición y reclamo ante su autoridad de control. Escribí a hola@gigblades.com para ejercer cualquier derecho.",
		isUppercase: false,
	},
	{
		title: "11. Privacidad de menores",
		content:
			"GigBlades no está dirigido a menores de 16 años (ni a menores de 18 años para cuentas de pago). Si detectás datos de un menor en nuestra plataforma, escribinos a hola@gigblades.com para eliminarlos de inmediato.",
		isUppercase: false,
	},
	{
		title: "12. Actualizaciones y contacto",
		content:
			"Podemos actualizar esta Política publicando la nueva versión con su fecha de vigencia. Dudas, exportación o eliminación de datos: hola@gigblades.com (Sorin Labs / GigBlades, San José, Costa Rica).",
		isUppercase: false,
	},
];

export function getPrivacyPolicySections(locale: Locale): LegalSection[] {
	return locale === "en" ? privacySectionsEn : privacySectionsEs;
}

export const privacyPolicySections: LegalSection[] = privacySectionsEn;
