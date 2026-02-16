"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { getLeaderboards } from "@/lib/api";
import type { PlayerStats } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatStat, displayPct, percentileColor } from "@/lib/utils";

const CATEGORIES = [
    { key: "GmSc", label: "Game Score", icon: "🏆", format: formatStat },
    { key: "PPP", label: "Puntos/Partido", icon: "🎯", format: formatStat },
    { key: "RPP", label: "Rebotes/Partido", icon: "📏", format: formatStat },
    { key: "APP", label: "Asistencias/Partido", icon: "🤝", format: formatStat },
    { key: "ts_pct", label: "True Shooting %", icon: "🔥", format: displayPct },
    { key: "usg_pct", label: "Uso (USG%)", icon: "⚡", format: displayPct },
    { key: "efg_pct", label: "eFG%", icon: "📊", format: displayPct },
];

// Map category keys to the field names in PlayerStats
const FIELD_MAP: Record<string, keyof PlayerStats> = {
    GmSc: "GmSc",
    PPP: "PPP",
    RPP: "RPP",
    APP: "APP",
    ts_pct: "TS_pct",
    usg_pct: "USG_pct",
    efg_pct: "eFG_pct",
};

export default function LeaderboardsPage() {
    const [activeCategory, setActiveCategory] = useState("GmSc");

    const activeMeta = CATEGORIES.find((c) => c.key === activeCategory) ?? CATEGORIES[0];

    const { data, isLoading } = useQuery({
        queryKey: ["leaderboards", activeCategory],
        queryFn: () =>
            getLeaderboards({
                category: activeCategory,
                limit: 15,
                minGames: 3,
                minMinutes: 10,
            }),
    });

    const fieldKey = FIELD_MAP[activeCategory] ?? "GmSc";

    return (
        <main className="container mx-auto px-4 py-8 max-w-5xl">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h1 className="text-3xl font-bold mb-2">📊 Líderes Estadísticos</h1>
                <p className="text-muted-foreground mb-8">
                    Los mejores jugadores por categoría estadística
                </p>
            </motion.div>

            {/* Category Tabs */}
            <div className="flex flex-wrap gap-2 mb-8">
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat.key}
                        onClick={() => setActiveCategory(cat.key)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${activeCategory === cat.key
                            ? "bg-primary text-primary-foreground shadow-lg"
                            : "bg-muted hover:bg-muted/80 text-foreground"
                            }`}
                    >
                        {cat.icon} {cat.label}
                    </button>
                ))}
            </div>

            {/* Leaderboard */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeCategory}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                >
                    {isLoading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 10 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="h-16 bg-muted/50 rounded-xl animate-pulse"
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {data?.leaders.map((player: PlayerStats, index: number) => {
                                const value = Number(player[fieldKey]) || 0;
                                const maxVal =
                                    data.leaders.length > 0
                                        ? Number(data.leaders[0][fieldKey]) || 1
                                        : 1;
                                const barWidth = Math.max((value / maxVal) * 100, 5);

                                return (
                                    <motion.div
                                        key={player.Jugador}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.04 }}
                                    >
                                        <Link
                                            href={`/players/${encodeURIComponent(player.Jugador)}`}
                                        >
                                            <Card className="hover:shadow-lg transition-all duration-200 hover:ring-1 hover:ring-primary/30 overflow-hidden">
                                                <CardContent className="p-0 relative">
                                                    {/* Animated bar */}
                                                    <motion.div
                                                        className="absolute inset-y-0 left-0 rounded-l-xl"
                                                        style={{
                                                            backgroundColor:
                                                                index === 0
                                                                    ? "hsl(48, 96%, 53%)"
                                                                    : index === 1
                                                                        ? "hsl(0, 0%, 75%)"
                                                                        : index === 2
                                                                            ? "hsl(30, 60%, 50%)"
                                                                            : percentileColor(
                                                                                1 - index / data.leaders.length
                                                                            ),
                                                            opacity: 0.12,
                                                        }}
                                                        initial={{ width: 0 }}
                                                        animate={{
                                                            width: `${barWidth}%`,
                                                        }}
                                                        transition={{
                                                            duration: 0.6,
                                                            delay: index * 0.04,
                                                            ease: "easeOut",
                                                        }}
                                                    />

                                                    <div className="relative flex items-center gap-4 p-4">
                                                        {/* Rank */}
                                                        <div
                                                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${index === 0
                                                                ? "bg-yellow-500/20 text-yellow-500"
                                                                : index === 1
                                                                    ? "bg-gray-400/20 text-gray-400"
                                                                    : index === 2
                                                                        ? "bg-amber-600/20 text-amber-600"
                                                                        : "bg-muted text-muted-foreground"
                                                                }`}
                                                        >
                                                            {index + 1}
                                                        </div>

                                                        {/* Player Info */}
                                                        <div className="flex-1 min-w-0">
                                                            <p className="font-semibold truncate">
                                                                {player.Jugador}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {player.Equipo} •{" "}
                                                                {player.Rol_Tactical}
                                                            </p>
                                                        </div>

                                                        {/* Value */}
                                                        <div className="text-right">
                                                            <p className="text-xl font-bold">
                                                                {activeMeta.format(value)}
                                                            </p>
                                                            <Badge
                                                                variant="secondary"
                                                                className="text-[10px]"
                                                            >
                                                                {player.PJ} PJ
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </Link>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </main>
    );
}
