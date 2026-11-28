"use client";

export function BootScreen({ fullPage = true }: { fullPage?: boolean }) {
	if (!fullPage) {
		return <div className="flex flex-1" aria-hidden />;
	}

	return (
		<div
			aria-hidden
			className="flex min-h-dvh w-full overflow-x-hidden bg-white text-grayscale-12 xl:h-dvh xl:overflow-hidden xl:bg-[#ECEBE7] dark:bg-[#181817] dark:xl:bg-[#090908]"
		>
			<div className="hidden xl:block xl:w-64 2xl:w-72 shrink-0" />
			<div className="flex flex-1 flex-col xl:pt-12">
				<div className="flex flex-1 flex-col bg-white xl:rounded-tl-[20px] xl:border-l xl:border-t xl:border-[#DAD8D2] dark:bg-[#181817] dark:xl:border-white/[0.1]" />
			</div>
		</div>
	);
}
