"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { CR, US } from "country-flag-icons/react/3x2";
import { ArrowLeft, CalendarPlus, Check } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
	useCallback,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
	type FormEvent,
	type KeyboardEvent,
} from "react";
import AppLink from "@/components/app-link";
import { GbButton } from "@/components/ui/gb-button";
import {
	DEFAULT_MEETING_AVAILABILITY,
	isDateAvailableForMeeting,
	normalizeMeetingAvailability,
	type MeetingAvailability,
} from "@/domain/meeting-availability";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
	DEFAULT_LOCALE,
	LOCALE_COOKIE,
	LOCALES,
	localizePath,
	type Locale,
} from "@/lib/i18n/locales";
import {
	TurnstileWidget,
	configuredTurnstileSiteKey,
} from "@/lib/tenant/templates/turnstile-widget";
import { cn } from "@/lib/utils";
import { GigbladeMark } from "@/panel/GigbladeMark";
import type {
	TilopayCheckoutHandle,
	TilopayCheckoutSession,
} from "./tilopay-sdk-checkout";

const TilopaySdkCheckout = dynamic(
	() => import("./tilopay-sdk-checkout").then((mod) => mod.TilopaySdkCheckout),
	{ ssr: false },
);

type Country = "CR" | "US";
type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
type FormStatus = "idle" | "submitting" | "redirecting" | "verifying" | "done";

type PaymentConfig = {
	required: boolean;
	provider?: "polar" | "tilopay" | null;
	amount: number;
	currency: "USD" | "CRC";
	amountFormatted: string;
};

type PaymentReceipt = {
	orderNumber: string;
	amountFormatted: string;
	authCode: string | null;
};

const DRAFT_STORAGE_KEY = "gb_acceso_draft";
const DRAFT_HOLD_TTL_MS = 15 * 60 * 1000;
const POLAR_POLL_DELAYS_MS = [700, 1000, 1400, 1800, 2000, 2000, 2000] as const;

type Fields = {
	artistName: string;
	email: string;
	phone: string;
	country: Country;
	city: string;
	instagram: string;
	meetingAt: string;
	website: string;
	referralCode: string;
};

type SavedDraft = Partial<Fields> & {
	ownHeldSlot?: string;
	checkoutUrl?: string;
	redirectedAt?: number;
};

const PROVINCES = [
	"San José",
	"Alajuela",
	"Cartago",
	"Heredia",
	"Guanacaste",
	"Puntarenas",
	"Limón",
] as const;

const EMPTY: Fields = {
	artistName: "",
	email: "",
	phone: "",
	country: "CR",
	city: "",
	instagram: "",
	meetingAt: "",
	website: "",
	referralCode: "",
};

const EASE = [0.22, 1, 0.36, 1] as const;

function readSavedDraft(): SavedDraft | null {
	if (typeof window === "undefined") return null;
	try {
		const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
		if (!raw) return null;
		return JSON.parse(raw) as SavedDraft;
	} catch {
		return null;
	}
}

function writeSavedDraft(draft: SavedDraft) {
	if (typeof window === "undefined") return;
	try {
		sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
	} catch {}
}

function clearSavedDraftAndReferral() {
	if (typeof window === "undefined") return;
	try {
		sessionStorage.removeItem(DRAFT_STORAGE_KEY);
		localStorage.removeItem("gb_ref");
		document.cookie = "gb_ref=; path=/; max-age=0;";
	} catch {}
}

function stripCheckoutQueryParams() {
	if (typeof window === "undefined") return;
	try {
		window.history.replaceState({}, "", window.location.pathname);
	} catch {}
}

function formatMeetingSummary(iso: string, locale: Locale): string {
	if (!iso) return "";
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return "";
	const intlLocale = locale === "en" ? "en-US" : "es-CR";
	const dayStr = new Intl.DateTimeFormat(intlLocale, {
		weekday: "long",
		day: "numeric",
		month: "long",
		timeZone: "America/Costa_Rica",
	}).format(date);
	const timeStr = new Intl.DateTimeFormat(intlLocale, {
		hour: "numeric",
		minute: "2-digit",
		hour12: true,
		timeZone: "America/Costa_Rica",
	}).format(date);
	const cap = dayStr.charAt(0).toUpperCase() + dayStr.slice(1);
	return `${cap}, ${timeStr}`;
}

function buildGoogleCalendarUrl(
	iso: string,
	artistName: string,
	locale: Locale,
): string | null {
	if (!iso) return null;
	const start = new Date(iso);
	if (Number.isNaN(start.getTime())) return null;
	const end = new Date(start.getTime() + 15 * 60 * 1000);
	const fmt = (d: Date) =>
		d
			.toISOString()
			.replace(/[-:]/g, "")
			.replace(/\.\d{3}Z$/, "Z");
	const dict = getDictionary(locale).acceso.success;
	const title = encodeURIComponent(
		dict.calendarEventTitle(
			artistName.trim() || (locale === "en" ? "Artist" : "Artista"),
		),
	);
	const details = encodeURIComponent(dict.calendarEventDetails);
	return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${fmt(start)}/${fmt(end)}&details=${details}`;
}

export default function AccesoForm({
	initialVerifying = false,
	locale = DEFAULT_LOCALE,
}: {
	initialVerifying?: boolean;
	locale?: Locale;
}) {
	const id = useId();
	const reduceMotion = useReducedMotion();
	const dict = getDictionary(locale).acceso;

	const [step, setStep] = useState<Step>(0);
	const [fields, setFields] = useState<Fields>(EMPTY);
	const [ownHeldSlot, setOwnHeldSlot] = useState<string>("");
	const [error, setError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);
	const [shaking, setShaking] = useState(false);
	const [status, setStatus] = useState<FormStatus>(
		initialVerifying ? "verifying" : "idle",
	);
	const [alreadyJoined, setAlreadyJoined] = useState(false);
	const [direction, setDirection] = useState(1);
	const [bookedSlots, setBookedSlots] = useState<string[]>([]);
	const [availability, setAvailability] = useState<MeetingAvailability>(
		DEFAULT_MEETING_AVAILABILITY,
	);
	const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({
		required: false,
		amount: 120,
		currency: "USD",
		amountFormatted: "US$ 120",
	});
	const [tilopaySession, setTilopaySession] =
		useState<TilopayCheckoutSession | null>(null);
	const [tilopayPaying, setTilopayPaying] = useState(false);
	const [paymentReceipt, setPaymentReceipt] = useState<PaymentReceipt | null>(
		null,
	);
	const [verifyingProvider, setVerifyingProvider] = useState<
		"polar" | "tilopay"
	>("polar");
	const [pendingPolarUrl, setPendingPolarUrl] = useState<string | null>(null);
	const [showRedirectFallback, setShowRedirectFallback] = useState(false);
	const [showVerifyCancel, setShowVerifyCancel] = useState(false);
	const [turnstileToken, setTurnstileToken] = useState<string>("");
	const [turnstileResetKey, setTurnstileResetKey] = useState(0);
	const [stageHeight, setStageHeight] = useState<{
		value: number;
		animate: boolean;
	} | null>(null);

	const formStartedAtRef = useRef<number>(Date.now());
	const formRef = useRef<HTMLFormElement>(null);
	const activeStepRef = useRef<HTMLDivElement | null>(null);
	const stageObserverRef = useRef<ResizeObserver | null>(null);
	const tilopayCheckoutRef = useRef<TilopayCheckoutHandle>(null);
	const sessionCacheKeyRef = useRef<string>("");
	const shakeTimerRef = useRef<number | null>(null);
	const redirectTimerRef = useRef<number | null>(null);
	const redirectFallbackTimerRef = useRef<number | null>(null);
	const pollTimerRef = useRef<number | null>(null);
	const statusRef = useRef<FormStatus>(status);
	const redirectedAtRef = useRef<number | null>(null);
	const verifyRunIdRef = useRef<number>(0);

	const confirmPromiseRef = useRef<Promise<{
		ok: boolean;
		payload: {
			confirmed?: boolean;
			alreadyJoined?: boolean;
			artistName?: string;
			country?: Country;
			meetingAt?: string;
			payment?: PaymentReceipt;
			message?: string;
			draft?: Partial<Fields> | null;
		} | null;
	}> | null>(null);
	const turnstileSiteKey = configuredTurnstileSiteKey();

	useEffect(() => {
		statusRef.current = status;
	}, [status]);

	const measureActiveStep = useCallback((node: HTMLDivElement | null) => {
		if (!node) return;
		stageObserverRef.current?.disconnect();
		stageObserverRef.current = null;
		activeStepRef.current = node;

		const syncHeight = () => {
			const next = Math.ceil(node.getBoundingClientRect().height);
			if (next <= 0) return;
			setStageHeight((prev) => {
				if (!prev) return { value: next, animate: false };
				if (Math.abs(prev.value - next) <= 0.5) return prev;
				return { value: next, animate: true };
			});
		};

		syncHeight();
		if (typeof ResizeObserver !== "undefined") {
			const observer = new ResizeObserver(() => syncHeight());
			observer.observe(node);
			stageObserverRef.current = observer;
		}
	}, []);

	useEffect(() => {
		return () => {
			stageObserverRef.current?.disconnect();
			stageObserverRef.current = null;
		};
	}, []);

	const clearAsyncCheckoutTimers = useCallback(() => {
		if (redirectTimerRef.current !== null) {
			window.clearTimeout(redirectTimerRef.current);
			redirectTimerRef.current = null;
		}
		if (redirectFallbackTimerRef.current !== null) {
			window.clearTimeout(redirectFallbackTimerRef.current);
			redirectFallbackTimerRef.current = null;
		}
		if (pollTimerRef.current !== null) {
			window.clearTimeout(pollTimerRef.current);
			pollTimerRef.current = null;
		}
	}, []);

	const raiseError = useCallback((message: string) => {
		setNotice(null);
		setError(message);
		setShaking(false);
		if (shakeTimerRef.current !== null) {
			window.clearTimeout(shakeTimerRef.current);
		}
		requestAnimationFrame(() => {
			setShaking(true);
		});
		shakeTimerRef.current = window.setTimeout(() => {
			setShaking(false);
		}, 320);
	}, []);

	const refreshSlotsAndConfig = useCallback(() => {
		return fetch("/api/waitlist", { cache: "no-store" })
			.then((res) => (res.ok ? res.json() : null))
			.then(
				(
					data: {
						bookedSlots?: string[];
						availability?: unknown;
						payment?: PaymentConfig;
					} | null,
				) => {
					if (Array.isArray(data?.bookedSlots)) {
						setBookedSlots(data.bookedSlots);
					}
					if (data?.availability) {
						setAvailability(normalizeMeetingAvailability(data.availability));
					}
					if (data?.payment) {
						setPaymentConfig(data.payment);
					}
				},
			)
			.catch(() => {
				// Keep defaults on network error
			});
	}, []);

	const restoreFieldsFromDraft = useCallback((draft: SavedDraft) => {
		const held = draft.ownHeldSlot || draft.meetingAt || "";
		if (held) {
			setOwnHeldSlot(held);
		}
		setFields((current) => ({
			...current,
			artistName: draft.artistName ?? current.artistName,
			email: draft.email ?? current.email,
			phone: draft.phone ?? current.phone,
			country: draft.country ?? current.country,
			city: draft.city ?? current.city,
			instagram: draft.instagram ?? current.instagram,
			meetingAt: draft.meetingAt ?? current.meetingAt,
			referralCode: draft.referralCode ?? current.referralCode,
		}));
	}, []);

	const recoverFromCheckout = useCallback(
		(showNotice: boolean) => {
			verifyRunIdRef.current += 1;
			clearAsyncCheckoutTimers();
			redirectedAtRef.current = null;

			const saved = readSavedDraft();
			if (saved) {
				restoreFieldsFromDraft(saved);
				writeSavedDraft({
					artistName: saved.artistName,
					email: saved.email,
					phone: saved.phone,
					country: saved.country,
					city: saved.city,
					instagram: saved.instagram,
					meetingAt: saved.meetingAt,
					referralCode: saved.referralCode,
					ownHeldSlot: saved.ownHeldSlot || saved.meetingAt,
				});
			}

			setShowRedirectFallback(false);
			setShowVerifyCancel(false);
			setPendingPolarUrl(null);
			setTilopaySession(null);
			setTilopayPaying(false);
			sessionCacheKeyRef.current = "";
			setError(null);
			setNotice(showNotice ? dict.checkoutReturnedNotice : null);
			setDirection(-1);
			setStep(6);
			setStageHeight(null);
			setStatus("idle");
			statusRef.current = "idle";

			if (turnstileSiteKey) {
				setTurnstileToken("");
				setTurnstileResetKey((k) => k + 1);
			}
			void refreshSlotsAndConfig();
		},
		[
			clearAsyncCheckoutTimers,
			dict.checkoutReturnedNotice,
			refreshSlotsAndConfig,
			restoreFieldsFromDraft,
			turnstileSiteKey,
		],
	);

	const checkPolarOnceQuietly = useCallback(async () => {
		try {
			const res = await fetch("/api/payments/polar/waitlist-status", {
				cache: "no-store",
			});
			const payload = (await res.json().catch(() => null)) as {
				confirmed?: boolean;
				alreadyJoined?: boolean;
				artistName?: string;
				country?: Country;
				meetingAt?: string;
				payment?: PaymentReceipt;
				draft?: Partial<Fields> | null;
			} | null;

			if (!payload) return;

			if (payload.confirmed) {
				verifyRunIdRef.current += 1;
				clearAsyncCheckoutTimers();
				clearSavedDraftAndReferral();
				stripCheckoutQueryParams();
				setFields((current) => ({
					...current,
					artistName: payload.artistName ?? current.artistName,
					country: payload.country ?? current.country,
					meetingAt: payload.meetingAt ?? current.meetingAt,
					referralCode: "",
				}));
				setPaymentReceipt(payload.payment ?? null);
				setAlreadyJoined(Boolean(payload.alreadyJoined));
				setNotice(null);
				setError(null);
				setStatus("done");
				statusRef.current = "done";
				return;
			}

			if (payload.draft) {
				restoreFieldsFromDraft(payload.draft);
			}
		} catch {
			// Silent background check; keep form ready
		}
	}, [clearAsyncCheckoutTimers, restoreFieldsFromDraft]);

	useEffect(() => {
		formStartedAtRef.current = Date.now();
		return () => {
			if (shakeTimerRef.current !== null) {
				window.clearTimeout(shakeTimerRef.current);
			}
			clearAsyncCheckoutTimers();
		};
	}, [clearAsyncCheckoutTimers]);

	useEffect(() => {
		let active = true;
		if (step > 0 && step < 4) return;
		fetch("/api/waitlist", { cache: "no-store" })
			.then((res) => (res.ok ? res.json() : null))
			.then(
				(
					data: {
						bookedSlots?: string[];
						availability?: unknown;
						payment?: PaymentConfig;
					} | null,
				) => {
					if (!active) return;
					if (Array.isArray(data?.bookedSlots)) {
						setBookedSlots(data.bookedSlots);
					}
					if (data?.availability) {
						setAvailability(normalizeMeetingAvailability(data.availability));
					}
					if (data?.payment) {
						setPaymentConfig(data.payment);
					}
				},
			)
			.catch(() => {});
		return () => {
			active = false;
		};
	}, [step]);

	useEffect(() => {
		if (typeof window === "undefined") return;

		const handlePageShow = (event: PageTransitionEvent) => {
			if (
				event.persisted ||
				statusRef.current === "redirecting" ||
				statusRef.current === "submitting"
			) {
				recoverFromCheckout(true);
				void checkPolarOnceQuietly();
			}
		};

		const handleVisibility = () => {
			if (document.visibilityState !== "visible") return;
			const returningFromExternal =
				(statusRef.current === "redirecting" ||
					statusRef.current === "submitting") &&
				redirectedAtRef.current !== null &&
				Date.now() - redirectedAtRef.current > 400;

			if (returningFromExternal) {
				recoverFromCheckout(true);
				void checkPolarOnceQuietly();
			}
		};

		window.addEventListener("pageshow", handlePageShow);
		document.addEventListener("visibilitychange", handleVisibility);
		return () => {
			window.removeEventListener("pageshow", handlePageShow);
			document.removeEventListener("visibilitychange", handleVisibility);
		};
	}, [checkPolarOnceQuietly, recoverFromCheckout]);

	useEffect(() => {
		if (typeof window === "undefined") return;
		let active = true;
		const runId = ++verifyRunIdRef.current;

		const pollPolarStatus = async (attempt: number): Promise<void> => {
			if (!active || verifyRunIdRef.current !== runId) return;
			if (attempt >= 2) {
				setShowVerifyCancel(true);
			}
			try {
				const res = await fetch("/api/payments/polar/waitlist-status", {
					cache: "no-store",
				});
				const payload = (await res.json().catch(() => null)) as {
					confirmed?: boolean;
					pending?: boolean;
					alreadyJoined?: boolean;
					artistName?: string;
					country?: Country;
					meetingAt?: string;
					payment?: PaymentReceipt;
					message?: string;
					draft?: Partial<Fields> | null;
				} | null;
				if (!active || verifyRunIdRef.current !== runId) return;

				if (payload?.confirmed) {
					clearSavedDraftAndReferral();
					stripCheckoutQueryParams();
					setFields((current) => ({
						...current,
						artistName: payload.artistName ?? current.artistName,
						country: payload.country ?? current.country,
						meetingAt: payload.meetingAt ?? current.meetingAt,
						referralCode: "",
					}));
					setPaymentReceipt(payload.payment ?? null);
					setAlreadyJoined(Boolean(payload.alreadyJoined));
					setShowVerifyCancel(false);
					setNotice(null);
					setError(null);
					setStatus("done");
					statusRef.current = "done";
					return;
				}

				if (payload?.pending && attempt < POLAR_POLL_DELAYS_MS.length) {
					const delay = POLAR_POLL_DELAYS_MS[attempt] ?? 2000;
					pollTimerRef.current = window.setTimeout(() => {
						void pollPolarStatus(attempt + 1);
					}, delay);
					return;
				}

				if (payload?.draft) {
					restoreFieldsFromDraft(payload.draft);
				}

				stripCheckoutQueryParams();
				recoverFromCheckout(false);
				raiseError(
					payload?.pending
						? dict.errors.paymentPending
						: (payload?.message ?? dict.errors.paymentVerifyFailed),
				);
			} catch {
				if (!active || verifyRunIdRef.current !== runId) return;
				stripCheckoutQueryParams();
				recoverFromCheckout(false);
				raiseError(dict.errors.paymentVerifyFailed);
			}
		};

		try {
			const params = new URLSearchParams(window.location.search);
			const polarParam = params.get("polar");

			if (polarParam === "cancelled") {
				stripCheckoutQueryParams();
				recoverFromCheckout(true);
				void checkPolarOnceQuietly();
				return () => {
					active = false;
				};
			}

			if (polarParam === "return") {
				setVerifyingProvider("polar");
				const saved = readSavedDraft();
				if (saved) {
					restoreFieldsFromDraft(saved);
				}
				setShowVerifyCancel(false);
				setStatus("verifying");
				statusRef.current = "verifying";
				void pollPolarStatus(0);
				return () => {
					active = false;
					if (pollTimerRef.current !== null) {
						window.clearTimeout(pollTimerRef.current);
						pollTimerRef.current = null;
					}
				};
			}

			const orderParam = params.get("order") || params.get("returnData") || "";
			const hasTilopayCallback =
				Boolean(orderParam) &&
				(params.has("code") ||
					params.has("OrderHash") ||
					params.has("tilopay-transaction") ||
					params.has("tpt"));

			if (hasTilopayCallback) {
				const code = params.get("code");
				const description = params.get("description");
				const auth = params.get("auth");
				const tilopayTransactionId =
					params.get("tilopay-transaction") || params.get("tpt");

				const saved = readSavedDraft();
				if (saved) {
					restoreFieldsFromDraft(saved);
				}

				setVerifyingProvider("tilopay");
				setShowVerifyCancel(true);
				setStatus("verifying");
				statusRef.current = "verifying";

				if (!confirmPromiseRef.current) {
					confirmPromiseRef.current = fetch("/api/payments/tilopay/confirm", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({
							order: orderParam,
							returnData: params.get("returnData") || orderParam,
							code,
							description,
							auth,
							"tilopay-transaction": tilopayTransactionId,
						}),
					}).then(async (res) => ({
						ok: res.ok,
						payload: (await res.json().catch(() => null)) as {
							confirmed?: boolean;
							alreadyJoined?: boolean;
							artistName?: string;
							country?: Country;
							meetingAt?: string;
							payment?: PaymentReceipt;
							message?: string;
							draft?: Partial<Fields> | null;
						} | null,
					}));
				}

				void confirmPromiseRef.current
					.then(({ ok, payload }) => {
						if (!active || verifyRunIdRef.current !== runId) return;
						stripCheckoutQueryParams();

						if (ok && payload?.confirmed) {
							clearSavedDraftAndReferral();
							setFields((current) => ({
								...current,
								artistName: payload.artistName ?? current.artistName,
								country: payload.country ?? current.country,
								meetingAt: payload.meetingAt ?? current.meetingAt,
								referralCode: "",
							}));
							setPaymentReceipt(payload.payment ?? null);
							setAlreadyJoined(Boolean(payload.alreadyJoined));
							setShowVerifyCancel(false);
							setNotice(null);
							setError(null);
							setStatus("done");
							statusRef.current = "done";
							return;
						}

						if (payload?.draft) {
							restoreFieldsFromDraft(payload.draft);
						}

						recoverFromCheckout(false);
						raiseError(payload?.message ?? dict.errors.paymentVerifyFailed);
					})
					.catch(() => {
						if (!active || verifyRunIdRef.current !== runId) return;
						stripCheckoutQueryParams();
						recoverFromCheckout(false);
						raiseError(dict.errors.paymentVerifyFailed);
					});

				return () => {
					active = false;
				};
			}

			const saved = readSavedDraft();
			if (
				saved?.redirectedAt &&
				Date.now() - saved.redirectedAt < DRAFT_HOLD_TTL_MS
			) {
				recoverFromCheckout(true);
				void checkPolarOnceQuietly();
				return () => {
					active = false;
				};
			}

			const ref =
				params.get("ref") || params.get("referral") || params.get("r");
			if (ref) {
				const clean = ref.trim().toUpperCase();
				setFields((current) => ({ ...current, referralCode: clean }));
			} else {
				try {
					localStorage.removeItem("gb_ref");
					document.cookie = "gb_ref=; path=/; max-age=0;";
				} catch {}
				setFields((current) => ({ ...current, referralCode: "" }));
			}
		} catch {}

		return () => {
			active = false;
		};
	}, [
		checkPolarOnceQuietly,
		dict.errors.paymentPending,
		dict.errors.paymentVerifyFailed,
		raiseError,
		recoverFromCheckout,
		restoreFieldsFromDraft,
	]);

	const saveDraftBeforeRedirect = (checkoutUrl?: string) => {
		const trimmedSlot = fields.meetingAt.trim();
		const now = Date.now();
		redirectedAtRef.current = now;
		if (trimmedSlot) {
			setOwnHeldSlot(trimmedSlot);
		}
		writeSavedDraft({
			artistName: fields.artistName.trim(),
			email: fields.email.trim(),
			phone: fields.phone.trim(),
			country: fields.country,
			city: fields.city.trim(),
			instagram: fields.instagram.trim(),
			meetingAt: trimmedSlot,
			referralCode: fields.referralCode.trim(),
			ownHeldSlot: trimmedSlot,
			...(checkoutUrl ? { checkoutUrl } : {}),
			redirectedAt: now,
		});
	};

	const moveTo = (next: Step) => {
		setDirection(next > step ? 1 : -1);
		setStep(next);
		setError(null);
		setNotice(null);
		setShaking(false);
	};

	const validate = () => {
		if (step === 0) {
			const name = fields.artistName.trim();
			if (name.length === 0) {
				raiseError(dict.errors.artistEmpty);
				return false;
			}
			if (name.length < 2) {
				raiseError(dict.errors.artistShort);
				return false;
			}
		}
		if (step === 1) {
			const email = fields.email.trim();
			if (email.length === 0) {
				raiseError(dict.errors.emailEmpty);
				return false;
			}
			if (email.includes(" ")) {
				raiseError(dict.errors.emailSpaces);
				return false;
			}
			if (!email.includes("@")) {
				raiseError(dict.errors.emailAt);
				return false;
			}
			const [local, domain] = email.split("@");
			if (!local) {
				raiseError(dict.errors.emailBeforeAt);
				return false;
			}
			if (!domain) {
				raiseError(dict.errors.emailDomain);
				return false;
			}
			if (!domain.includes(".") || domain.endsWith(".")) {
				raiseError(dict.errors.emailExtension);
				return false;
			}
			if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
				raiseError(dict.errors.emailInvalid);
				return false;
			}
		}
		if (step === 2 && fields.phone.trim()) {
			const phone = fields.phone.trim();
			const digits = phone.replace(/\D/g, "").length;
			if (
				phone.length > 30 ||
				digits < 7 ||
				digits > 15 ||
				!/^\+?[\d\s().-]+$/.test(phone)
			) {
				raiseError(dict.errors.phoneInvalid);
				return false;
			}
		}
		if (step === 3 && fields.country !== "CR") {
			raiseError(dict.errors.countryUnavailable);
			return false;
		}
		if (
			step === 4 &&
			!PROVINCES.includes(fields.city as (typeof PROVINCES)[number])
		) {
			raiseError(dict.errors.provinceRequired);
			return false;
		}
		if (step === 5 && fields.instagram.trim()) {
			const handle = fields.instagram.trim().replace(/^@+/, "").toLowerCase();
			if (!/^[a-z0-9._]{1,30}$/.test(handle)) {
				raiseError(dict.errors.instagramInvalid);
				return false;
			}
		}
		if (step === 6) {
			if (!fields.meetingAt.trim()) {
				raiseError(dict.errors.meetingRequired);
				return false;
			}
			if (turnstileSiteKey && !turnstileToken) {
				raiseError(dict.errors.turnstileRequired);
				return false;
			}
		}
		return true;
	};

	const startPaymentSession = async () => {
		const instagram = fields.instagram.replace(/^@+/, "").trim();
		const isPolar = paymentConfig.provider === "polar";
		const cacheKey = `${fields.email.trim().toLowerCase()}|${fields.meetingAt.trim()}|${fields.artistName.trim()}|${fields.city.trim()}`;
		if (!isPolar && tilopaySession && sessionCacheKeyRef.current === cacheKey) {
			moveTo(7);
			return;
		}

		setStatus("submitting");
		statusRef.current = "submitting";
		setError(null);
		setNotice(null);
		const controller = new AbortController();
		const timer = window.setTimeout(() => controller.abort(), 30_000);
		try {
			const response = await fetch(
				isPolar
					? "/api/payments/polar/waitlist-checkout"
					: "/api/payments/tilopay/session",
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						artistName: fields.artistName.trim(),
						email: fields.email.trim(),
						phone: fields.phone.trim() || undefined,
						country: fields.country,
						city: fields.city.trim(),
						instagram: instagram || undefined,
						meetingAt: fields.meetingAt.trim(),
						website: fields.website,
						referralCode: fields.referralCode.trim() || undefined,
						packageId: "all_inclusive",
						turnstileToken: turnstileToken || undefined,
						formStartedAt: formStartedAtRef.current,
					}),
					signal: controller.signal,
				},
			);

			const payload = (await response.json().catch(() => null)) as
				| ({
						alreadyJoined?: boolean;
						meetingAt?: string | null;
						message?: string;
						checkoutUrl?: string;
				  } & Partial<TilopayCheckoutSession>)
				| null;

			if (!response.ok) {
				setStatus("idle");
				statusRef.current = "idle";
				raiseError(payload?.message ?? dict.errors.paymentStartFailed);
				if (response.status === 400) {
					void refreshSlotsAndConfig();
				}
				if (turnstileSiteKey) {
					setTurnstileToken("");
					setTurnstileResetKey((k) => k + 1);
				}
				return;
			}

			if (payload?.alreadyJoined) {
				clearSavedDraftAndReferral();
				setFields((current) => ({
					...current,
					referralCode: "",
					meetingAt: payload.meetingAt ?? current.meetingAt,
				}));
				setAlreadyJoined(true);
				setStatus("done");
				statusRef.current = "done";
				return;
			}

			if (isPolar) {
				if (!payload?.checkoutUrl) {
					setStatus("idle");
					statusRef.current = "idle";
					raiseError(dict.errors.paymentIncompletePolar);
					return;
				}
				const targetUrl = payload.checkoutUrl;
				saveDraftBeforeRedirect(targetUrl);
				setPendingPolarUrl(targetUrl);
				setShowRedirectFallback(false);
				setStatus("redirecting");
				statusRef.current = "redirecting";
				redirectFallbackTimerRef.current = window.setTimeout(() => {
					setShowRedirectFallback(true);
				}, 3500);
				redirectTimerRef.current = window.setTimeout(() => {
					window.location.assign(targetUrl);
				}, reduceMotion ? 0 : 160);
				return;
			}

			if (
				!payload?.sdkToken ||
				!payload?.orderNumber ||
				!payload?.billingDefaults
			) {
				setStatus("idle");
				statusRef.current = "idle";
				raiseError(dict.errors.paymentIncompleteTilopay);
				return;
			}

			const session: TilopayCheckoutSession = {
				sdkToken: payload.sdkToken,
				orderNumber: payload.orderNumber,
				amount: payload.amount ?? paymentConfig.amount,
				currency: payload.currency ?? paymentConfig.currency,
				amountFormatted:
					payload.amountFormatted ?? paymentConfig.amountFormatted,
				redirectUrl:
					payload.redirectUrl ??
					`${window.location.origin}${localizePath(locale, "/acceso")}`,
				webhookUrl:
					payload.webhookUrl ??
					`${window.location.origin}/api/payments/tilopay/webhook`,
				billingDefaults: payload.billingDefaults,
			};

			setTilopaySession(session);
			sessionCacheKeyRef.current = cacheKey;
			setTilopayPaying(false);
			setStatus("idle");
			statusRef.current = "idle";
			moveTo(7);
		} catch (caught) {
			setStatus("idle");
			statusRef.current = "idle";
			raiseError(
				caught instanceof DOMException && caught.name === "AbortError"
					? dict.errors.paymentTimeout
					: dict.errors.networkError,
			);
		} finally {
			window.clearTimeout(timer);
		}
	};

	const joinWaitlist = async (
		instagram: string,
		meetingAtOverride?: string,
	) => {
		if (turnstileSiteKey && !turnstileToken) {
			raiseError(dict.errors.turnstileRequired);
			return;
		}
		setStatus("submitting");
		statusRef.current = "submitting";
		setError(null);
		setNotice(null);
		const controller = new AbortController();
		const timer = window.setTimeout(() => controller.abort(), 45_000);
		const finalMeetingAt =
			meetingAtOverride !== undefined
				? meetingAtOverride
				: fields.meetingAt.trim();
		try {
			const response = await fetch("/api/waitlist", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					artistName: fields.artistName.trim(),
					email: fields.email.trim(),
					phone: fields.phone.trim() || undefined,
					country: fields.country,
					city: fields.city.trim(),
					instagram: instagram.trim() || undefined,
					meetingAt: finalMeetingAt || undefined,
					website: fields.website,
					referralCode: fields.referralCode.trim() || undefined,
					packageId: "all_inclusive",
					turnstileToken: turnstileToken || undefined,
					formStartedAt: formStartedAtRef.current,
				}),
				signal: controller.signal,
			});
			const payload = (await response.json().catch(() => null)) as {
				alreadyJoined?: boolean;
				meetingAt?: string | null;
				message?: string;
			} | null;
			if (!response.ok) {
				setStatus("idle");
				statusRef.current = "idle";
				raiseError(payload?.message ?? dict.errors.waitlistFailed);
				if (turnstileSiteKey) {
					setTurnstileToken("");
					setTurnstileResetKey((k) => k + 1);
				}
				return;
			}
			clearSavedDraftAndReferral();
			setFields((current) => ({
				...current,
				referralCode: "",
				meetingAt: finalMeetingAt,
			}));
			setAlreadyJoined(Boolean(payload?.alreadyJoined));
			setStatus("done");
			statusRef.current = "done";
		} catch (caught) {
			setStatus("idle");
			statusRef.current = "idle";
			raiseError(
				caught instanceof DOMException && caught.name === "AbortError"
					? dict.errors.waitlistTimeout
					: dict.errors.networkError,
			);
		} finally {
			window.clearTimeout(timer);
		}
	};

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		if (!validate()) return;

		if (step < 6) {
			moveTo((step + 1) as Step);
			return;
		}

		if (step === 6) {
			if (paymentConfig.required) {
				await startPaymentSession();
				return;
			}
			await joinWaitlist(fields.instagram.replace(/^@+/, ""));
			return;
		}

		if (step === 7) {
			await tilopayCheckoutRef.current?.submitPayment();
		}
	};

	const skipFocusDelay = useRef(true);

	useEffect(() => {
		if (status !== "idle") return;
		if (
			typeof window === "undefined" ||
			!window.matchMedia("(pointer: fine)").matches
		) {
			skipFocusDelay.current = false;
			return;
		}
		const wait = skipFocusDelay.current || reduceMotion ? 0 : 90;
		skipFocusDelay.current = false;
		const timer = window.setTimeout(() => {
			const root = activeStepRef.current ?? formRef.current;
			if (!root) return;
			const input = root.querySelector<HTMLInputElement>("[data-access-input]");
			if (input) {
				input.focus({ preventScroll: true });
				input.select();
				return;
			}
			(
				root.querySelector<HTMLElement>("[data-access-field][data-checked]") ??
				root.querySelector<HTMLElement>("[data-access-field]")
			)?.focus({ preventScroll: true });
		}, wait);
		return () => clearTimeout(timer);
	}, [step, status, reduceMotion]);

	const onFormKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
		if (event.key !== "Tab" || status !== "idle") return;
		if (step === 7) return;
		if (
			typeof window !== "undefined" &&
			!window.matchMedia("(pointer: fine)").matches
		) {
			return;
		}

		if (event.shiftKey) {
			if (step === 0) return;
			event.preventDefault();
			moveTo((step - 1) as Step);
			return;
		}

		event.preventDefault();
		if (!validate()) return;
		if (step < 6) {
			moveTo((step + 1) as Step);
			return;
		}
		formRef.current?.requestSubmit();
	};

	const activeHint =
		step === 4 && PROVINCES.includes(fields.city as (typeof PROVINCES)[number])
			? (dict.provinceHints[fields.city] ?? dict.hints[step])
			: step === 6 && fields.meetingAt
				? formatMeetingSummary(fields.meetingAt, locale)
				: step === 7 && fields.meetingAt
					? `${formatMeetingSummary(fields.meetingAt, locale)} (${tilopaySession?.amountFormatted ?? paymentConfig.amountFormatted})`
					: dict.hints[step];

	const totalSteps =
		paymentConfig.required && paymentConfig.provider !== "polar"
			? dict.questions.length
			: dict.questions.length - 1;

	const isPaymentStep =
		(status === "idle" || status === "submitting") &&
		step === 7 &&
		Boolean(tilopaySession);

	const homeHref = localizePath(locale, "/");
	const termsHref = localizePath(locale, "/terms");
	const privacyHref = localizePath(locale, "/privacy");

	const handleCancelVerifying = () => {
		stripCheckoutQueryParams();
		recoverFromCheckout(true);
	};

	return (
		<div className="paage-site relative isolate flex min-h-dvh w-full flex-col overflow-x-clip overscroll-y-contain bg-[#f9f9f8] text-[#1b1b18]">
			<div
				aria-hidden="true"
				className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[440px] overflow-hidden"
			>
				<div
					className="absolute left-1/2 top-[-160px] h-[420px] w-[860px] -translate-x-1/2 rounded-full"
					style={{
						background:
							"radial-gradient(ellipse 64% 52% at 50% 34%, rgba(91, 168, 255, 0.22) 0%, rgba(26, 86, 214, 0.07) 46%, rgba(249, 249, 248, 0) 76%)",
					}}
				/>
			</div>

			{!isPaymentStep && status !== "verifying" && status !== "redirecting" ? (
				<div
					aria-hidden="true"
					className="fixed inset-x-0 top-0 z-30 h-[2px] bg-[#eeeeec]/80"
				>
					<motion.div
						className="h-full origin-left bg-[#0081f1]"
						initial={false}
						animate={{
							transform: `scaleX(${
								status === "done"
									? 1
									: Math.min(1, (step + 1) / totalSteps)
							})`,
						}}
						transition={{ duration: reduceMotion ? 0 : 0.24, ease: EASE }}
					/>
				</div>
			) : null}

			<header className="site-nav sticky inset-x-0 top-0 z-20 w-full shrink-0 pt-[env(safe-area-inset-top)]">
				<div className="mx-auto flex h-[60px] w-full max-w-[1128px] items-center justify-between gap-3 px-4 sm:px-6">
					<AppLink
						href={homeHref}
						className="site-brand inline-flex shrink-0 items-center gap-2 rounded-lg py-1 pr-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0081f1]"
					>
						<GigbladeMark size={20} className="rounded-[5px]" />
						<span className="paage-heading text-[18px] font-medium tracking-[-0.03em] text-[#1b1b18]">
							GigBlades
						</span>
					</AppLink>

					<div className="flex items-center gap-3 sm:gap-4">
						{!isPaymentStep && fields.referralCode ? (
							<div className="hidden items-center gap-1.5 rounded-full border border-[rgba(0,129,241,0.14)] bg-[#f7fbff] px-2.5 py-0.5 text-[11px] font-medium text-[#0072d6] select-none sm:flex">
								<span>{dict.referralBadgeLabel}</span>
								<span className="paage-mono font-semibold tracking-wider">
									{fields.referralCode}
								</span>
							</div>
						) : null}

						{!isPaymentStep &&
						status !== "verifying" &&
						status !== "redirecting" &&
						status !== "done" ? (
							<span
								aria-label={dict.progressStepAria(step + 1, totalSteps)}
								className="paage-mono text-[11.5px] font-medium tabular-nums tracking-[0.06em] text-[#868682]"
							>
								{step + 1} / {totalSteps}
							</span>
						) : null}

						{status === "idle" || status === "submitting" ? (
							<div
								role="group"
								aria-label={getDictionary(locale).nav.languageAriaLabel}
								className="inline-flex items-center gap-1 text-[11.5px] font-medium uppercase tracking-[0.06em]"
							>
								{LOCALES.map((target) => {
									const active = target === locale;
									const refSuffix = fields.referralCode
										? `?ref=${encodeURIComponent(fields.referralCode)}`
										: "";
									return (
										<Link
											key={target}
											href={`${localizePath(target, "/acceso")}${refSuffix}`}
											onClick={() => {
												try {
													document.cookie = `${LOCALE_COOKIE}=${target}; Path=/; Max-Age=31536000; SameSite=Lax`;
												} catch {}
											}}
											aria-current={active ? "true" : undefined}
											className={cn(
												"inline-flex h-8 items-center rounded-md px-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#0081f1]",
												active
													? "font-semibold text-[#1b1b18]"
													: "text-[#868682] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]",
											)}
										>
											{target.toUpperCase()}
										</Link>
									);
								})}
							</div>
						) : null}
					</div>
				</div>
			</header>

			<main className="gb-page-enter relative z-10 mx-auto flex min-h-0 w-full flex-1 flex-col items-center justify-center px-5 pt-4 pb-[calc(2.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:pb-16">
				<AnimatePresence initial={false} mode="wait">
					{status === "redirecting" || status === "verifying" ? (
						<motion.section
							key={status}
							initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0 }}
							transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE }}
							className="my-auto flex w-full max-w-[380px] flex-col items-center py-8 text-center"
							aria-live="polite"
						>
							<div className="select-none">
								{verifyingProvider === "tilopay" && status === "verifying" ? (
									<Image
										src="/images/tilopay-logo.png"
										width={140}
										height={42}
										alt="Tilopay"
										priority
										className="h-7 w-auto"
									/>
								) : (
									<span className="inline-flex items-center gap-2 text-[15px] font-medium tracking-[-0.02em] text-[#1b1b18]">
										<GigbladeMark size={24} className="rounded-[6px]" />
										<span className="paage-heading">GigBlades</span>
									</span>
								)}
							</div>

							<div
								aria-hidden="true"
								className="mt-6 h-[2.5px] w-44 overflow-hidden rounded-full bg-[#e7e5e1]"
							>
								<motion.div
									className="h-full w-16 rounded-full bg-gradient-to-r from-[#0081f1]/30 via-[#0081f1] to-[#0081f1]/30"
									initial={{ x: -24 }}
									animate={reduceMotion ? { x: 56 } : { x: [-24, 136] }}
									transition={
										reduceMotion
											? { duration: 0 }
											: {
													duration: 0.9,
													repeat: Number.POSITIVE_INFINITY,
													repeatType: "mirror",
													ease: "easeInOut",
												}
									}
								/>
							</div>

							<h1 className="paage-heading mt-6 text-[24px] leading-[1.18] font-medium tracking-[-0.025em] text-[#1b1b18]">
								{status === "redirecting"
									? dict.redirecting.title
									: dict.verifying.title}
							</h1>
							<p className="mt-2 text-[14.5px] leading-[1.55] text-[#706f6c] text-pretty">
								{status === "redirecting"
									? dict.redirecting.subtitle
									: dict.verifying.subtitle}
							</p>

							{status === "redirecting" && showRedirectFallback ? (
								<motion.div
									initial={{ opacity: 0, y: 4 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE }}
									className="mt-7 flex w-full max-w-[280px] flex-col items-center gap-2.5"
								>
									{pendingPolarUrl ? (
										<a
											href={pendingPolarUrl}
											className="gb-btn gb-btn-primary h-11 w-full justify-center px-5"
										>
											{dict.openCheckoutFallback}
										</a>
									) : null}
									<button
										type="button"
										onClick={() => recoverFromCheckout(true)}
										className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md px-3 text-[13.5px] font-medium text-[#706f6c] transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18] focus-visible:outline-2 focus-visible:outline-[#0081f1]"
									>
										{dict.backToFormLabel}
									</button>
								</motion.div>
							) : null}

							{status === "verifying" && showVerifyCancel ? (
								<motion.div
									initial={{ opacity: 0, y: 4 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE }}
									className="mt-6"
								>
									<button
										type="button"
										onClick={handleCancelVerifying}
										className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md px-3 text-[13.5px] font-medium text-[#706f6c] underline decoration-[#d6d4cf] underline-offset-4 transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18] focus-visible:outline-2 focus-visible:outline-[#0081f1]"
									>
										{dict.backToFormLabel}
									</button>
								</motion.div>
							) : null}
						</motion.section>
					) : status === "done" ? (
						<Success
							locale={locale}
							alreadyJoined={alreadyJoined}
							country={fields.country}
							artistName={fields.artistName}
							meetingAt={fields.meetingAt}
							paymentReceipt={paymentReceipt}
							reduceMotion={Boolean(reduceMotion)}
						/>
					) : isPaymentStep && tilopaySession ? (
						<motion.form
							key="payment-form"
							ref={formRef}
							onSubmit={submit}
							onKeyDown={onFormKeyDown}
							noValidate
							initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0 }}
							transition={{ duration: reduceMotion ? 0 : 0.24, ease: EASE }}
							className="my-auto w-full max-w-[460px]"
						>
							<TilopaySdkCheckout
								ref={tilopayCheckoutRef}
								session={tilopaySession}
								artistName={fields.artistName}
								error={error}
								onCancel={() => {
									if (tilopayPaying) return;
									setStageHeight(null);
									moveTo(6);
								}}
								onBeforeRedirect={() => saveDraftBeforeRedirect()}
								onPayingChange={setTilopayPaying}
								onError={setError}
							/>
						</motion.form>
					) : (
						<motion.form
							key="form"
							ref={formRef}
							onSubmit={submit}
							onKeyDown={onFormKeyDown}
							noValidate
							className="my-auto w-full max-w-[504px] py-4"
							initial={false}
							exit={{ opacity: 0 }}
							transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE }}
						>
							<motion.div
								initial={false}
								animate={
									!reduceMotion && stageHeight !== null
										? { height: stageHeight.value }
										: undefined
								}
								transition={{
									duration: reduceMotion || !stageHeight?.animate ? 0 : 0.28,
									ease: EASE,
								}}
								className="relative"
							>
								<AnimatePresence
									initial={false}
									mode="popLayout"
									custom={direction}
								>
									<motion.div
										key={step}
										custom={direction}
										variants={{
											enter: (dir: number) =>
												reduceMotion
													? { opacity: 0 }
													: { opacity: 0, x: dir * 12 },
											center: {
												opacity: 1,
												x: 0,
												transition: {
													duration: reduceMotion ? 0 : 0.24,
													delay: reduceMotion ? 0 : 0.04,
													ease: EASE,
												},
											},
											exit: (dir: number) =>
												reduceMotion
													? { opacity: 0, transition: { duration: 0 } }
													: {
															opacity: 0,
															x: dir * -8,
															transition: {
																duration: 0.12,
																ease: [0.4, 0, 1, 1],
															},
														},
										}}
										initial="enter"
										animate="center"
										exit="exit"
										className="w-full"
									>
										<div ref={measureActiveStep} className="w-full">
									<h1 className="paage-heading text-[28px] leading-[1.12] font-medium tracking-[-0.03em] text-balance text-[#1b1b18] sm:text-[34px]">
										{dict.questions[step]}
									</h1>

									<p
										id={`${id}-hint`}
										className={cn(
											"mt-2.5 min-h-5 text-[14.5px] leading-[1.5] transition-colors duration-150 sm:text-[15px]",
											error
												? "font-medium text-red-600"
												: notice
													? "font-medium text-[#0072d6]"
													: "text-[#706f6c]",
										)}
										aria-live="polite"
									>
										{error ? (
											<span className="access-error-copy inline-block">
												{error}
											</span>
										) : (
											<AnimatePresence mode="wait" initial={false}>
												<motion.span
													key={notice ?? activeHint}
													initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
													animate={{ opacity: 1, y: 0 }}
													exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
													transition={{ duration: reduceMotion ? 0 : 0.14, ease: EASE }}
													className="inline-block"
												>
													{notice ?? activeHint}
												</motion.span>
											</AnimatePresence>
										)}
									</p>

									<div className="mt-7">
										{step === 0 && (
											<LineInput
												id={`${id}-artist`}
												value={fields.artistName}
												placeholder={dict.placeholders.artist}
												autoComplete="nickname"
												invalid={Boolean(error)}
												shaking={shaking}
												describedBy={`${id}-hint`}
												onChange={(artistName) => {
													setError(null);
													setNotice(null);
													setShaking(false);
													setFields((current) => ({
														...current,
														artistName,
													}));
												}}
											/>
										)}
										{step === 1 && (
											<LineInput
												id={`${id}-email`}
												value={fields.email}
												placeholder={dict.placeholders.email}
												type="email"
												inputMode="email"
												autoComplete="email"
												invalid={Boolean(error)}
												shaking={shaking}
												describedBy={`${id}-hint`}
												onChange={(email) => {
													setError(null);
													setNotice(null);
													setShaking(false);
													setFields((current) => ({ ...current, email }));
												}}
											/>
										)}
										{step === 2 && (
											<LineInput
												id={`${id}-phone`}
												value={fields.phone}
												placeholder={dict.placeholders.phone}
												ariaLabel={dict.placeholders.phone}
												type="tel"
												inputMode="tel"
												autoComplete="tel"
												invalid={Boolean(error)}
												shaking={shaking}
												describedBy={`${id}-hint`}
												onChange={(phone) => {
													setError(null);
													setNotice(null);
													setShaking(false);
													setFields((current) => ({ ...current, phone }));
												}}
											/>
										)}
										{step === 3 && (
											<CountrySelect
												locale={locale}
												value={fields.country}
												onChange={(country) => {
													setFields((current) => ({ ...current, country }));
													setError(null);
													setNotice(null);
												}}
												onUnavailable={() => raiseError(dict.errors.countryUnavailable)}
											/>
										)}
										{step === 4 && (
											<ProvinceSelect
												ariaLabel={dict.provinceLabel}
												value={fields.city}
												reduceMotion={Boolean(reduceMotion)}
												onChange={(city) => {
													setError(null);
													setNotice(null);
													setFields((current) => ({ ...current, city }));
												}}
											/>
										)}
										{step === 5 && (
											<InstagramInput
												id={`${id}-instagram`}
												value={fields.instagram}
												placeholder={dict.placeholders.instagram}
												describedBy={`${id}-hint`}
												invalid={Boolean(error)}
												shaking={shaking}
												onChange={(instagram) => {
													setError(null);
													setNotice(null);
													setShaking(false);
													setFields((current) => ({ ...current, instagram }));
												}}
											/>
										)}
										{step === 6 && (
											<div className="flex flex-col gap-5">
												<MeetingScheduler
													locale={locale}
													value={fields.meetingAt}
													ownHeldSlot={ownHeldSlot}
													bookedSlots={bookedSlots}
													availability={availability}
													reduceMotion={Boolean(reduceMotion)}
													onChange={(meetingAt) => {
														setError(null);
														setNotice(null);
														setFields((current) => ({
															...current,
															meetingAt,
														}));
													}}
												/>

												{paymentConfig.required ? (
													<p className="border-t border-[#e7e5e1] pt-4 text-[12.5px] leading-[1.55] text-[#706f6c] text-pretty">
														{dict.checkoutCompactSummary}
													</p>
												) : null}

												{turnstileSiteKey ? (
													<div>
														<TurnstileWidget
															key={`${turnstileResetKey}-light`}
															theme="light"
															bare
															onSuccess={(token) => {
																setTurnstileToken(token);
																setError(null);
															}}
															onExpire={() => setTurnstileToken("")}
															onError={() =>
																raiseError(dict.errors.turnstileFailed)
															}
														/>
													</div>
												) : null}
											</div>
										)}
										</div>
										</div>
									</motion.div>
								</AnimatePresence>
							</motion.div>

							<div className="mt-8">
								<div className="flex w-full items-center">
									<AnimatePresence initial={false}>
										{step > 0 && (
											<motion.div
												key="back-wrap"
												initial={
													reduceMotion
														? { opacity: 0, width: 48, marginRight: 10 }
														: { opacity: 0, width: 0, marginRight: 0 }
												}
												animate={{ opacity: 1, width: 48, marginRight: 10 }}
												exit={
													reduceMotion
														? { opacity: 0 }
														: { opacity: 0, width: 0, marginRight: 0 }
												}
												transition={{
													duration: reduceMotion ? 0 : 0.24,
													ease: EASE,
												}}
												className="shrink-0 overflow-hidden"
											>
												<button
													type="button"
													disabled={status === "submitting" || tilopayPaying}
													onClick={() => moveTo((step - 1) as Step)}
													aria-label={dict.backAriaLabel}
													className="gb-btn gb-btn-secondary group h-12 w-12 rounded-[12px] p-0"
												>
													<ArrowLeft
														className="h-4 w-4 transition-transform duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-0.5"
														aria-hidden="true"
													/>
												</button>
											</motion.div>
										)}
									</AnimatePresence>

									<GbButton
										type="submit"
										variant="primary"
										size="lg"
										disabled={status === "submitting"}
										trailingArrow={status !== "submitting"}
										className="h-12 min-w-0 flex-1 justify-center rounded-[12px] px-5 sm:min-w-[240px] sm:flex-none"
									>
										<span className="truncate">
											{status === "submitting"
												? step === 6 && paymentConfig.required
													? dict.preparingPaymentLabel
													: dict.sendingLabel
												: step === 6
													? paymentConfig.required
														? dict.continueToPayLabel
														: dict.bookNoPayLabel
													: dict.continueLabel}
										</span>
									</GbButton>
								</div>

								<AnimatePresence initial={false}>
									{step === 2 || step === 5 ? (
										<motion.div
											key="skip-wrap"
											initial={
												reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }
											}
											animate={{ opacity: 1, height: "auto" }}
											exit={
												reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }
											}
											transition={{
												duration: reduceMotion ? 0 : 0.2,
												ease: EASE,
											}}
											className="overflow-hidden"
										>
											<button
												type="button"
												onClick={() => {
													if (status !== "idle") return;
													if (step === 2) {
														setFields((current) => ({ ...current, phone: "" }));
														moveTo(3);
														return;
													}
													setFields((current) => ({
														...current,
														instagram: "",
													}));
													moveTo(6);
												}}
												className="mt-3 inline-flex min-h-9 cursor-pointer items-center rounded-md py-1 text-[13px] font-medium text-[#706f6c] transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18] focus-visible:outline-2 focus-visible:outline-[#0081f1]"
											>
												{dict.skipLabel}
											</button>
										</motion.div>
									) : null}
								</AnimatePresence>

								<AnimatePresence initial={false}>
									{step === 6 && paymentConfig.required ? (
										<motion.div
											key="consent-wrap"
											initial={
												reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }
											}
											animate={{ opacity: 1, height: "auto" }}
											exit={
												reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }
											}
											transition={{
												duration: reduceMotion ? 0 : 0.2,
												ease: EASE,
											}}
											className="overflow-hidden"
										>
											<p className="mt-4 text-[11.5px] leading-[1.55] text-[#868682] text-pretty">
												{dict.checkoutSummary.consentPrefix}{" "}
												<AppLink
													href={termsHref}
													className="text-[#575652] underline decoration-[#d8d8d8] underline-offset-2 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]"
												>
													{dict.checkoutSummary.termsLink}
												</AppLink>{" "}
												{dict.checkoutSummary.consentMiddle}{" "}
												<AppLink
													href={privacyHref}
													className="text-[#575652] underline decoration-[#d8d8d8] underline-offset-2 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]"
												>
													{dict.checkoutSummary.privacyLink}
												</AppLink>
												{dict.checkoutSummary.consentSuffix}
											</p>
										</motion.div>
									) : null}
								</AnimatePresence>
							</div>

							<input
								tabIndex={-1}
								autoComplete="off"
								aria-hidden="true"
								className="absolute left-[-9999px]"
								value={fields.website}
								onChange={(event) =>
									setFields((current) => ({
										...current,
										website: event.target.value,
									}))
								}
							/>
						</motion.form>
					)}
				</AnimatePresence>
			</main>
		</div>
	);
}

function Success({
	locale,
	alreadyJoined,
	country,
	artistName,
	meetingAt,
	paymentReceipt,
	reduceMotion,
}: {
	locale: Locale;
	alreadyJoined: boolean;
	country: Country;
	artistName: string;
	meetingAt: string;
	paymentReceipt?: PaymentReceipt | null;
	reduceMotion: boolean;
}) {
	const dict = getDictionary(locale).acceso;
	const place = country === "US" ? dict.countries.us : dict.countries.cr;
	const meetingSummary = formatMeetingSummary(meetingAt, locale);
	const gcalUrl = buildGoogleCalendarUrl(meetingAt, artistName, locale);
	const homeHref = localizePath(locale, "/");
	const isPaid = Boolean(paymentReceipt);

	const headline = alreadyJoined
		? dict.success.alreadyJoinedTitle
		: isPaid
			? dict.success.paidTitle
			: dict.success.unpaidTitle;

	const subtitle = alreadyJoined
		? dict.success.alreadyJoinedSubtitle(place)
		: isPaid
			? dict.success.paidSubtitle
			: dict.success.unpaidSubtitle;

	return (
		<motion.section
			key="success"
			initial={
				reduceMotion
					? { opacity: 0 }
					: { opacity: 0, transform: "translateY(8px)" }
			}
			animate={{ opacity: 1, transform: "translateY(0px)" }}
			transition={{ duration: reduceMotion ? 0.2 : 0.36, ease: EASE }}
			className="my-auto flex w-full max-w-[420px] flex-col items-center py-6 text-center"
			aria-live="polite"
		>
			<div
				className="t-success-check flex h-12 w-12 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600"
				data-state="in"
				aria-hidden="true"
			>
				<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
					<path
						d="M5 13l4 4L19 7"
						stroke="currentColor"
						strokeWidth="2.2"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</div>

			<h1 className="paage-heading mt-5 text-[28px] leading-[1.12] font-medium tracking-[-0.03em] text-[#1b1b18] sm:text-[34px]">
				{headline}
			</h1>
			<p className="mt-2.5 max-w-sm text-[15px] leading-[1.55] text-[#706f6c] text-pretty">
				{subtitle}
			</p>

			{meetingSummary || paymentReceipt ? (
				<div className="mt-7 flex w-full flex-col gap-3 border-t border-[#e7e5e1] pt-5 text-left">
					{meetingSummary ? (
						<div>
							<div className="flex w-full items-center justify-between gap-2">
								<span className="paage-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-[#0072d6]">
									{dict.success.badgeConfirmed}
								</span>
								<span className="paage-mono text-[10.5px] text-[#868682]">
									{dict.success.durationLabel}
								</span>
							</div>
							<p className="mt-1 text-[15px] font-semibold text-[#1b1b18]">
								{meetingSummary}
							</p>
						</div>
					) : null}

					{paymentReceipt ? (
						<div className="flex w-full items-center justify-between border-t border-[#eeeeec] pt-3 text-[12.5px] text-[#706f6c]">
							<span>{dict.success.paymentConfirmedLabel}</span>
							<span className="paage-mono font-medium text-[#1b1b18]">
								{paymentReceipt.amountFormatted}
								{paymentReceipt.authCode ? ` (${paymentReceipt.authCode})` : ""}
							</span>
						</div>
					) : null}

					{gcalUrl ? (
						<a
							href={gcalUrl}
							target="_blank"
							rel="noreferrer"
							className="gb-btn gb-btn-secondary mt-2 h-11 w-full rounded-[12px] text-[13.5px]"
						>
							<CalendarPlus className="h-4 w-4 text-[#706f6c]" aria-hidden="true" />
							<span>{dict.success.addToCalendar}</span>
						</a>
					) : null}
				</div>
			) : null}

			<div className="mt-7">
				<AppLink
					href={homeHref}
					onClick={() => {
						clearSavedDraftAndReferral();
					}}
					className="inline-flex min-h-10 items-center rounded-md py-1 text-[13.5px] font-medium text-[#706f6c] transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]"
				>
					{dict.success.backHome}
				</AppLink>
			</div>
		</motion.section>
	);
}

function toCrDateKey(date: Date): string {
	const parts = new Intl.DateTimeFormat("en-CA", {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		timeZone: "America/Costa_Rica",
	}).formatToParts(date);
	const y = parts.find((p) => p.type === "year")?.value ?? "2026";
	const m = parts.find((p) => p.type === "month")?.value ?? "01";
	const d = parts.find((p) => p.type === "day")?.value ?? "01";
	return `${y}-${m}-${d}`;
}

function buildSlotIso(dateKey: string, hour24: string): string {
	return new Date(`${dateKey}T${hour24}:00-06:00`).toISOString();
}

function formatHourLabel(hour24: string, use24h: boolean): string {
	if (use24h) return hour24;
	const [hStr, mStr] = hour24.split(":");
	const h = Number(hStr);
	const suffix = h >= 12 ? "PM" : "AM";
	const h12 = h % 12 === 0 ? 12 : h % 12;
	return `${h12}:${mStr} ${suffix}`;
}

function MeetingScheduler({
	locale,
	value,
	ownHeldSlot,
	bookedSlots,
	availability,
	reduceMotion,
	onChange,
}: {
	locale: Locale;
	value: string;
	ownHeldSlot?: string;
	bookedSlots: string[];
	availability: MeetingAvailability;
	reduceMotion: boolean;
	onChange: (iso: string) => void;
}) {
	const dict = getDictionary(locale).acceso.calendar;
	const todayKey = useMemo(() => toCrDateKey(new Date()), []);
	const [monthCursor, setMonthCursor] = useState(() => {
		const [y, m] = todayKey.split("-").map(Number);
		return { year: y, month: m - 1 };
	});
	const [monthDirection, setMonthDirection] = useState(1);

	const firstAvailableKey = useMemo(() => {
		const cursor = new Date(`${todayKey}T12:00:00-06:00`);
		for (let i = 0; i < 60; i++) {
			const key = toCrDateKey(cursor);
			if (isDateAvailableForMeeting(key, todayKey, availability)) {
				return key;
			}
			cursor.setUTCDate(cursor.getUTCDate() + 1);
		}
		return todayKey;
	}, [todayKey, availability]);

	const initialDateKey = useMemo(() => {
		if (value) {
			const parsed = new Date(value);
			if (!Number.isNaN(parsed.getTime())) {
				const key = toCrDateKey(parsed);
				if (isDateAvailableForMeeting(key, todayKey, availability)) return key;
			}
		}
		return firstAvailableKey;
	}, [value, todayKey, availability, firstAvailableKey]);

	const [selectedDateKey, setSelectedDateKey] =
		useState<string>(initialDateKey);
	const [use24h, setUse24h] = useState<boolean>(false);

	const effectiveDateKey = isDateAvailableForMeeting(
		selectedDateKey,
		todayKey,
		availability,
	)
		? selectedDateKey
		: firstAvailableKey;

	const bookedTimestamps = useMemo(() => {
		return bookedSlots
			.map((iso) => new Date(iso).getTime())
			.filter((t) => !Number.isNaN(t));
	}, [bookedSlots]);

	const ownHeldMs = useMemo(() => {
		if (!ownHeldSlot) return null;
		const ms = new Date(ownHeldSlot).getTime();
		return Number.isNaN(ms) ? null : ms;
	}, [ownHeldSlot]);

	const slotsForSelectedDay = useMemo(() => {
		const nowPlusBuffer = Date.now() + 30 * 60 * 1000;
		const dayAvailable = isDateAvailableForMeeting(
			effectiveDateKey,
			todayKey,
			availability,
		);
		return availability.hours.map((hour24) => {
			const iso = buildSlotIso(effectiveDateKey, hour24);
			const slotMs = new Date(iso).getTime();
			const isPast = slotMs < nowPlusBuffer;
			const isOwnSlot =
				ownHeldMs !== null && Math.abs(ownHeldMs - slotMs) < 25 * 60 * 1000;
			const isBooked =
				!isOwnSlot &&
				bookedTimestamps.some(
					(bookedMs) => Math.abs(bookedMs - slotMs) < 25 * 60 * 1000,
				);
			return {
				hour24,
				iso,
				disabled: !dayAvailable || isPast || isBooked,
				isBooked,
			};
		});
	}, [effectiveDateKey, todayKey, availability, bookedTimestamps, ownHeldMs]);

	const monthLabel = useMemo(() => {
		const d = new Date(Date.UTC(monthCursor.year, monthCursor.month, 15));
		const text = new Intl.DateTimeFormat(locale === "en" ? "en-US" : "es-CR", {
			month: "long",
			year: "numeric",
			timeZone: "UTC",
		}).format(d);
		return text.charAt(0).toUpperCase() + text.slice(1);
	}, [monthCursor, locale]);

	const calendarDays = useMemo(() => {
		const first = new Date(Date.UTC(monthCursor.year, monthCursor.month, 1));
		const daysInMonth = new Date(
			Date.UTC(monthCursor.year, monthCursor.month + 1, 0),
		).getUTCDate();
		const firstOffset = (first.getUTCDay() + 6) % 7;
		const cells: (string | null)[] = Array.from(
			{ length: firstOffset },
			() => null,
		);
		for (let day = 1; day <= daysInMonth; day++) {
			const mm = String(monthCursor.month + 1).padStart(2, "0");
			const dd = String(day).padStart(2, "0");
			cells.push(`${monthCursor.year}-${mm}-${dd}`);
		}
		while (cells.length < 42) {
			cells.push(null);
		}
		return cells;
	}, [monthCursor]);

	const canGoPrevMonth = useMemo(() => {
		const [ty, tm] = todayKey.split("-").map(Number);
		return (
			monthCursor.year > ty ||
			(monthCursor.year === ty && monthCursor.month > tm - 1)
		);
	}, [monthCursor, todayKey]);

	const shiftMonth = (delta: number) => {
		if (delta < 0 && !canGoPrevMonth) return;
		setMonthDirection(delta);
		setMonthCursor((prev) => {
			const d = new Date(Date.UTC(prev.year, prev.month + delta, 1));
			return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
		});
	};

	const handleSelectDay = (dateKey: string) => {
		setSelectedDateKey(dateKey);
		if (value) {
			const prevDate = new Date(value);
			if (!Number.isNaN(prevDate.getTime())) {
				const crHour = new Intl.DateTimeFormat("en-GB", {
					hour: "2-digit",
					minute: "2-digit",
					hour12: false,
					timeZone: "America/Costa_Rica",
				}).format(prevDate);
				if (availability.hours.includes(crHour)) {
					const candidateIso = buildSlotIso(dateKey, crHour);
					const candidateMs = new Date(candidateIso).getTime();
					const isOwn =
						ownHeldMs !== null &&
						Math.abs(ownHeldMs - candidateMs) < 25 * 60 * 1000;
					const isBooked =
						!isOwn &&
						bookedTimestamps.some(
							(b) => Math.abs(b - candidateMs) < 25 * 60 * 1000,
						);
					if (candidateMs > Date.now() + 30 * 60 * 1000 && !isBooked) {
						onChange(candidateIso);
						return;
					}
				}
			}
			onChange("");
		}
	};

	const monthKey = `${monthCursor.year}-${monthCursor.month}`;

	return (
		<div
			data-access-field
			tabIndex={-1}
			className="grid w-full grid-cols-1 gap-6 outline-none sm:grid-cols-[268px_1fr] sm:items-start sm:gap-6"
		>
			<div>
				<div className="mb-3 flex items-center justify-between gap-2">
					<span className="text-[13.5px] font-semibold tracking-tight text-[#1b1b18]">
						{monthLabel}
					</span>
					<div className="flex items-center gap-1.5">
						<button
							type="button"
							disabled={!canGoPrevMonth}
							onClick={() => shiftMonth(-1)}
							aria-label={dict.prevMonth}
							className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#e4e2dd] bg-white/80 text-[12px] text-[#575652] transition-[background-color,transform] duration-150 active:scale-[0.94] disabled:cursor-not-allowed disabled:opacity-35 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white"
						>
							←
						</button>
						<button
							type="button"
							onClick={() => shiftMonth(1)}
							aria-label={dict.nextMonth}
							className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#e4e2dd] bg-white/80 text-[12px] text-[#575652] transition-[background-color,transform] duration-150 active:scale-[0.94] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white"
						>
							→
						</button>
					</div>
				</div>

				<div className="paage-mono mb-2 grid grid-cols-7 gap-1 text-center text-[10px] font-medium uppercase tracking-wider text-[#868682]">
					{dict.weekdays.map((day, idx) => (
						<span key={`${day}-${idx}`}>{day}</span>
					))}
				</div>

				<AnimatePresence mode="wait" initial={false}>
					<motion.div
						key={monthKey}
						initial={
							reduceMotion
								? { opacity: 0 }
								: { opacity: 0, x: monthDirection * 8 }
						}
						animate={{ opacity: 1, x: 0 }}
						exit={
							reduceMotion
								? { opacity: 0 }
								: { opacity: 0, x: monthDirection * -8 }
						}
						transition={{ duration: reduceMotion ? 0 : 0.16, ease: EASE }}
						className="grid grid-cols-7 gap-1"
					>
						{calendarDays.map((dateKey, idx) => {
							if (!dateKey) {
								return <div key={`empty-${idx}`} className="h-9" />;
							}
							const available = isDateAvailableForMeeting(
								dateKey,
								todayKey,
								availability,
							);
							const isSelected = dateKey === effectiveDateKey;
							const isToday = dateKey === todayKey;
							const dayNumber = Number(dateKey.slice(-2));

							return (
								<button
									key={dateKey}
									type="button"
									disabled={!available}
									onClick={() => handleSelectDay(dateKey)}
									aria-pressed={isSelected}
									className={cn(
										"paage-mono relative flex h-9 touch-manipulation items-center justify-center rounded-[8px] border text-[12.5px] tabular-nums transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
										!available
											? "cursor-not-allowed border-transparent text-[#c0beb8]"
											: isSelected
												? "z-10 cursor-pointer border-transparent bg-transparent font-semibold text-[#fdfdfc] active:scale-[0.94]"
												: "cursor-pointer border-[#e5e3de] bg-white/75 text-[#1b1b18] active:scale-[0.94] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#b8b7b2] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white",
									)}
								>
									{isSelected ? (
										<motion.span
											layoutId="acceso-day-pill"
											aria-hidden="true"
											transition={
												reduceMotion
													? { duration: 0 }
													: {
															type: "spring",
															stiffness: 520,
															damping: 38,
															mass: 0.7,
														}
											}
											className="pointer-events-none absolute -inset-px rounded-[8px] bg-[#1b1b18] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_-2px_rgba(27,27,24,0.32)]"
										/>
									) : null}
									<span className="relative z-10">{dayNumber}</span>
									{isToday ? (
										<span
											aria-hidden="true"
											className={cn(
												"absolute bottom-1 z-10 h-1 w-1 rounded-full",
												isSelected ? "bg-white" : "bg-[#0081f1]",
											)}
										/>
									) : null}
								</button>
							);
						})}
					</motion.div>
				</AnimatePresence>
			</div>

			<div className="flex flex-col sm:border-l sm:border-[#e7e5e1] sm:pl-7">
				<div className="paage-mono mb-2.5 flex items-center justify-between text-[11px] uppercase tracking-[0.08em] text-[#706f6c]">
					<span>{dict.hourLabel}</span>
					<div className="flex items-center gap-1 text-[10.5px]">
						<button
							type="button"
							onClick={() => setUse24h(false)}
							className={cn(
								"cursor-pointer px-1 py-0.5 transition-colors",
								!use24h
									? "font-semibold text-[#1b1b18]"
									: "text-[#868682] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]",
							)}
						>
							12H
						</button>
						<span className="text-[#d8d8d8]">/</span>
						<button
							type="button"
							onClick={() => setUse24h(true)}
							className={cn(
								"cursor-pointer px-1 py-0.5 transition-colors",
								use24h
									? "font-semibold text-[#1b1b18]"
									: "text-[#868682] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]",
							)}
						>
							24H
						</button>
					</div>
				</div>

				<div className="grid grid-cols-3 gap-2 sm:grid-cols-2">
					{slotsForSelectedDay.map((slot) => {
						const isSelected = value === slot.iso;
						const label = formatHourLabel(slot.hour24, use24h);
						return (
							<button
								key={slot.hour24}
								type="button"
								disabled={slot.disabled}
								onClick={() => onChange(slot.iso)}
								aria-pressed={isSelected}
								className={cn(
									"paage-mono relative h-10 touch-manipulation rounded-[9px] border px-2 text-center text-[12px] tabular-nums transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96]",
									slot.disabled
										? "cursor-not-allowed border-transparent bg-[#f1f0ec]/70 text-[#b8b7b2] line-through"
										: isSelected
											? "z-10 cursor-pointer border-transparent bg-transparent font-semibold text-[#fdfdfc]"
											: "cursor-pointer border-[#e5e3de] bg-white/75 text-[#1b1b18] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#b8b7b2] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white",
								)}
							>
								{isSelected && !slot.disabled ? (
									<motion.span
										layoutId="acceso-hour-pill"
										aria-hidden="true"
										transition={
											reduceMotion
												? { duration: 0 }
												: {
														type: "spring",
														stiffness: 520,
														damping: 38,
														mass: 0.7,
													}
										}
										className="pointer-events-none absolute -inset-px rounded-[9px] bg-[#1b1b18] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_3px_10px_-3px_rgba(27,27,24,0.32)]"
									/>
								) : null}
								<span className="relative z-10">{label}</span>
							</button>
						);
					})}
				</div>
			</div>
		</div>
	);
}

function ProvinceSelect({
	ariaLabel,
	value,
	reduceMotion = false,
	onChange,
}: {
	ariaLabel: string;
	value: string;
	reduceMotion?: boolean;
	onChange: (value: string) => void;
}) {
	return (
		<RadioGroup
			aria-label={ariaLabel}
			value={value || null}
			onValueChange={(next) => next && onChange(next)}
			className="grid w-full grid-cols-2 gap-2"
		>
			{PROVINCES.map((province) => {
				const isSelected = value === province;
				return (
					<div key={province} className="min-w-0">
						<Radio.Root
							value={province}
							data-access-field
							className={cn(
								"relative flex min-h-12 w-full cursor-pointer touch-manipulation items-center rounded-[12px] border px-3.5 text-left text-[15px] font-medium outline-none transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1] sm:px-4",
								isSelected
									? "z-10 border-transparent bg-transparent text-[#fdfdfc]"
									: "border-[#e5e3de] bg-white/75 text-[#1b1b18] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#c8c6bf] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white",
							)}
						>
							{isSelected ? (
								<motion.span
									layoutId="acceso-province-pill"
									aria-hidden="true"
									transition={
										reduceMotion
											? { duration: 0 }
											: {
													type: "spring",
													stiffness: 520,
													damping: 38,
													mass: 0.7,
												}
									}
									className="pointer-events-none absolute -inset-px rounded-[12px] bg-[#1b1b18] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_3px_10px_-3px_rgba(27,27,24,0.34)]"
								/>
							) : null}
							<span className="relative z-10 flex w-full items-center justify-between gap-2">
								<span>{province}</span>
								{isSelected ? (
									<Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
								) : null}
							</span>
						</Radio.Root>
					</div>
				);
			})}
		</RadioGroup>
	);
}

function CountrySelect({
	locale,
	value,
	onChange,
	onUnavailable,
}: {
	locale: Locale;
	value: Country;
	onChange: (value: Country) => void;
	onUnavailable: () => void;
}) {
	const dict = getDictionary(locale).acceso;
	const countries = [
		{ value: "CR" as const, name: dict.countries.cr, Flag: CR, disabled: false },
		{ value: "US" as const, name: dict.countries.us, Flag: US, disabled: true },
	] as const;

	return (
		<RadioGroup
			aria-label={dict.countryLabel}
			value={value}
			onValueChange={(next) => next && onChange(next as Country)}
			className="flex w-full flex-col gap-2.5"
		>
			{countries.map((country) => {
				const Flag = country.Flag;
				const rowClass =
					"relative flex min-h-14 w-full items-center gap-3.5 rounded-[14px] border px-4 text-left outline-none transition-[border-color,background-color,color,transform,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0081f1]";

				if (country.disabled) {
					return (
						<button
							key={country.value}
							type="button"
							onClick={onUnavailable}
							className={cn(
								rowClass,
								"cursor-pointer touch-manipulation border-[#eeeeec] bg-[#f4f3ef]/60 text-[#868682] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#dfddd6] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#f4f3ef]",
							)}
						>
							<Flag
								title={country.name}
								className="h-4 w-6 shrink-0 rounded-[2px] opacity-55"
							/>
							<span className="min-w-0 flex-1 text-[16px] font-medium tracking-[-0.015em]">
								{country.name}
							</span>
							<span className="paage-mono rounded-full border border-[#e7e5e1] bg-white px-2.5 py-0.5 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#706f6c]">
								{dict.countrySoonLabel}
							</span>
						</button>
					);
				}

				const isSelected = value === country.value;
				return (
					<Radio.Root
						key={country.value}
						value={country.value}
						data-access-field
						className={cn(
							rowClass,
							"cursor-pointer touch-manipulation active:scale-[0.99]",
							isSelected
								? "border-[#1b1b18] bg-white text-[#1b1b18] ring-1 ring-[#1b1b18]"
								: "border-[#e5e3de] bg-white/80 text-[#1b1b18] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#c8c6bf] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white",
						)}
					>
						<Flag
							title={country.name}
							className="h-4 w-6 shrink-0 rounded-[2px]"
						/>
						<span className="min-w-0 flex-1 text-[16px] font-medium tracking-[-0.015em]">
							{country.name}
						</span>
						{isSelected ? (
							<span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1b1b18] text-[#fdfdfc]">
								<Check className="h-3 w-3" aria-hidden="true" />
							</span>
						) : null}
					</Radio.Root>
				);
			})}
		</RadioGroup>
	);
}

function InstagramInput({
	id,
	value,
	placeholder,
	onChange,
	invalid = false,
	shaking = false,
	describedBy,
}: {
	id: string;
	value: string;
	placeholder: string;
	onChange: (value: string) => void;
	invalid?: boolean;
	shaking?: boolean;
	describedBy?: string;
}) {
	return (
		<label
			htmlFor={id}
			className={cn(
				"t-input flex h-13 w-full items-center gap-1.5 border-0 border-b-[1.5px] bg-transparent px-0 transition-colors duration-150",
				invalid
					? "is-error border-red-500"
					: "border-[#d6d4cd] focus-within:border-[#1b1b18]",
				shaking && invalid && "is-shaking",
			)}
		>
			<span className="paage-mono select-none text-[20px] text-[#90908c] sm:text-[23px]">
				@
			</span>
			<input
				id={id}
				type="text"
				inputMode="text"
				autoCapitalize="none"
				autoCorrect="off"
				spellCheck={false}
				value={value}
				onChange={(event) =>
					onChange(event.target.value.replace(/^@+/, "").replace(/\s/g, ""))
				}
				placeholder={placeholder}
				name="dj-instagram"
				autoComplete="off"
				data-access-input
				data-1p-ignore
				data-lpignore="true"
				aria-label="Instagram"
				aria-invalid={invalid}
				aria-describedby={describedBy}
				className="h-full min-w-0 flex-1 border-0 bg-transparent px-0 text-[20px] tracking-[-0.015em] text-[#1b1b18] outline-none placeholder:text-[#b0aea7] sm:text-[24px]"
			/>
		</label>
	);
}

function LineInput({
	id,
	value,
	onChange,
	placeholder,
	type = "text",
	inputMode,
	autoComplete,
	ariaLabel,
	invalid = false,
	shaking = false,
	describedBy,
}: {
	id: string;
	value: string;
	onChange: (value: string) => void;
	placeholder: string;
	type?: string;
	inputMode?: "text" | "tel" | "email";
	autoComplete?: string;
	ariaLabel?: string;
	invalid?: boolean;
	shaking?: boolean;
	describedBy?: string;
}) {
	return (
		<input
			id={id}
			type={type}
			inputMode={inputMode}
			value={value}
			onChange={(event) => onChange(event.target.value)}
			placeholder={placeholder}
			autoComplete={autoComplete}
			data-access-input
			aria-label={ariaLabel ?? placeholder}
			aria-invalid={invalid}
			aria-describedby={describedBy}
			className={cn(
				"t-input h-13 w-full border-0 border-b-[1.5px] bg-transparent px-0 text-[20px] tracking-[-0.015em] text-[#1b1b18] placeholder:text-[#b0aea7] outline-none transition-colors duration-150 sm:text-[24px]",
				invalid
					? "is-error border-red-500"
					: "border-[#d6d4cd] focus:border-[#1b1b18]",
				shaking && invalid && "is-shaking",
			)}
		/>
	);
}
