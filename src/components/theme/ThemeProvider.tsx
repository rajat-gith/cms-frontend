"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/** Follows the device setting until the user picks a theme, then remembers it. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
	return (
		<NextThemesProvider
			attribute="class"
			defaultTheme="system"
			enableSystem
			disableTransitionOnChange
		>
			{children}
		</NextThemesProvider>
	);
}
