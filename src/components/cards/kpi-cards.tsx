"use client";

import type { PlayerStats } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";

interface KpiCardsProps {
    players: PlayerStats[];
}

interface KpiItem {
    icon: string;
    label: string;
    playerName: string;
    value: string;
    sublabel: string;
}

export function KpiCards({ players }: KpiCardsProps) {
    if (players.length === 0) return null;

    const topScorer = players.reduce((a, b) => (a.PPP > b.PPP ? a : b));
    const topRebounder = players.reduce((a, b) => (a.RPP > b.RPP ? a : b));
    const topAssist = players.reduce((a, b) => (a.APP > b.APP ? a : b));
    const topMvp = players.reduce((a, b) => (a.GmSc > b.GmSc ? a : b));

    const kpis: KpiItem[] = [
        {
            icon: "🔥",
            label: "Máximo Anotador",
            playerName: topScorer.Jugador,
            value: topScorer.PPP.toFixed(1),
            sublabel: "PPP",
        },
        {
            icon: "💪",
            label: "Máximo Reboteador",
            playerName: topRebounder.Jugador,
            value: topRebounder.RPP.toFixed(1),
            sublabel: "RPP",
        },
        {
            icon: "🎯",
            label: "Mejor Pasador",
            playerName: topAssist.Jugador,
            value: topAssist.APP.toFixed(1),
            sublabel: "APP",
        },
        {
            icon: "🏆",
            label: "MVP (GmSc)",
            playerName: topMvp.Jugador,
            value: topMvp.GmSc.toFixed(1),
            sublabel: "Game Score",
        },
    ];

    return (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {kpis.map((kpi) => (
                <Card
                    key={kpi.label}
                    className="border-border/50 bg-gradient-to-br from-card to-card/80 transition-shadow hover:shadow-lg"
                >
                    <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                            <span className="text-2xl">{kpi.icon}</span>
                            <span className="text-xs text-muted-foreground">{kpi.sublabel}</span>
                        </div>
                        <p className="mt-2 text-2xl font-bold tracking-tight">{kpi.value}</p>
                        <p className="mt-0.5 text-sm font-medium truncate">{kpi.playerName}</p>
                        <p className="text-xs text-muted-foreground">{kpi.label}</p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
