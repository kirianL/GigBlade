import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
	title: "Entrar",
	robots: { index: false, follow: false },
};

export default function LoginPage() {
	redirect("/sign-in");
}
