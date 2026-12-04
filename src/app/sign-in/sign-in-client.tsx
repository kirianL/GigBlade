"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import AppLink from "@/components/app-link";
import { GbButton } from "@/components/ui/gb-button";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
	DEFAULT_LOCALE,
	LOCALE_COOKIE,
	LOCALES,
	localizePath,
	type Locale,
} from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";
import { authClient, useSession } from "@/panel/auth-client";
import { GigbladeMark } from "@/panel/GigbladeMark";

const emailRegex = /^[^@]+@[^@]+\.[^@]+$/;

function getSafeNext(raw: string | null): string {
	if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
	return raw;
}

export default function SignInClient({
	locale: propLocale,
	initialLocale,
}: {
	locale?: Locale;
	initialLocale?: Locale;
}) {
	const searchParams = useSearchParams();
	const router = useRouter();
	const pathname = usePathname();
	const id = useId();
	const { data: session, isPending } = useSession();

	const [overrideLocale, setOverrideLocale] = useState<Locale | null>(null);
	const locale: Locale =
		propLocale ?? overrideLocale ?? initialLocale ?? DEFAULT_LOCALE;
	const dict = getDictionary(locale).signIn;

	const [email, setEmail] = useState(() => searchParams.get("email") ?? "");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [errorField, setErrorField] = useState<"email" | "password" | "both" | null>(null);
	const [shaking, setShaking] = useState(false);
	const [loading, setLoading] = useState(false);

	const emailInputRef = useRef<HTMLInputElement>(null);
	const passwordInputRef = useRef<HTMLInputElement>(null);
	const shakeTimerRef = useRef<number | null>(null);

	const emailInvalid = errorField === "email" || errorField === "both";
	const passwordInvalid = errorField === "password" || errorField === "both";
	const defaultPath = getSafeNext(searchParams.get("next"));

	useEffect(() => {
		return () => {
			if (shakeTimerRef.current !== null) {
				window.clearTimeout(shakeTimerRef.current);
			}
		};
	}, []);

	const triggerError = (
		message: string,
		field: "email" | "password" | "both",
	) => {
		setError(message);
		setErrorField(field);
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

		if (field === "password") {
			passwordInputRef.current?.focus();
		} else {
			emailInputRef.current?.focus();
		}
	};

	useEffect(() => {
		if (isPending || !session) return;
		const user = session.user as { role?: string; slug?: string };
		const home =
			user.role === "dj" && user.slug
				? `/studio?dj=${encodeURIComponent(user.slug)}`
				: defaultPath === "/"
					? "/overview"
					: defaultPath;
		router.replace(home);
	}, [defaultPath, isPending, router, session]);

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault();
		if (!email.trim() || !emailRegex.test(email.trim())) {
			triggerError(dict.emailInvalidError, "email");
			return;
		}
		if (!password || password.length < 8) {
			triggerError(dict.passwordInvalidError, "password");
			return;
		}
		setLoading(true);
		setError(null);
		setErrorField(null);
		const { data, error: nextError } = await authClient.signIn.email({
			email: email.trim(),
			password,
		});
		if (nextError || !data) {
			setLoading(false);
			triggerError(nextError?.message || dict.authFailedError, "both");
			return;
		}
		const user = data.user as { role?: string; slug?: string };
		const destination =
			user.role === "dj" && user.slug
				? `/studio?dj=${encodeURIComponent(user.slug)}`
				: defaultPath === "/"
					? "/overview"
					: defaultPath;
		router.replace(destination);
	};

	const homeHref = localizePath(locale, "/");
	const accesoHref = localizePath(locale, "/acceso");
	const termsHref = localizePath(locale, "/terms");
	const privacyHref = localizePath(locale, "/privacy");
	const hasLocalePrefix =
		pathname?.startsWith("/es/") || pathname?.startsWith("/en/");

	const errorId = `${id}-error`;

	return (
		<div className="paage-site relative isolate flex min-h-dvh w-full flex-col justify-between overflow-x-clip bg-[#f9f9f8] text-[#1b1b18]">
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] overflow-hidden"
			>
				<div
					className="absolute left-1/2 top-[-140px] h-[460px] w-[900px] -translate-x-1/2 rounded-full"
					style={{
						background:
							"radial-gradient(ellipse 64% 52% at 50% 34%, rgba(91, 168, 255, 0.22) 0%, rgba(26, 86, 214, 0.07) 46%, rgba(249, 249, 248, 0) 76%)",
					}}
				/>
			</div>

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

					<div className="flex items-center gap-4">
						<div
							role="group"
							aria-label={getDictionary(locale).nav.languageAriaLabel}
							className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.06em]"
						>
							{LOCALES.map((target) => {
								const active = target === locale;
								const switchClass = cn(
									"cursor-pointer touch-manipulation rounded px-1 py-0.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0081f1]",
									active
										? "text-[#1b1b18]"
										: "text-[#8e8d88] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]",
								);

								if (hasLocalePrefix) {
									return (
										<Link
											key={target}
											href={localizePath(target, "/sign-in")}
											onClick={() => {
												try {
													document.cookie = `${LOCALE_COOKIE}=${target}; Path=/; Max-Age=31536000; SameSite=Lax`;
												} catch {}
											}}
											className={switchClass}
										>
											{target.toUpperCase()}
										</Link>
									);
								}

								return (
									<button
										key={target}
										type="button"
										onClick={() => {
											setOverrideLocale(target);
											try {
												document.cookie = `${LOCALE_COOKIE}=${target}; Path=/; Max-Age=31536000; SameSite=Lax`;
											} catch {}
										}}
										className={switchClass}
									>
										{target.toUpperCase()}
									</button>
								);
							})}
						</div>

						<AppLink
							href={homeHref}
							className="hidden items-center rounded-sm text-[13px] font-medium text-[#706f6c] transition-colors duration-150 sm:inline-flex [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0081f1]"
						>
							{dict.backToSite}
						</AppLink>
					</div>
				</div>
			</header>

			<main className="gb-page-enter relative z-10 mx-auto my-auto w-full max-w-[400px] px-5 pt-4 pb-10 sm:px-0">
				<div>
					<h1 className="paage-heading text-[28px] leading-[1.12] font-medium tracking-[-0.03em] text-[#1b1b18] sm:text-[32px]">
						{dict.title}
					</h1>
					<p className="mt-2.5 text-[14.5px] leading-[1.55] text-[#706f6c] text-pretty sm:text-[15px]">
						{dict.subtitle}
					</p>
				</div>

				<form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
					<div className="space-y-1.5">
						<label
							htmlFor={`${id}-email`}
							className={cn(
								"block text-[13px] font-medium transition-colors duration-150",
								emailInvalid ? "text-red-600" : "text-[#1b1b18]",
							)}
						>
							{dict.emailLabel}
						</label>
						<input
							ref={emailInputRef}
							id={`${id}-email`}
							type="email"
							inputMode="email"
							autoComplete="username"
							aria-invalid={emailInvalid}
							aria-describedby={emailInvalid ? errorId : undefined}
							value={email}
							onChange={(e) => {
								setEmail(e.target.value);
								if (error) {
									setError(null);
									setErrorField(null);
								}
							}}
							placeholder={dict.emailPlaceholder}
							className={cn(
								"t-input w-full rounded-none border-0 border-b-[1.5px] bg-transparent px-0 py-2.5 text-[16px] text-[#1b1b18] placeholder:text-[#a6a5a0] transition-colors duration-150 focus:outline-none",
								emailInvalid
									? "is-error border-red-500"
									: "border-[#dedcd5] focus:border-[#1b1b18]",
								shaking && emailInvalid && "is-shaking",
							)}
						/>
					</div>

					<div className="space-y-1.5">
						<label
							htmlFor={`${id}-password`}
							className={cn(
								"block text-[13px] font-medium transition-colors duration-150",
								passwordInvalid ? "text-red-600" : "text-[#1b1b18]",
							)}
						>
							{dict.passwordLabel}
						</label>
						<div
							className={cn(
								"t-input relative",
								passwordInvalid && "is-error",
								shaking && passwordInvalid && "is-shaking",
							)}
						>
							<input
								ref={passwordInputRef}
								id={`${id}-password`}
								type={showPassword ? "text" : "password"}
								autoComplete="current-password"
								aria-invalid={passwordInvalid}
								aria-describedby={passwordInvalid ? errorId : undefined}
								value={password}
								onChange={(e) => {
									setPassword(e.target.value);
									if (error) {
										setError(null);
										setErrorField(null);
									}
								}}
								placeholder="••••••••••••"
								className={cn(
									"w-full rounded-none border-0 border-b-[1.5px] bg-transparent py-2.5 pr-9 pl-0 text-[16px] text-[#1b1b18] placeholder:text-[#a6a5a0] transition-colors duration-150 focus:outline-none",
									passwordInvalid
										? "border-red-500"
										: "border-[#dedcd5] focus:border-[#1b1b18]",
								)}
							/>
							<button
								type="button"
								onClick={() => setShowPassword((prev) => !prev)}
								aria-label={showPassword ? dict.hidePassword : dict.showPassword}
								className="absolute top-1/2 right-0 flex h-8 w-8 -translate-y-1/2 cursor-pointer touch-manipulation items-center justify-center rounded-md text-[#706f6c] transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18] focus-visible:outline-2 focus-visible:outline-[#0081f1]"
							>
								{showPassword ? (
									<EyeOff className="h-4 w-4" aria-hidden="true" />
								) : (
									<Eye className="h-4 w-4" aria-hidden="true" />
								)}
							</button>
						</div>
					</div>

					{error ? (
						<p
							id={errorId}
							role="alert"
							className="access-error-copy text-[13.5px] font-medium text-red-600"
						>
							{error}
						</p>
					) : null}

					<GbButton
						type="submit"
						variant="primary"
						size="lg"
						trailingArrow={!loading}
						disabled={loading}
						className="h-12 w-full justify-center rounded-[12px]"
					>
						{loading ? dict.submitLoading : dict.submitIdle}
					</GbButton>
				</form>

				<p className="mt-5 text-[12.5px] leading-[1.55] text-[#868682]">
					{dict.legalPrefix}{" "}
					<AppLink
						href={termsHref}
						className="text-[#575652] underline decoration-[#d8d8d8] underline-offset-2 transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]"
					>
						{dict.termsLink}
					</AppLink>{" "}
					{dict.legalAnd}{" "}
					<AppLink
						href={privacyHref}
						className="text-[#575652] underline decoration-[#d8d8d8] underline-offset-2 transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]"
					>
						{dict.privacyLink}
					</AppLink>
					.
				</p>

				<div className="mt-7 space-y-2.5 border-t border-[#e7e5e1] pt-5 text-[13px] text-[#706f6c]">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<span>{dict.noAccountPrompt}</span>
						<AppLink
							href={accesoHref}
							className="font-medium text-[#1b1b18] underline decoration-[#d8d8d8] underline-offset-4 transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-[#1b1b18]"
						>
							{dict.createPageLink}
						</AppLink>
					</div>

					<p className="text-[12.5px] text-[#868682]">
						{dict.supportText}{" "}
						<a
							href="mailto:hola@gigblades.com"
							className="font-medium text-[#575652] underline decoration-[#e7e5e1] underline-offset-2 transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]"
						>
							hola@gigblades.com
						</a>
					</p>
				</div>
			</main>

			<div className="pb-[env(safe-area-inset-bottom)] text-center sm:hidden">
				<AppLink
					href={homeHref}
					className="inline-block pb-5 text-[13px] font-medium text-[#706f6c] transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#1b1b18]"
				>
					{dict.backToSite}
				</AppLink>
			</div>
			<div aria-hidden="true" className="hidden h-4 sm:block" />
		</div>
	);
}
