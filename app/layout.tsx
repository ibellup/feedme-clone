import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { AuthNav } from "@/features/auth/server";
import { ThemeProvider, ThemeToggle } from "@/features/theme";
import { cn } from "@/lib/utils";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Feedme — URL을 Markdown으로",
  description: "웹 페이지 본문을 Markdown으로 추출해 ChatGPT·Claude로 넘겨요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes sets the theme class on <html> before hydration.
    <html
      lang="ko"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable)}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <div className="mx-auto w-full max-w-240 px-4 pt-3 pb-10">
            <header className="flex items-center justify-between pt-2 pb-5">
              <Link href="/" className="flex items-center gap-2 font-semibold">
                <span
                  aria-hidden="true"
                  className="grid size-7 place-items-center rounded-md bg-primary font-mono text-[13px] text-primary-foreground"
                >
                  M↓
                </span>
                Feedme
              </Link>
              <nav className="flex items-center gap-1">
                <AuthNav />
                <ThemeToggle />
              </nav>
            </header>
            {children}
          </div>
          <Toaster position="bottom-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
