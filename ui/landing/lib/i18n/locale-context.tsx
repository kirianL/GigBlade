"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { DEFAULT_LOCALE, LOCALE_COOKIE, type Locale } from "./locales";

type LocaleContextValue = {
	locale: Locale;
};

const LocaleContext = createContext<LocaleContextValue>({
	locale: DEFAULT_LOCALE,
});

export function useLocale(): Locale {
	return useContext(LocaleContext).locale;
}

export function LocaleProvider({
	locale,
	children,
}: {
	locale: Locale;
	children: ReactNode;
}) {
	useEffect(() => {
		document.documentElement.lang = locale;
		try {
			document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
		} catch {}
	}, [locale]);

	return (
		<LocaleContext.Provider value={{ locale }}>
			<div lang={locale} className="contents">
				{children}
			</div>
		</LocaleContext.Provider>
	);
}
