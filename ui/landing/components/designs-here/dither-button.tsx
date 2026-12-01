import type { ComponentPropsWithoutRef, ReactNode } from "react";
import AppLink from "@/components/app-link";
import { cn } from "@/lib/utils";
import "./dither-button.css";

const arrowIcon = (
	<svg
		viewBox="0 0 16 16"
		width="14"
		height="14"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.6"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
	>
		<path d="M3 8h9.500M8.500 4l4 4-4 4" />
	</svg>
);

type DitherVariantProps = {
	quiet?: boolean;
	arrow?: boolean;
	className?: string;
	children: ReactNode;
};

export function DitherButton({
	children,
	quiet = false,
	arrow = true,
	className,
	type = "button",
	...props
}: DitherVariantProps & ComponentPropsWithoutRef<"button">) {
	return (
		<button
			className={cn("dh-dbutton", className)}
			type={type}
			data-quiet={quiet ? "" : undefined}
			{...props}
		>
			{children}
			{arrow && arrowIcon}
		</button>
	);
}

export function DitherButtonLink({
	children,
	quiet = false,
	arrow = true,
	className,
	...props
}: DitherVariantProps & ComponentPropsWithoutRef<typeof AppLink>) {
	return (
		<AppLink
			className={cn("dh-dbutton", className)}
			data-quiet={quiet ? "" : undefined}
			{...props}
		>
			{children}
			{arrow && arrowIcon}
		</AppLink>
	);
}
