"use client";

import { useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import "./segmented-control.css";

export type SegmentedOption<T extends string> =
	| T
	| {
			value: T;
			label: string;
	  };

type SegmentedControlProps<T extends string> = {
	options: readonly SegmentedOption<T>[];
	value: T;
	onChange: (value: T) => void;
	label: string;
	className?: string;
};

export function SegmentedControl<T extends string>({
	options,
	value,
	onChange,
	label,
	className,
}: SegmentedControlProps<T>) {
	const group = useRef<HTMLDivElement>(null);
	const first = useRef(true);

	useLayoutEffect(() => {
		const element = group.current;
		if (!element) return;

		const place = (animate: boolean) => {
			const picked = element.querySelector<HTMLElement>('[aria-checked="true"]');
			if (!picked) return;
			element.toggleAttribute("data-still", !animate);
			element.style.setProperty("--dh-seg-left", `${picked.offsetLeft}px`);
			element.style.setProperty("--dh-seg-width", `${picked.offsetWidth}px`);
			element.setAttribute("data-ready", "");
		};

		place(!first.current);
		first.current = false;

		const watcher = new ResizeObserver(() => place(false));
		watcher.observe(element);
		return () => watcher.disconnect();
	}, [value]);

	return (
		<div
			className={cn("dh-seg", className)}
			role="radiogroup"
			aria-label={label}
			ref={group}
		>
			{options.map((option) => {
				const optionValue = typeof option === "string" ? option : option.value;
				const optionLabel = typeof option === "string" ? option : option.label;
				return (
					<button
						key={optionValue}
						type="button"
						role="radio"
						aria-checked={optionValue === value}
						onClick={() => onChange(optionValue)}
					>
						{optionLabel}
					</button>
				);
			})}
		</div>
	);
}
