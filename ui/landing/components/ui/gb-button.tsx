import type { ComponentPropsWithoutRef, ReactNode } from "react";
import AppLink from "@/components/app-link";
import { cn } from "@/lib/utils";

export type GbButtonVariant = "primary" | "secondary" | "accent";
export type GbButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<GbButtonVariant, string> = {
	primary: "gb-btn-primary",
	secondary: "gb-btn-secondary",
	accent: "gb-btn-accent",
};

const SIZE_CLASSES: Record<GbButtonSize, string> = {
	sm: "h-8 px-3 text-[13px]",
	md: "h-9 px-3.5 text-[14px]",
	lg: "h-10.5 px-4.5 text-[14.5px]",
};

function TrailingChevron() {
	return (
		<span className="t-learn-chevron" aria-hidden="true">
			<svg
				width="15"
				height="15"
				viewBox="0 0 16 16"
				fill="none"
				className="shrink-0"
			>
				<path
					className="t-learn-arm t-learn-arm-top"
					d="M6 4L10 8"
					stroke="currentColor"
					strokeWidth="1.65"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<path
					className="t-learn-arm t-learn-arm-bot"
					d="M10 8L6 12"
					stroke="currentColor"
					strokeWidth="1.65"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</svg>
		</span>
	);
}

type CommonProps = {
	variant?: GbButtonVariant;
	size?: GbButtonSize;
	trailingArrow?: boolean;
	className?: string;
	children: ReactNode;
};

export function GbButton({
	variant = "primary",
	size = "md",
	trailingArrow = false,
	className,
	children,
	type = "button",
	...props
}: CommonProps & ComponentPropsWithoutRef<"button">) {
	return (
		<button
			type={type}
			className={cn(
				"gb-btn",
				trailingArrow && "t-learn",
				VARIANT_CLASSES[variant],
				SIZE_CLASSES[size],
				className,
			)}
			{...props}
		>
			{children}
			{trailingArrow ? <TrailingChevron /> : null}
		</button>
	);
}

export function GbButtonLink({
	variant = "primary",
	size = "md",
	trailingArrow = false,
	className,
	children,
	...props
}: CommonProps & ComponentPropsWithoutRef<typeof AppLink>) {
	return (
		<AppLink
			className={cn(
				"gb-btn",
				trailingArrow && "t-learn",
				VARIANT_CLASSES[variant],
				SIZE_CLASSES[size],
				className,
			)}
			{...props}
		>
			{children}
			{trailingArrow ? <TrailingChevron /> : null}
		</AppLink>
	);
}
