import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import "./grid-beams.css";

export function GridBeamsBackdrop({ className }: { className?: string }) {
	return (
		<div className={cn("dh-beams-art", className)} aria-hidden="true">
			<i />
			<i />
			<i />
			<i />
			<i />
			<i />
			<i />
			<i />
		</div>
	);
}

export function GridBeams({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<section className={cn("dh-beams", className)}>
			<GridBeamsBackdrop />
			<div className="dh-beams-content">{children}</div>
		</section>
	);
}
