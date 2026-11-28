export function GigbladeMark({
	size = 20,
	className,
}: {
	size?: number;
	boxed?: boolean;
	className?: string;
}) {
	return (
		// eslint-disable-next-line @next/next/no-img-element
		<img
			src="/favicon/favicon-192x192.png"
			alt=""
			width={size}
			height={size}
			aria-hidden
			className={className ? `object-contain ${className}` : "object-contain"}
		/>
	);
}
