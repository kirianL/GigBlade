export function GigbladeMark({
	size = 20,
	boxed = false,
	className,
}: {
	size?: number;
	boxed?: boolean;
	className?: string;
}) {
	if (boxed) {
		return (
			<svg
				width={size}
				height={size}
				viewBox="0 0 28 28"
				fill="none"
				aria-hidden
				className={className}
			>
				<rect width="28" height="28" rx="6" fill="currentColor" />
				<path
					d="M8 8H12V12H8V8ZM16 8H20V12H16V8ZM8 16H12V20H8V16ZM16 16H20V20H16V16Z"
					fill="var(--canvas, #fff)"
				/>
			</svg>
		);
	}

	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 28 28"
			fill="none"
			aria-hidden
			className={className}
		>
			<path
				d="M8 8H12V12H8V8ZM16 8H20V12H16V8ZM8 16H12V20H8V16ZM16 16H20V20H16V16Z"
				fill="currentColor"
			/>
		</svg>
	);
}
