"use client";

import { cn } from "@/lib/utils";
import "./toggle.css";

type ToggleProps = {
	checked: boolean;
	onChange: (checked: boolean) => void;
	label: string;
	className?: string;
};

export function Toggle({ checked, onChange, label, className }: ToggleProps) {
	return (
		<button
			className={cn("dh-toggle", className)}
			type="button"
			role="switch"
			aria-checked={checked}
			aria-label={label}
			onClick={() => onChange(!checked)}
		>
			<span aria-hidden="true" />
		</button>
	);
}
