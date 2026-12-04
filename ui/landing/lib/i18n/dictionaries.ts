import type { Locale } from "./locales";

export type OverviewTabId = "disena" | "contrataciones" | "crece";

export type StudioTopicId = "color" | "bio" | "fechas" | "bookings" | "musica";

export type FaqItem = {
	id: number;
	question: string;
	answer: string;
};

export type PlanItem = {
	id: string;
	label: string;
	desc: string;
	category: string;
};

export type Dictionary = {
	seo: {
		homeTitle: string;
		homeDescription: string;
		homeKeywords: string[];
		ogAlt: string;
		orgDescription: string;
		pricingTitle: string;
		pricingDescription: string;
		accesoTitle: string;
		accesoDescription: string;
		termsTitle: string;
		termsDescription: string;
		privacyTitle: string;
		privacyDescription: string;
		signInTitle: string;
	};
	nav: {
		skipToContent: string;
		brandAriaLabel: string;
		primaryNavLabel: string;
		mobileNavLabel: string;
		product: string;
		pricing: string;
		showcase: string;
		signIn: string;
		createPage: string;
		openMenu: string;
		closeMenu: string;
		languageAriaLabel: string;
	};
	hero: {
		headingPrefix: string;
		rotatingPhrases: readonly string[];
		subtitle: string;
		cta: string;
		previewAlt: string;
		previewAriaLabel: string;
	};
	overview: {
		heading: string;
		subtitle: string;
		tablistLabel: string;
		tabs: ReadonlyArray<{ id: OverviewTabId; label: string }>;
		panelTitle: string;
		publishedBadge: string;
		panelRows: readonly string[];
		domainsTitle: string;
		sslBadge: string;
		explorePrefix: string;
		cardsByTab: Record<
			OverviewTabId,
			readonly [
				{ id: string; title: string; description: string; alt: string },
				{ id: string; title: string; description: string; alt: string },
			]
		>;
	};
	studio: {
		heading: string;
		subtitle: string;
		tablistLabel: string;
		topics: ReadonlyArray<{
			id: StudioTopicId;
			label: string;
			headline: string;
		}>;
		orbitAlts: Record<string, string>;
	};
	analytics: {
		heading: string;
		subtitle: string;
		cta: string;
		regionSwitchLabel: string;
		regions: Record<
			"cr" | "us",
			{
				label: string;
				bookingCity: string;
				visitCountry: string;
				mapAriaLabel: string;
			}
		>;
		cards: {
			bookingTitle: string;
			bookingType: string;
			visitTitle: string;
			visitDevice: string;
			setTitle: string;
			setTrack: string;
		};
	};
	planGrid: {
		heading: string;
		subtitle: string;
		showAll: string;
		showLess: string;
		pricingLink: string;
	};
	community: {
		heading: string;
		subtitle: string;
		cardAlt: string;
	};
	finalCta: {
		heading: string;
		subtitle: string;
		primaryCta: string;
		secondaryCta: string;
	};
	pricing: {
		headingLine1: string;
		headingLine2: string;
		subtitleLine1: string;
		subtitleLine2: string;
		billingNote: string;
		setupCard: {
			stepLabel: string;
			title: string;
			price: string;
			unit: string;
			description: string;
			cta: string;
			features: readonly string[];
		};
		monthlyCard: {
			stepLabel: string;
			title: string;
			badge: string;
			price: string;
			unit: string;
			description: string;
			cta: string;
			features: readonly string[];
		};
		domainCard: {
			stepLabel: string;
			title: string;
			price: string;
			unit: string;
			description: string;
			cta: string;
			features: readonly string[];
		};
		polarDisclosurePrefix: string;
		polarDisclosureTerms: string;
		polarDisclosureAnd: string;
		polarDisclosurePrivacy: string;
		compare: {
			eyebrow: string;
			heading: string;
			subtitle: string;
			columnCompare: string;
			columnBrandSubtitle: string;
			columnSeparate: string;
			columnSeparateSubtitle: string;
			includedAriaLabel: string;
			rows: ReadonlyArray<{
				title: string;
				description: string;
				separate: string;
			}>;
		};
	};
	faq: {
		eyebrow: string;
		heading: string;
		subtitle: string;
		items: readonly FaqItem[];
	};
	planItems: readonly PlanItem[];
	footer: {
		tagline: string;
		productHeading: string;
		productLinks: ReadonlyArray<{ label: string; href: string }>;
		platformHeading: string;
		platformLinks: {
			pricing: string;
			createPage: string;
			signIn: string;
			liveSites: string;
		};
		legalHeading: string;
		terms: string;
		privacy: string;
		copyright: string;
		region: string;
		sslNote: string;
		currency: string;
		languageLabel: string;
	};
	legal: {
		eyebrow: string;
		termsTitle: string;
		privacyTitle: string;
		effectivePrefix: string;
		effectiveDateTerms: string;
		effectiveDatePrivacy: string;
	};
	acceso: {
		questions: readonly string[];
		hints: readonly string[];
		provinceHints: Record<string, string>;
		referralBadgeLabel: string;
		progressDone: string;
		progressStepAria: (step: number, total: number) => string;
		backAriaLabel: string;
		skipLabel: string;
		continueLabel: string;
		continueToPayLabel: string;
		bookNoPayLabel: string;
		preparingPaymentLabel: string;
		sendingLabel: string;
		countryLabel: string;
		provinceLabel: string;
		countrySoonLabel: string;
		countries: {
			cr: string;
			us: string;
		};
		placeholders: {
			artist: string;
			email: string;
			phone: string;
			instagram: string;
		};
		errors: {
			artistEmpty: string;
			artistShort: string;
			emailEmpty: string;
			emailSpaces: string;
			emailAt: string;
			emailBeforeAt: string;
			emailDomain: string;
			emailExtension: string;
			emailInvalid: string;
			phoneInvalid: string;
			countryUnavailable: string;
			provinceRequired: string;
			instagramInvalid: string;
			meetingRequired: string;
			turnstileRequired: string;
			turnstileFailed: string;
			paymentPending: string;
			paymentVerifyFailed: string;
			paymentStartFailed: string;
			paymentIncompletePolar: string;
			paymentIncompleteTilopay: string;
			paymentTimeout: string;
			networkError: string;
			waitlistFailed: string;
			waitlistTimeout: string;
		};
		calendar: {
			prevMonth: string;
			nextMonth: string;
			weekdays: readonly [string, string, string, string, string, string, string];
			hourLabel: string;
		};
		checkoutSummary: {
			title: string;
			todayLabel: string;
			todayAmount: string;
			todayNote: string;
			monthlyLabel: string;
			monthlyAmount: string;
			monthlyNote: string;
			domainNote: string;
			polarNote: string;
			consentPrefix: string;
			termsLink: string;
			consentMiddle: string;
			privacyLink: string;
			consentSuffix: string;
		};
		checkoutCompactSummary: string;
		checkoutReturnedNotice: string;
		openCheckoutFallback: string;
		backToFormLabel: string;
		redirecting: {
			title: string;
			subtitle: string;
		};
		verifying: {
			title: string;
			subtitle: string;
		};
		success: {
			paidTitle: string;
			paidSubtitle: string;
			alreadyJoinedTitle: string;
			alreadyJoinedSubtitle: (place: string) => string;
			unpaidTitle: string;
			unpaidSubtitle: string;
			badgeConfirmed: string;
			durationLabel: string;
			paymentConfirmedLabel: string;
			addToCalendar: string;
			backHome: string;
			calendarEventTitle: (artist: string) => string;
			calendarEventDetails: string;
		};
	};
	signIn: {
		backToSite: string;
		title: string;
		subtitle: string;
		emailLabel: string;
		emailPlaceholder: string;
		passwordLabel: string;
		showPassword: string;
		hidePassword: string;
		submitIdle: string;
		submitLoading: string;
		emailInvalidError: string;
		passwordInvalidError: string;
		authFailedError: string;
		dividerLabel: string;
		noAccountPrompt: string;
		createPageLink: string;
		supportText: string;
		legalPrefix: string;
		termsLink: string;
		legalAnd: string;
		privacyLink: string;
	};
	notFound: {
		title: string;
		subtitle: string;
		backHome: string;
	};
};

const es: Dictionary = {
	seo: {
		homeTitle: "Página propia para artistas | GigBlades",
		homeDescription:
			"Página oficial, formulario de bookings y panel propio para artistas. US$ 120 de activación (incluye los primeros 30 días) y US$ 30 al mes desde el día 31.",
		homeKeywords: [
			"página para artistas",
			"sitio web para artistas",
			"bookings para artistas",
			"dominio propio artista",
			"GigBlades",
			"press kit artista",
			"página para músicos y DJs",
		],
		ogAlt: "GigBlades: página propia para artistas",
		orgDescription:
			"Plataforma de páginas oficiales, bookings y panel editable para artistas. US$ 120 de activación inicial (incluye los primeros 30 días) y US$ 30 al mes desde el día 31. El dominio se compra aparte.",
		pricingTitle: "Precios",
		pricingDescription:
			"US$ 120 de activación única (incluye los primeros 30 días) y US$ 30 al mes desde el día 31. Hosting, SSL y panel incluidos; el dominio propio va aparte.",
		accesoTitle: "Creá tu página",
		accesoDescription:
			"Elegí tu horario de bienvenida y completá la activación de tu página oficial de artista en GigBlades.",
		termsTitle: "Términos de servicio",
		termsDescription:
			"Términos de servicio, facturación con Polar, renovación mensual y uso de GigBlades por Sorin Labs.",
		privacyTitle: "Política de privacidad",
		privacyDescription:
			"Política de privacidad de GigBlades y Sorin Labs para Costa Rica, Estados Unidos y usuarios internacionales.",
		signInTitle: "Iniciar sesión",
	},
	nav: {
		skipToContent: "Saltar al contenido",
		brandAriaLabel: "GigBlades, inicio",
		primaryNavLabel: "Navegación principal",
		mobileNavLabel: "Menú móvil",
		product: "Producto",
		pricing: "Precios",
		showcase: "Ejemplos",
		signIn: "Entrar",
		createPage: "Creá tu página",
		openMenu: "Abrir menú",
		closeMenu: "Cerrar menú",
		languageAriaLabel: "Cambiar idioma",
	},
	hero: {
		headingPrefix: "La forma más directa de",
		rotatingPhrases: [
			"tener tu página de artista",
			"recibir contrataciones",
			"mostrar tu música y fechas",
			"conectar tu dominio propio",
		],
		subtitle:
			"Tu sitio oficial, formulario de bookings y panel en un lugar. US$ 120 de activación (incluye tus primeros 30 días) y US$ 30 al mes desde el día 31.",
		cta: "Creá tu página",
		previewAlt: "Vista de escritorio de la página oficial de Hndrxx en GigBlades",
		previewAriaLabel: "Vista previa de la página de Hndrxx en GigBlades",
	},
	overview: {
		heading: "Tu página, tus fechas y tus bookings en un lugar",
		subtitle:
			"Publicá tu perfil profesional, recibí solicitudes de eventos y editá todo desde un solo panel.",
		tablistLabel: "Secciones del producto GigBlades",
		tabs: [
			{ id: "disena", label: "Diseño" },
			{ id: "contrataciones", label: "Bookings" },
			{ id: "crece", label: "Panel y dominio" },
		],
		panelTitle: "Panel de gestión",
		publishedBadge: "Publicado",
		panelRows: [
			"Tema activo: Party",
			"Imágenes comprimidas al subir",
			"Datos aislados por artista",
			"Cambios publicados al guardar",
		],
		domainsTitle: "Dominios conectados",
		sslBadge: "SSL activo",
		explorePrefix: "Explorar",
		cardsByTab: {
			disena: [
				{
					id: "version-movil",
					title: "Versión móvil",
					description:
						"Tu enlace principal para Instagram, rápido de abrir y claro en cualquier teléfono.",
					alt: "Vista móvil de la página oficial de Hndrxx en GigBlades",
				},
				{
					id: "sitio-completo",
					title: "Sitio completo",
					description:
						"Bio, press kit, galería de fotos, fechas, música y redes con identidad propia.",
					alt: "Sitio completo de Hndrxx en GigBlades",
				},
			],
			contrataciones: [
				{
					id: "formulario-booking",
					title: "Formulario de booking",
					description:
						"Recibí consultas de eventos, festivales, venues y marcas directo en tu panel y WhatsApp.",
					alt: "Formulario de contrataciones de Hndrxx en GigBlades",
				},
				{
					id: "agenda-y-sets",
					title: "Agenda y música",
					description:
						"Mostrá tus próximas presentaciones y lanzamientos de YouTube o SoundCloud en orden.",
					alt: "Sección de música y agenda de Hndrxx en GigBlades",
				},
			],
			crece: [
				{
					id: "panel-sin-codigo",
					title: "Panel editable sin código",
					description:
						"Cambiá de tema, actualizá tu agenda y subí fotos con optimización automática.",
					alt: "Vista del panel de edición de GigBlades",
				},
				{
					id: "dominio-propio",
					title: "Dominio propio con HTTPS",
					description:
						"Conectá el dominio que comprés aparte y mantené tu marca bajo tu propio control.",
					alt: "Dominios conectados con certificado HTTPS en GigBlades",
				},
			],
		},
	},
	studio: {
		heading: "Tu color, tu estilo, sin código",
		subtitle:
			"Elegís entre tema Claro, Oscuro o Party, ajustás tu color principal, cargás tus fotos, bio, fechas y música, y publicás al guardar. Hosting y SSL incluidos.",
		tablistLabel: "Secciones editables en el panel",
		topics: [
			{
				id: "color",
				label: "Color",
				headline: "Elegí tema y color para tu página",
			},
			{
				id: "bio",
				label: "Bio",
				headline: "Tu bio y fotos listas para prensa",
			},
			{
				id: "fechas",
				label: "Fechas",
				headline: "Agenda de shows siempre al día",
			},
			{
				id: "bookings",
				label: "Bookings",
				headline: "Recibí bookings directo en tu panel",
			},
			{
				id: "musica",
				label: "Música",
				headline: "Mostrá tus lanzamientos y presentaciones",
			},
		],
		orbitAlts: {
			"hndrxx-desktop": "Captura de escritorio del sitio de Hndrxx",
			"nico-desktop": "Captura de escritorio del sitio de Nico Rivas",
			"hndrxx-sets-orbit": "Captura de escritorio de la sección de música de Hndrxx",
			"hndrxx-sets": "Sección de música y videos publicados en el sitio de Hndrxx",
			"hndrxx-bookings": "Formulario de contrataciones en el sitio de Hndrxx",
			"nico-mobile": "Vista móvil del sitio de Nico Rivas",
		},
	},
	analytics: {
		heading: "Sabé quién te visita y recibí bookings directos",
		subtitle:
			"Consultá las visitas de tu página y recibí cada solicitud de contratación en tu panel, por correo y con enlace directo a WhatsApp.",
		cta: "Empezá ahora",
		regionSwitchLabel: "Región del mapa",
		regions: {
			cr: {
				label: "Costa Rica",
				bookingCity: "San José, Costa Rica",
				visitCountry: "CR / Costa Rica",
				mapAriaLabel: "Mapa de Costa Rica",
			},
			us: {
				label: "Estados Unidos",
				bookingCity: "Miami, FL",
				visitCountry: "US / Estados Unidos",
				mapAriaLabel: "Mapa de Estados Unidos",
			},
		},
		cards: {
			bookingTitle: "Nueva solicitud de booking",
			bookingType: "Show / Festival",
			visitTitle: "Visita registrada",
			visitDevice: "Móvil",
			setTitle: "Lanzamiento destacado",
			setTrack: "AFROBUNCH vol.1",
		},
	},
	planGrid: {
		heading: "Todo lo que incluye tu página",
		subtitle:
			"Un plan directo: US$ 120 de activación (incluye tus primeros 30 días) y US$ 30 al mes desde el día 31. El dominio propio se compra aparte.",
		showAll: "Ver todo",
		showLess: "Ver menos",
		pricingLink: "Ver detalle en Precios",
	},
	community: {
		heading: "Ejemplo real en producción",
		subtitle:
			"Visitá un sitio publicado con GigBlades en dominio propio para ver cómo responde en vivo.",
		cardAlt: "Página móvil de Hndrxx en producción",
	},
	finalCta: {
		heading: "Publicá tu página de artista hoy",
		subtitle:
			"US$ 120 de activación (incluye tus primeros 30 días) y US$ 30 al mes desde el día 31. El dominio lo comprás aparte a tu nombre.",
		primaryCta: "Creá tu página",
		secondaryCta: "Ver precios",
	},
	pricing: {
		headingLine1: "Un solo plan, sin letras chicas.",
		headingLine2: "Todo listo para tu proyecto.",
		subtitleLine1:
			"Pagás US$ 120 una sola vez para crear y publicar tu página (incluye tus primeros 30 días).",
		subtitleLine2:
			"A partir del día 31 seguís por US$ 30 al mes. El dominio propio va aparte y nunca cobramos comisiones por booking.",
		billingNote:
			"Primeros 30 días cubiertos con tu activación | Dominio propio aparte",
		setupCard: {
			stepLabel: "01 / Día 1",
			title: "Activación inicial",
			price: "US$ 120",
			unit: "pago único",
			description:
				"Se paga una sola vez al empezar. Diseñamos, configuramos y publicamos tu sitio oficial, con tus primeros 30 días ya incluidos.",
			cta: "Empezar activación",
			features: [
				"Diseño completo en tema Claro, Oscuro o Party",
				"Bio, fotos optimizadas, fechas y lanzamientos cargados",
				"Primeros 30 días incluidos (sin cobro mensual el primer mes)",
				"Formulario de bookings directo a panel, correo y WhatsApp",
				"Sesión de bienvenida (15 min) para dejar todo en línea",
			],
		},
		monthlyCard: {
			stepLabel: "02 / Desde el día 31",
			title: "Plan mensual",
			badge: "Desde el día 31",
			price: "US$ 30",
			unit: "/ mes",
			description:
				"Empieza recién al terminar tu primer mes. Mantiene tu página rápida y en línea con panel editable, analítica, hosting y SSL.",
			cta: "Crear mi página",
			features: [
				"Sitio móvil y de escritorio siempre en línea",
				"Editá bio, fechas, fotos y enlaces desde el celular",
				"Bookings ilimitados con 0% de comisión",
				"Hosting administrado y certificado SSL automático",
				"Datos, archivos y visitas aisladas por artista",
				"Cancelás en un clic cuando querás, sin permanencia",
			],
		},
		domainCard: {
			stepLabel: "03 / Opcional y aparte",
			title: "Tu dominio propio",
			price: "Aparte",
			unit: "a tu nombre",
			description:
				"No está incluido en GigBlades. Lo comprás directo en tu registrador (Cloudflare, Namecheap o GoDaddy) y te ayudamos a conectarlo sin recargos.",
			cta: "Consultar conexión",
			features: [
				"Registrado 100% a tu nombre, sin intermediarios",
				"Costo estándar del registrador (~US$ 10 a 15/año en .com)",
				"Compatible con .com, .cr, .dev y cualquier extensión",
				"HTTPS automático apenas apuntan los DNS",
				"Si cancelás GigBlades, seguís siendo dueño de tu dominio",
			],
		},
		polarDisclosurePrefix:
			"Los pagos y la facturación los procesa Polar (Merchant of Record). La mensualidad de US$ 30 se renueva automáticamente cada mes desde el día 31 hasta que cancelés en el portal de facturación. Al continuar aceptás los",
		polarDisclosureTerms: "Términos de servicio",
		polarDisclosureAnd: "y la",
		polarDisclosurePrivacy: "Política de privacidad",
		compare: {
			eyebrow: "Plan GigBlades",
			heading: "Un solo lugar en vez de herramientas sueltas",
			subtitle:
				"Centralizá tu página oficial, bookings, agenda y hosting en un panel pensado para artistas.",
			columnCompare: "Incluido",
			columnBrandSubtitle: "INCLUIDO",
			columnSeparate: "Por separado",
			columnSeparateSubtitle: "MÚLTIPLES CUENTAS",
			includedAriaLabel: "Incluido en GigBlades",
			rows: [
				{
					title: "Sitio oficial y enlace de biografía",
					description:
						"Tu página propia en móvil y escritorio lista para compartir en redes y press kits.",
					separate: "Linktree genérico",
				},
				{
					title: "Formulario de bookings y WhatsApp",
					description:
						"Recibí consultas de eventos en tu panel, por correo o directo a tu teléfono.",
					separate: "Formulario externo",
				},
				{
					title: "Agenda de fechas y lanzamientos",
					description:
						"Mostrá tus próximas presentaciones, videos y música en orden sin depender de mensajes sueltos.",
					separate: "Mensajes dispersos",
				},
				{
					title: "Panel editable y optimización de fotos",
					description:
						"Actualizá bio, fotos y enlaces cuando querás con compresión automática de imágenes.",
					separate: "Web manual sin soporte",
				},
				{
					title: "Hosting, SSL y datos aislados",
					description:
						"Seguridad, certificado HTTPS y espacio propio incluidos en tu mensualidad.",
					separate: "Hosting aparte",
				},
			],
		},
	},
	faq: {
		eyebrow: "Preguntas frecuentes",
		heading: "¿Tenés dudas?",
		subtitle: "Respuestas claras sobre precios, dominio, tiempos y cancelación.",
		items: [
			{
				id: 1,
				question: "¿Cómo funciona el cobro de US$ 120 y US$ 30 al mes?",
				answer:
					"Pagás US$ 120 una sola vez para activar y dejar lista tu página. Ese pago incluye tus primeros 30 días de plataforma.\n\nA partir del día 31 empieza la suscripción mensual de US$ 30/mes, procesada de forma segura por Polar. Cero comisiones por booking.",
			},
			{
				id: 7,
				question: "¿El dominio propio va incluido?",
				answer:
					"No. El dominio lo comprás vos directamente a tu nombre en cualquier registrador (por ejemplo Cloudflare, Namecheap o GoDaddy).\n\nNosotros te ayudamos a conectarlo con HTTPS automático sin cargos extra.",
			},
			{
				id: 2,
				question: "¿Puedo cancelar la suscripción mensual cuando quiera?",
				answer:
					"Sí. Podés cancelar en cualquier momento desde tu portal de facturación dentro del panel. Tu página sigue activa hasta el final del período ya pagado.\n\nNo borramos tu contenido automáticamente al cancelar, y tu dominio sigue siendo tuyo.",
			},
			{
				id: 3,
				question: "¿Necesito saber programar o diseñar?",
				answer:
					"No. Elegís entre tema Claro, Oscuro o Party, seleccionás tu color de acento y cargás tu bio, fotos, fechas, música y redes desde el panel.",
			},
			{
				id: 4,
				question: "¿Cómo me llegan las solicitudes de contratación?",
				answer:
					"Cada solicitud del formulario en tu página se guarda en tu panel, llega por correo y, si configuraste tu teléfono, incluye acceso directo para responder por WhatsApp.",
			},
			{
				id: 5,
				question: "¿Mis datos y archivos están separados de otros artistas?",
				answer:
					"Sí. Cada artista cuenta con sus propios registros, panel de edición y métricas aisladas dentro de la plataforma.",
			},
		],
	},
	planItems: [
		{
			id: "activation",
			label: "Activación y primeros 30 días",
			desc: "US$ 120 una sola vez para dejar tu página lista e incluir el primer mes completo.",
			category: "Activación",
		},
		{
			id: "monthly",
			label: "Mensualidad desde el día 31",
			desc: "US$ 30/mes por hosting, certificado SSL, panel editable y analítica de visitas.",
			category: "Plan",
		},
		{
			id: "domain",
			label: "Dominio 100% tuyo",
			desc: "Comprás tu dominio aparte a tu nombre y lo conectás sin cargos ocultos.",
			category: "Dominio",
		},
		{
			id: "themes",
			label: "Tres estilos listos",
			desc: "Claro, Oscuro y Party con tu color de acento. Diseñados para proyectos artísticos.",
			category: "Diseño",
		},
		{
			id: "content",
			label: "Bio, fotos, agenda y música",
			desc: "Cargás lanzamientos de YouTube o SoundCloud, fechas de shows y press kit.",
			category: "Contenido",
		},
		{
			id: "bookings",
			label: "Bookings sin comisiones",
			desc: "Recibí solicitudes de eventos, marcas y productoras directo en tu panel y WhatsApp.",
			category: "Bookings",
		},
		{
			id: "panel",
			label: "Panel sin código",
			desc: "Editá textos, enlaces y fotos desde el celular cuando querás.",
			category: "Panel",
		},
		{
			id: "security",
			label: "Datos aislados y SSL",
			desc: "Cada página corre con HTTPS automático y datos separados por artista.",
			category: "Seguridad",
		},
		{
			id: "cancel",
			label: "Cancelación simple",
			desc: "Administrá tu tarjeta o cancelá en un clic desde el portal de Polar.",
			category: "Facturación",
		},
	],
	footer: {
		tagline:
			"Página oficial, formulario de bookings y panel editable para artistas en Costa Rica y Estados Unidos.",
		productHeading: "Producto",
		productLinks: [
			{ label: "Página móvil", href: "/#resumen" },
			{ label: "Sitio completo", href: "/#resumen" },
			{ label: "Bookings", href: "/#bookings" },
			{ label: "Panel de artista", href: "/#panel" },
			{ label: "Temas", href: "/#panel" },
		],
		platformHeading: "Plataforma",
		platformLinks: {
			pricing: "Precios",
			createPage: "Creá tu página",
			signIn: "Entrar al panel",
			liveSites: "Ejemplo en vivo",
		},
		legalHeading: "Legal y soporte",
		terms: "Términos de servicio",
		privacy: "Política de privacidad",
		copyright: "© 2026 GigBlades | Sorin Labs",
		region: "Costa Rica y EE. UU.",
		sslNote: "Hosting y SSL incluidos",
		currency: "USD",
		languageLabel: "Español",
	},
	legal: {
		eyebrow: "Documentación legal",
		termsTitle: "Términos de servicio",
		privacyTitle: "Política de privacidad",
		effectivePrefix: "GigBlades (operado por Sorin Labs). Fecha de vigencia:",
		effectiveDateTerms: "3 de diciembre de 2026",
		effectiveDatePrivacy: "3 de diciembre de 2026",
	},
	acceso: {
		questions: [
			"¿Tu nombre artístico?",
			"¿Tu mejor correo?",
			"¿Tu número?",
			"¿En qué país?",
			"¿En qué provincia?",
			"¿Tu Instagram?",
			"¿Cuándo hacemos la bienvenida?",
			"Confirmá tu pago.",
		],
		hints: [
			"Cómo aparecés en tu página y en tu press kit.",
			"Lo usaremos para tu factura, acceso al panel y confirmación.",
			"Opcional. Para coordinar por WhatsApp si hace falta.",
			"Actualmente activando en Costa Rica; pronto en EE. UU.",
			"Así organizamos el horario y soporte de tu página.",
			"Instagram es opcional. Podés agregar más redes después.",
			"Elegí día y hora (Hora Costa Rica) para configurar tu sitio.",
			"Completá el pago seguro para confirmar tu activación.",
		],
		provinceHints: {
			"San José": "Capital y Área Metropolitana.",
			Alajuela: "Valle Central y Zona Norte.",
			Cartago: "Valle Oriental.",
			Heredia: "Área Metropolitana Norte.",
			Guanacaste: "Pacífico Norte.",
			Puntarenas: "Pacífico Central y Sur.",
			Limón: "Caribe.",
		},
		referralBadgeLabel: "Referido:",
		progressDone: "LISTO",
		progressStepAria: (step, total) => `Paso ${step} de ${total}`,
		backAriaLabel: "Volver al paso anterior",
		skipLabel: "Omitir este paso",
		continueLabel: "Continuar",
		continueToPayLabel: "Ir al pago seguro (US$ 120)",
		bookNoPayLabel: "Agendar y continuar",
		preparingPaymentLabel: "Preparando pago...",
		sendingLabel: "Enviando...",
		countryLabel: "País",
		provinceLabel: "Provincia",
		countrySoonLabel: "Pronto",
		countries: {
			cr: "Costa Rica",
			us: "Estados Unidos",
		},
		placeholders: {
			artist: "Ej. Nox",
			email: "nombre@correo.com",
			phone: "+506 8888 0000",
			instagram: "tuusuario",
		},
		errors: {
			artistEmpty: "Escribí tu nombre artístico para continuar.",
			artistShort: "El nombre artístico debe tener al menos 2 caracteres.",
			emailEmpty: "Ingresá tu correo electrónico.",
			emailSpaces: "El correo no puede incluir espacios.",
			emailAt: "Al correo le falta el símbolo @.",
			emailBeforeAt: "Escribí la parte anterior al @.",
			emailDomain: "Falta el dominio después del @.",
			emailExtension: "Agregá una extensión válida, por ejemplo .com.",
			emailInvalid: "El formato del correo no es válido.",
			phoneInvalid: "Ingresá un número válido de 7 a 15 dígitos.",
			countryUnavailable: "Estados Unidos se habilitará pronto para activación directa.",
			provinceRequired: "Seleccioná una provincia.",
			instagramInvalid: "Ingresá un usuario válido de Instagram.",
			meetingRequired: "Elegí un día y una hora disponibles.",
			turnstileRequired: "Completá la verificación de seguridad de Cloudflare.",
			turnstileFailed: "No se pudo validar Cloudflare. Intentá de nuevo.",
			paymentPending:
				"Tu pago sigue en confirmación. Esperá unos segundos y volvé a verificar.",
			paymentVerifyFailed: "No pudimos verificar el pago. Intentá de nuevo.",
			paymentStartFailed: "No pudimos iniciar el checkout. Intentá de nuevo.",
			paymentIncompletePolar: "No recibimos la URL de pago de Polar. Intentá de nuevo.",
			paymentIncompleteTilopay: "La sesión de pago vino incompleta. Intentá de nuevo.",
			paymentTimeout: "La pasarela tardó demasiado en responder. Intentá de nuevo.",
			networkError: "Sin conexión en este momento. Intentá de nuevo.",
			waitlistFailed: "No pudimos guardar tu registro. Intentá de nuevo.",
			waitlistTimeout: "La solicitud tardó demasiado. Intentá de nuevo.",
		},
		calendar: {
			prevMonth: "Mes anterior",
			nextMonth: "Mes siguiente",
			weekdays: ["L", "M", "X", "J", "V", "S", "D"],
			hourLabel: "Hora disponible",
		},
		checkoutSummary: {
			title: "Resumen de activación",
			todayLabel: "Hoy (pago único)",
			todayAmount: "US$ 120",
			todayNote: "Configuración completa + tus primeros 30 días incluidos",
			monthlyLabel: "Desde el día 31",
			monthlyAmount: "US$ 30 / mes",
			monthlyNote: "Renovación mensual opcional; cancelá cuando querás en el portal",
			domainNote: "El dominio propio lo comprás aparte a tu nombre.",
			polarNote: "Checkout y facturación procesados de forma segura por Polar (Merchant of Record).",
			consentPrefix: "Al continuar al pago aceptás los",
			termsLink: "Términos de servicio",
			consentMiddle: "y la",
			privacyLink: "Política de privacidad",
			consentSuffix: ", incluyendo la activación de US$ 120 y la opción de suscripción mensual de US$ 30 desde el día 31.",
		},
		checkoutCompactSummary:
			"US$ 120 hoy (incluye primeros 30 días) | US$ 30/mes desde el día 31, cancelás cuando querás | Dominio aparte | Polar",
		checkoutReturnedNotice:
			"Volviste del checkout. Tus datos y horario siguen listos.",
		openCheckoutFallback: "Abrir pago en Polar",
		backToFormLabel: "Volver al formulario",
		redirecting: {
			title: "Abriendo pago seguro",
			subtitle: "Te estamos llevando al checkout de Polar...",
		},
		verifying: {
			title: "Confirmando pago",
			subtitle: "Validando tu orden de forma segura...",
		},
		success: {
			paidTitle: "Activación confirmada.",
			paidSubtitle:
				"Tu pago y tu sesión de bienvenida quedaron confirmados en GigBlades.",
			alreadyJoinedTitle: "Ya tenés un registro activo.",
			alreadyJoinedSubtitle: (place) =>
				`Nuestro equipo ya tiene tu solicitud en ${place} y te contactará pronto.`,
			unpaidTitle: "Sesión agendada.",
			unpaidSubtitle:
				"Guardamos tu horario y datos. Te contactaremos para dejar tu página en línea.",
			badgeConfirmed: "Sesión confirmada",
			durationLabel: "15 MIN",
			paymentConfirmedLabel: "Pago verificado",
			addToCalendar: "Agregar a Google Calendar",
			backHome: "← Volver a GigBlades",
			calendarEventTitle: (artist) => `Bienvenida GigBlades x ${artist}`,
			calendarEventDetails:
				"Sesión de bienvenida (15 min) con GigBlades para revisar tu página oficial de artista y conectar tu dominio.",
		},
	},
	signIn: {
		backToSite: "← Volver al sitio",
		title: "Entrar a tu panel",
		subtitle:
			"Iniciá sesión para editar tu página de artista, revisar tus bookings y gestionar tu suscripción.",
		emailLabel: "Correo electrónico",
		emailPlaceholder: "nombre@correo.com",
		passwordLabel: "Contraseña",
		showPassword: "Mostrar contraseña",
		hidePassword: "Ocultar contraseña",
		submitIdle: "Continuar al panel",
		submitLoading: "Ingresando...",
		emailInvalidError: "Ingresá una dirección de correo válida.",
		passwordInvalidError: "La contraseña debe tener al menos 8 caracteres.",
		authFailedError: "El correo o la contraseña no coinciden.",
		dividerLabel: "Acceso artista",
		noAccountPrompt: "¿Aún no tenés tu página?",
		createPageLink: "Creá tu página",
		supportText: "¿Necesitás restablecer tu acceso? Escribinos a",
		legalPrefix: "Al iniciar sesión aceptás nuestros",
		termsLink: "Términos",
		legalAnd: "y",
		privacyLink: "Privacidad",
	},
	notFound: {
		title: "Página no encontrada",
		subtitle: "La dirección que buscás no existe o cambió de ruta.",
		backHome: "Volver al inicio",
	},
};

const en: Dictionary = {
	seo: {
		homeTitle: "Official Website Builder for Artists | GigBlades",
		homeDescription:
			"Custom artist website, booking inquiries, and no-code studio. $120 USD one-time activation (includes your first 30 days), then $30 USD/month starting day 31.",
		homeKeywords: [
			"artist website",
			"artist booking page",
			"electronic press kit",
			"custom domain for artists",
			"musician and DJ website",
			"GigBlades",
		],
		ogAlt: "GigBlades: official website platform for artists",
		orgDescription:
			"Hosted artist websites, direct booking forms, and an editable panel built for artists. $120 USD one-time activation (includes your first 30 days) and $30 USD/month starting day 31. Custom domain sold separately.",
		pricingTitle: "Pricing",
		pricingDescription:
			"$120 USD one-time activation (includes your first 30 days), then $30 USD/month starting day 31. Hosting, SSL, and panel included; custom domain sold separately.",
		accesoTitle: "Create your page",
		accesoDescription:
			"Pick your onboarding slot and activate your official artist page on GigBlades.",
		termsTitle: "Terms of Service",
		termsDescription:
			"Terms of Service, Polar Merchant of Record billing, monthly renewal, and acceptable use for GigBlades by Sorin Labs.",
		privacyTitle: "Privacy Policy",
		privacyDescription:
			"Privacy Policy for GigBlades and Sorin Labs covering the United States, Costa Rica, and international users.",
		signInTitle: "Sign in",
	},
	nav: {
		skipToContent: "Skip to content",
		brandAriaLabel: "GigBlades home",
		primaryNavLabel: "Primary navigation",
		mobileNavLabel: "Mobile menu",
		product: "Product",
		pricing: "Pricing",
		showcase: "Showcase",
		signIn: "Sign in",
		createPage: "Create your page",
		openMenu: "Open menu",
		closeMenu: "Close menu",
		languageAriaLabel: "Switch language",
	},
	hero: {
		headingPrefix: "The fastest way to",
		rotatingPhrases: [
			"launch your artist website",
			"capture direct bookings",
			"share your work and dates",
			"connect your own domain",
		],
		subtitle:
			"Your official artist site, booking form, and panel in one place. $120 USD activation (includes your first 30 days), then $30 USD/month starting day 31.",
		cta: "Create your page",
		previewAlt: "Desktop preview of Hndrxx official artist website powered by GigBlades",
		previewAriaLabel: "Preview of Hndrxx official website on GigBlades",
	},
	overview: {
		heading: "Your page, tour dates, and bookings in one place",
		subtitle:
			"Publish your artist profile, capture event inquiries, and update every section from one clean panel.",
		tablistLabel: "GigBlades product overview",
		tabs: [
			{ id: "disena", label: "Design" },
			{ id: "contrataciones", label: "Bookings" },
			{ id: "crece", label: "Panel & Domain" },
		],
		panelTitle: "Studio Panel",
		publishedBadge: "Live",
		panelRows: [
			"Active theme: Party",
			"Automatic photo compression",
			"Isolated data per artist",
			"Updates go live on save",
		],
		domainsTitle: "Connected domains",
		sslBadge: "SSL active",
		explorePrefix: "Explore",
		cardsByTab: {
			disena: [
				{
					id: "version-movil",
					title: "Mobile view",
					description:
						"Your main Instagram bio link, fast to load and clean on any phone screen.",
					alt: "Mobile view of Hndrxx official site on GigBlades",
				},
				{
					id: "sitio-completo",
					title: "Full desktop site",
					description:
						"Bio, press kit, photo gallery, schedule, releases, and social links under your brand.",
					alt: "Full desktop site of Hndrxx on GigBlades",
				},
			],
			contrataciones: [
				{
					id: "formulario-booking",
					title: "Booking inquiry form",
					description:
						"Receive event, festival, venue, and brand booking requests straight in your panel and WhatsApp.",
					alt: "Booking form on Hndrxx official website",
				},
				{
					id: "agenda-y-sets",
					title: "Dates & releases",
					description:
						"Keep upcoming shows and YouTube or SoundCloud releases organized without messy DMs.",
					alt: "Releases and tour dates on Hndrxx website",
				},
			],
			crece: [
				{
					id: "panel-sin-codigo",
					title: "No-code editing panel",
					description:
						"Switch themes, update upcoming gigs, and upload photos with automatic optimization.",
					alt: "GigBlades editing panel preview",
				},
				{
					id: "dominio-propio",
					title: "Custom domain with HTTPS",
					description:
						"Connect the domain you own at any registrar and stay fully in control of your brand.",
					alt: "Custom domains with HTTPS certificates on GigBlades",
				},
			],
		},
	},
	studio: {
		heading: "Your color, your style, no code",
		subtitle:
			"Pick Light, Dark, or Party theme, choose your accent color, upload your bio, photos, dates, and releases, and publish whenever you save. Hosting and SSL included.",
		tablistLabel: "Editable studio sections",
		topics: [
			{
				id: "color",
				label: "Color",
				headline: "Pick your theme and accent color",
			},
			{
				id: "bio",
				label: "Bio",
				headline: "Press-ready bio and photo gallery",
			},
			{
				id: "fechas",
				label: "Dates",
				headline: "Show schedule always up to date",
			},
			{
				id: "bookings",
				label: "Bookings",
				headline: "Receive bookings in your panel",
			},
			{
				id: "musica",
				label: "Music",
				headline: "Showcase releases and live shows",
			},
		],
		orbitAlts: {
			"hndrxx-desktop": "Desktop screenshot of Hndrxx website",
			"nico-desktop": "Desktop screenshot of Nico Rivas website",
			"hndrxx-sets-orbit": "Music section screenshot on Hndrxx website",
			"hndrxx-sets": "Published releases section on Hndrxx website",
			"hndrxx-bookings": "Booking request form on Hndrxx website",
			"nico-mobile": "Mobile preview of Nico Rivas website",
		},
	},
	analytics: {
		heading: "See who visits and capture bookings directly",
		subtitle:
			"Track page visits in your panel and receive every booking inquiry by email and dashboard alert, with one-tap WhatsApp follow-up.",
		cta: "Get started",
		regionSwitchLabel: "Map region",
		regions: {
			cr: {
				label: "Costa Rica",
				bookingCity: "San Jose, Costa Rica",
				visitCountry: "CR / Costa Rica",
				mapAriaLabel: "Map of Costa Rica",
			},
			us: {
				label: "United States",
				bookingCity: "Miami, FL",
				visitCountry: "US / United States",
				mapAriaLabel: "Map of the United States",
			},
		},
		cards: {
			bookingTitle: "New booking inquiry",
			bookingType: "Show / Festival",
			visitTitle: "Page visit recorded",
			visitDevice: "Mobile",
			setTitle: "Featured release",
			setTrack: "AFROBUNCH vol.1",
		},
	},
	planGrid: {
		heading: "Everything included in your page",
		subtitle:
			"Straightforward pricing: $120 USD one-time activation (includes your first 30 days), then $30 USD/month starting day 31. Custom domain sold separately.",
		showAll: "Show all",
		showLess: "Show less",
		pricingLink: "View full pricing",
	},
	community: {
		heading: "Live artist page in production",
		subtitle:
			"Explore a live artist website built on GigBlades and connected to a custom domain.",
		cardAlt: "Hndrxx mobile artist page in production",
	},
	finalCta: {
		heading: "Launch your artist website today",
		subtitle:
			"$120 USD activation (includes your first 30 days) and $30 USD/month starting day 31. Your custom domain is registered separately in your name.",
		primaryCta: "Create your page",
		secondaryCta: "View pricing",
	},
	pricing: {
		headingLine1: "One clear plan.",
		headingLine2: "Built for working artists.",
		subtitleLine1:
			"Pay $120 USD once to build and launch your site (includes your first 30 days).",
		subtitleLine2:
			"Starting day 31, continue for $30 USD/month. Your custom domain is separate, with zero booking commissions.",
		billingNote:
			"First 30 days included with activation | Custom domain sold separately",
		setupCard: {
			stepLabel: "01 / Day 1",
			title: "Initial activation",
			price: "$120",
			unit: "one-time",
			description:
				"Paid once when you get started. We design, configure, and launch your official site, with your first 30 days already covered.",
			cta: "Start activation",
			features: [
				"Full setup in Light, Dark, or Party theme",
				"Bio, optimized photos, dates, and releases loaded",
				"First 30 days included (no monthly charge in month one)",
				"Direct booking form routed to panel, email, and WhatsApp",
				"15-minute welcome session to get everything live",
			],
		},
		monthlyCard: {
			stepLabel: "02 / Starting day 31",
			title: "Monthly plan",
			badge: "Starts day 31",
			price: "$30",
			unit: "/ month",
			description:
				"Starts only after your first 30 days end. Keeps your site fast and online with a no-code panel, analytics, hosting, and SSL.",
			cta: "Create my page",
			features: [
				"Mobile and desktop site always live and fast",
				"Edit bio, dates, photos, and links from your phone",
				"Unlimited bookings with 0% commission",
				"Managed hosting and automatic SSL certificates",
				"Isolated data, media, and analytics per artist",
				"Cancel anytime in one click with zero lock-in",
			],
		},
		domainCard: {
			stepLabel: "03 / Separate",
			title: "Your custom domain",
			price: "Separate",
			unit: "owned by you",
			description:
				"Not included in GigBlades fees. Buy it directly at your registrar (Cloudflare, Namecheap, or GoDaddy) and we help connect it at zero markup.",
			cta: "Check setup",
			features: [
				"Registered 100% in your name with full control",
				"Standard registrar rate (~$10 to $15/year for .com)",
				"Works with .com, .cr, .dev, and any extension",
				"Automatic HTTPS as soon as DNS points",
				"Keep your domain forever even if you cancel",
			],
		},
		polarDisclosurePrefix:
			"Checkout, invoicing, and applicable sales taxes/VAT are handled by Polar (Merchant of Record). The $30 USD/month plan auto-renews monthly starting day 31 until you cancel anytime in the Polar customer portal. By continuing you agree to the",
		polarDisclosureTerms: "Terms of Service",
		polarDisclosureAnd: "and",
		polarDisclosurePrivacy: "Privacy Policy",
		compare: {
			eyebrow: "GigBlades Plan",
			heading: "One focused studio instead of scattered tools",
			subtitle:
				"Keep your official site, booking requests, show schedule, and hosting in one place.",
			columnCompare: "Included",
			columnBrandSubtitle: "INCLUDED",
			columnSeparate: "Pieced together",
			columnSeparateSubtitle: "MULTIPLE TOOLS",
			includedAriaLabel: "Included in GigBlades",
			rows: [
				{
					title: "Official site & bio link",
					description:
						"Your mobile and desktop artist site ready for social bios and booking press kits.",
					separate: "Generic link list",
				},
				{
					title: "Booking form & WhatsApp routing",
					description:
						"Receive event and booking inquiries inside your panel, by email, and via WhatsApp.",
					separate: "Third-party form",
				},
				{
					title: "Show schedule & releases",
					description:
						"Display upcoming tour dates, videos, and releases cleanly without digging through DMs.",
					separate: "Scattered DMs",
				},
				{
					title: "No-code panel & photo compression",
					description:
						"Update your bio, photos, and links anytime with automatic image optimization.",
					separate: "DIY site builder",
				},
				{
					title: "Hosting, SSL & isolated data",
					description:
						"Managed hosting, HTTPS security, and dedicated tenant data included monthly.",
					separate: "Separate hosting",
				},
			],
		},
	},
	faq: {
		eyebrow: "FAQ",
		heading: "Common questions",
		subtitle: "Clear details on billing, custom domains, onboarding, and cancellation.",
		items: [
			{
				id: 1,
				question: "How does the $120 activation and $30/month billing work?",
				answer:
					"You pay $120 USD once to activate and launch your page. That initial payment covers setup plus your first 30 days.\n\nStarting on day 31, the $30 USD/month subscription begins via Polar, with zero commissions on your bookings.",
			},
			{
				id: 7,
				question: "Is a custom domain included?",
				answer:
					"No. You purchase your own domain directly in your name at any registrar (such as Cloudflare, Namecheap, or GoDaddy).\n\nWe guide you through connecting it with automatic HTTPS at no extra fee.",
			},
			{
				id: 2,
				question: "Can I cancel my monthly plan anytime?",
				answer:
					"Yes. You can cancel in one click from the Polar billing portal inside your panel. Access stays active through the end of your paid period.\n\nWe do not delete your content automatically when you cancel, and your domain remains yours.",
			},
			{
				id: 3,
				question: "Do I need coding or design skills?",
				answer:
					"No. Choose from Light, Dark, or Party themes, set your accent color, and manage your bio, photos, dates, releases, and social links from the panel.",
			},
			{
				id: 4,
				question: "How do booking inquiries reach me?",
				answer:
					"Every inquiry submitted on your site is saved to your panel, sent by email, and includes a quick WhatsApp reply shortcut when your phone number is listed.",
			},
			{
				id: 5,
				question: "Is my data kept separate from other artists?",
				answer:
					"Yes. Each artist site runs with isolated records, studio access, and visit metrics.",
			},
		],
	},
	planItems: [
		{
			id: "activation",
			label: "Activation & first 30 days",
			desc: "$120 USD one-time to launch your page and cover your first 30 days.",
			category: "Activation",
		},
		{
			id: "monthly",
			label: "Monthly plan from day 31",
			desc: "$30 USD/month for hosting, SSL, editable studio panel, and analytics.",
			category: "Plan",
		},
		{
			id: "domain",
			label: "100% your domain",
			desc: "Buy your domain separately in your name and connect it without markups.",
			category: "Domain",
		},
		{
			id: "themes",
			label: "Three curated themes",
			desc: "Light, Dark, and Party styles with custom accent color built for artists.",
			category: "Design",
		},
		{
			id: "content",
			label: "Bio, photos, dates & releases",
			desc: "Publish YouTube or SoundCloud links, upcoming shows, and press kit details.",
			category: "Content",
		},
		{
			id: "bookings",
			label: "Zero-fee bookings",
			desc: "Capture venue, brand, and organizer inquiries directly in your panel and WhatsApp.",
			category: "Bookings",
		},
		{
			id: "panel",
			label: "No-code studio",
			desc: "Edit copy, links, and photos from desktop or phone whenever you need.",
			category: "Studio",
		},
		{
			id: "security",
			label: "Isolated data & SSL",
			desc: "Automatic HTTPS and separated artist records across the platform.",
			category: "Security",
		},
		{
			id: "cancel",
			label: "Simple cancellation",
			desc: "Update payment methods or cancel anytime inside the Polar portal.",
			category: "Billing",
		},
	],
	footer: {
		tagline:
			"Official website, booking form, and no-code studio for artists in Costa Rica and the United States.",
		productHeading: "Product",
		productLinks: [
			{ label: "Mobile page", href: "/#resumen" },
			{ label: "Full site", href: "/#resumen" },
			{ label: "Bookings", href: "/#bookings" },
			{ label: "Artist Studio", href: "/#panel" },
			{ label: "Themes", href: "/#panel" },
		],
		platformHeading: "Platform",
		platformLinks: {
			pricing: "Pricing",
			createPage: "Create your page",
			signIn: "Sign in",
			liveSites: "Live showcase",
		},
		legalHeading: "Legal & support",
		terms: "Terms of Service",
		privacy: "Privacy Policy",
		copyright: "© 2026 GigBlades | Sorin Labs",
		region: "Costa Rica & US",
		sslNote: "Hosting & SSL included",
		currency: "USD",
		languageLabel: "English",
	},
	legal: {
		eyebrow: "Legal",
		termsTitle: "Terms of Service",
		privacyTitle: "Privacy Policy",
		effectivePrefix: "GigBlades (operated by Sorin Labs). Effective Date:",
		effectiveDateTerms: "December 3, 2026",
		effectiveDatePrivacy: "December 3, 2026",
	},
	acceso: {
		questions: [
			"Your artist name?",
			"Your best email?",
			"Phone number?",
			"Which country?",
			"Which province?",
			"Your Instagram?",
			"Pick your welcome slot.",
			"Confirm payment.",
		],
		hints: [
			"How your name appears on your site and press kit.",
			"Used for your receipt, studio login, and confirmation.",
			"Optional. Useful for quick WhatsApp coordination.",
			"Currently onboarding Costa Rica; US self-serve launching soon.",
			"Helps us align onboarding time and support.",
			"Optional. You can add more music and social links later.",
			"Select a date and time (Costa Rica Time, UTC-6) to set up your site.",
			"Complete secure payment to confirm your activation.",
		],
		provinceHints: {
			"San José": "Capital & Greater Metro Area.",
			Alajuela: "Central Valley & Northern Zone.",
			Cartago: "Eastern Valley.",
			Heredia: "Northern Metro Area.",
			Guanacaste: "North Pacific.",
			Puntarenas: "Central & South Pacific.",
			Limón: "Caribbean Coast.",
		},
		referralBadgeLabel: "Referral:",
		progressDone: "DONE",
		progressStepAria: (step, total) => `Step ${step} of ${total}`,
		backAriaLabel: "Go back",
		skipLabel: "Skip this step",
		continueLabel: "Continue",
		continueToPayLabel: "Continue to secure checkout ($120)",
		bookNoPayLabel: "Schedule & continue",
		preparingPaymentLabel: "Preparing checkout...",
		sendingLabel: "Submitting...",
		countryLabel: "Country",
		provinceLabel: "Province",
		countrySoonLabel: "Soon",
		countries: {
			cr: "Costa Rica",
			us: "United States",
		},
		placeholders: {
			artist: "e.g. Nox",
			email: "name@example.com",
			phone: "+506 8888 0000",
			instagram: "yourhandle",
		},
		errors: {
			artistEmpty: "Enter your artist name to continue.",
			artistShort: "Artist name must be at least 2 characters.",
			emailEmpty: "Enter your email address.",
			emailSpaces: "Email address cannot contain spaces.",
			emailAt: "Your email is missing an @ symbol.",
			emailBeforeAt: "Enter the part before the @ symbol.",
			emailDomain: "Enter the domain after the @ symbol.",
			emailExtension: "Add a domain extension such as .com.",
			emailInvalid: "Please enter a valid email address.",
			phoneInvalid: "Enter a valid phone number (7 to 15 digits).",
			countryUnavailable:
				"Direct US onboarding is opening soon. Select Costa Rica or contact hola@gigblades.com for early access.",
			provinceRequired: "Select a province.",
			instagramInvalid: "Enter a valid Instagram handle.",
			meetingRequired: "Select an available date and time.",
			turnstileRequired: "Complete the Cloudflare security check.",
			turnstileFailed: "Security verification failed. Please try again.",
			paymentPending:
				"Your payment is still confirming. Wait a moment and check again.",
			paymentVerifyFailed: "We could not verify payment. Please try again.",
			paymentStartFailed: "Could not start checkout. Please try again.",
			paymentIncompletePolar: "Polar did not return a checkout URL. Try again.",
			paymentIncompleteTilopay: "Payment session response was incomplete.",
			paymentTimeout: "Payment gateway timed out. Please try again.",
			networkError: "Network connection error. Please try again.",
			waitlistFailed: "Could not save your request. Please try again.",
			waitlistTimeout: "Request timed out. Please try again.",
		},
		calendar: {
			prevMonth: "Previous month",
			nextMonth: "Next month",
			weekdays: ["M", "T", "W", "T", "F", "S", "S"],
			hourLabel: "Available times",
		},
		checkoutSummary: {
			title: "Activation summary",
			todayLabel: "Due today (one-time)",
			todayAmount: "$120 USD",
			todayNote: "Full site setup + your first 30 days included",
			monthlyLabel: "Starting day 31",
			monthlyAmount: "$30 USD / month",
			monthlyNote: "Auto-renews monthly once activated; cancel anytime in portal",
			domainNote: "Custom domain is registered separately in your name.",
			polarNote: "Checkout, invoicing, and taxes handled securely by Polar (Merchant of Record).",
			consentPrefix: "By continuing to payment, you agree to the",
			termsLink: "Terms of Service",
			consentMiddle: "and",
			privacyLink: "Privacy Policy",
			consentSuffix: ", including the $120 activation and optional $30/month renewal starting day 31.",
		},
		checkoutCompactSummary:
			"$120 today (includes first 30 days) | $30/month from day 31, cancel anytime | Domain separate | Polar",
		checkoutReturnedNotice:
			"Back from checkout. Your details and time slot are still ready.",
		openCheckoutFallback: "Open Polar checkout",
		backToFormLabel: "Back to form",
		redirecting: {
			title: "Opening secure checkout",
			subtitle: "Taking you to Polar checkout...",
		},
		verifying: {
			title: "Confirming payment",
			subtitle: "Verifying your order securely...",
		},
		success: {
			paidTitle: "Activation confirmed.",
			paidSubtitle:
				"Your payment and onboarding session are confirmed in GigBlades.",
			alreadyJoinedTitle: "You already have an active record.",
			alreadyJoinedSubtitle: (place) =>
				`Our team already has your request in ${place} and will reach out shortly.`,
			unpaidTitle: "Session scheduled.",
			unpaidSubtitle:
				"We saved your slot and details. We will reach out to get your page online.",
			badgeConfirmed: "Session confirmed",
			durationLabel: "15 MIN",
			paymentConfirmedLabel: "Verified payment",
			addToCalendar: "Add to Google Calendar",
			backHome: "← Back to GigBlades",
			calendarEventTitle: (artist) => `GigBlades Welcome x ${artist}`,
			calendarEventDetails:
				"15-minute onboarding session with GigBlades to launch your official artist website and connect your domain.",
		},
	},
	signIn: {
		backToSite: "← Back to site",
		title: "Sign in to your studio",
		subtitle:
			"Sign in to edit your artist page, manage booking inquiries, and update billing.",
		emailLabel: "Email address",
		emailPlaceholder: "name@example.com",
		passwordLabel: "Password",
		showPassword: "Show password",
		hidePassword: "Hide password",
		submitIdle: "Continue to studio",
		submitLoading: "Signing in...",
		emailInvalidError: "Enter a valid email address.",
		passwordInvalidError: "Password must be at least 8 characters.",
		authFailedError: "Email or password did not match.",
		dividerLabel: "Artist Access",
		noAccountPrompt: "Do not have a page yet?",
		createPageLink: "Create your page",
		supportText: "Need help with access? Contact",
		legalPrefix: "By signing in you agree to our",
		termsLink: "Terms",
		legalAnd: "and",
		privacyLink: "Privacy",
	},
	notFound: {
		title: "Page not found",
		subtitle: "The page you are looking for does not exist or moved.",
		backHome: "Back to home",
	},
};

export const DICTIONARIES: Record<Locale, Dictionary> = { es, en };

export function getDictionary(locale: Locale): Dictionary {
	return DICTIONARIES[locale];
}
