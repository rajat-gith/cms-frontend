"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
	const { resolvedTheme, setTheme } = useTheme();

	return (
		<Button
			type="button"
			variant="ghost"
			size="icon"
			onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
			aria-label="Switch between light and dark mode"
			title="Switch between light and dark mode"
			className="cursor-pointer"
		>
			{/* CSS picks the icon: the theme isn't known while rendering on the server */}
			<Moon className="size-5 dark:hidden" />
			<Sun className="hidden size-5 dark:block" />
		</Button>
	);
}
