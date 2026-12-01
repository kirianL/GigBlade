import type { ComponentPropsWithoutRef, ReactNode } from "react";
import AppLink from "@/components/app-link";
import { cn } from "@/lib/utils";
import "./rim-button.css";

const arrow = (
	<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
		<path
			d="M4 12H20M14 18L20 12L14 6"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

type RimVariantProps = {
	white?: boolean;
	withArrow?: boolean;
	className?: string;
	children: ReactNode;
};

export function RimButton({
	white = false,
	withArrow = false,
	className,
	children,
	type = "button",
	...rest
}: RimVariantProps & ComponentPropsWithoutRef<"button">) {
	return (
		<button
			className={cn(
				"dh-rim-button",
				white && "dh-rim-button--white",
				className,
			)}
			type={type}
			{...rest}
		>
			{children}
			{withArrow && arrow}
		</button>
	);
}

export function RimButtonLink({
	white = false,
	withArrow = false,
	className,
	children,
	...rest
}: RimVariantProps & ComponentPropsWithoutRef<typeof AppLink>) {
	return (
		<AppLink
			className={cn(
				"dh-rim-button",
				white && "dh-rim-button--white",
				className,
			)}
			{...rest}
		>
			{children}
			{withArrow && arrow}
		</AppLink>
	);
}
