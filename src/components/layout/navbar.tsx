"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/components/providers";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const NAV_ITEMS = [
    { href: "/", label: "Liga", icon: "🏆" },
    { href: "/games", label: "Partidos", icon: "📅" },
    { href: "/players", label: "Jugadores", icon: "👤" },
    { href: "/standings", label: "Clasificación", icon: "📈" },
    { href: "/teams", label: "Equipos", icon: "🏀" },
    { href: "/leaderboards", label: "Líderes", icon: "📊" },
    { href: "/compare", label: "Comparar", icon: "⚔️" },
];

export function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { theme, toggleTheme } = useTheme();

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
    };

    return (
        <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
            <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
                    <span className="text-xl">🏀</span>
                    <span className="hidden sm:inline bg-gradient-to-r from-orange-400 to-amber-500 bg-clip-text text-transparent">
                        Moneyball FBPA
                    </span>
                    <span className="sm:hidden bg-gradient-to-r from-orange-400 to-amber-500 bg-clip-text text-transparent">
                        FBPA
                    </span>
                </Link>

                {/* Navigation */}
                <nav className="flex items-center gap-1">
                    {NAV_ITEMS.map((item) => {
                        const isActive =
                            item.href === "/"
                                ? pathname === "/"
                                : pathname.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                                    isActive
                                        ? "text-foreground"
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <span className="text-base">{item.icon}</span>
                                <span className="hidden sm:inline">{item.label}</span>
                                {isActive && (
                                    <motion.div
                                        layoutId="nav-pill"
                                        className="absolute inset-0 rounded-lg bg-accent"
                                        style={{ zIndex: -1 }}
                                        transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                                    />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Actions */}
                <div className="flex items-center gap-1">
                    <button
                        onClick={toggleTheme}
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:text-foreground hover:bg-accent"
                        aria-label="Cambiar tema"
                    >
                        {theme === "dark" ? "☀️" : "🌙"}
                    </button>
                    <button
                        onClick={handleLogout}
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:text-red-500 hover:bg-accent"
                        aria-label="Cerrar sesión"
                        title="Cerrar sesión"
                    >
                        🚪
                    </button>
                </div>
            </div>
        </header>
    );
}
