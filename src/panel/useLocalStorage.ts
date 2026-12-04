"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type SetValue<T> = (value: T | ((prev: T) => T)) => void;

export function useLocalStorage<T>(
	key: string,
	initialValue: T,
): [T, SetValue<T>] {
	const initialValueRef = useRef(initialValue);

	useEffect(() => {
		initialValueRef.current = initialValue;
	}, [initialValue]);

	const [storedValue, setStoredValue] = useState<T>(() => {
		try {
			if (typeof window === "undefined") return initialValue;
			const item = window.localStorage.getItem(key);
			return item == null ? initialValue : (JSON.parse(item) as T);
		} catch {
			return initialValue;
		}
	});

	useEffect(() => {
		if (typeof window === "undefined") return;
		try {
			window.localStorage.setItem(key, JSON.stringify(storedValue));
		} catch {
			// Ignore write errors (e.g., private mode / quota exceeded)
		}
	}, [key, storedValue]);

	useEffect(() => {
		if (typeof window === "undefined") return;
		const onStorage = (e: StorageEvent) => {
			if (e.key !== key) return;
			try {
				const newValue =
					e.newValue == null
						? initialValueRef.current
						: (JSON.parse(e.newValue) as T);
				setStoredValue(newValue);
			} catch {
				// Ignore parsing errors
			}
		};
		window.addEventListener("storage", onStorage);
		return () => window.removeEventListener("storage", onStorage);
	}, [key]);

	const setValue = useCallback<SetValue<T>>((value) => {
		setStoredValue((prev) => (value instanceof Function ? value(prev) : value));
	}, []);

	return [storedValue, setValue];
}
