"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/** Follows the system theme on first visit and remembers the user's choice. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}
