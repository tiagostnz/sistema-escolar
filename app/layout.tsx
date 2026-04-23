import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import ThemeProvider from "@/components/providers/ThemeProvider";
import ThemeToggle from "@/components/ui/ThemeToggle";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sistema Escolar",
  description: "Sistema de login e notas",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <div className="flex-1 flex flex-col">{children}</div>
          <footer className="flex items-center justify-between gap-4 border-t border-zinc-200 px-6 py-3 text-sm text-zinc-500 dark:border-zinc-800">
            <span>Essa página é protegida por direitos legais do Tiago</span>
            <ThemeToggle />
          </footer>
          <Toaster
            richColors
            closeButton
            position="top-right"
            theme="system"
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
