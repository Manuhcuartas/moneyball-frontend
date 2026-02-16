import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/navbar";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Moneyball FBPA",
  description: "Analítica avanzada de baloncesto amateur — FBPA",
  openGraph: {
    title: "Moneyball FBPA",
    description: "Estadísticas avanzadas, mapas de tiro y scouting para la liga FBPA",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>
          <div className="flex min-h-dvh flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-border/40 py-4 text-center text-xs text-muted-foreground">
              Moneyball FBPA © 2026 — Analítica avanzada de baloncesto amateur
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
