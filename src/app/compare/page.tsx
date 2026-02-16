"use client";

import { useQuery } from "@tanstack/react-query";
import { Suspense, useState } from "react";
import { motion } from "framer-motion";
import { getSeasonStats } from "@/lib/api";
import { RadarPlayerChart } from "@/components/charts/radar-chart";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { PlayerStats } from "@/lib/types";

function CompareContent() {
    const [selectedNames, setSelectedNames] = useState<string[]>([]);

    const { data, isLoading } = useQuery({
        queryKey: ["season", 1, 5],
        queryFn: () => getSeasonStats({ minGames: 1, minMinutes: 5 }),
    });

    if (isLoading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
        );
    }

    const allPlayers = data?.data ?? [];
    const playerNames = allPlayers.map((p) => p.Jugador).sort();
    const selectedPlayers = selectedNames
        .map((name) => allPlayers.find((p) => p.Jugador === name))
        .filter(Boolean) as PlayerStats[];

    const handleSelect = (slot: number, name: string) => {
        const updated = [...selectedNames];
        updated[slot] = name;
        setSelectedNames(updated);
    };

    const statKeys: { key: keyof PlayerStats; label: string; format: (v: number) => string }[] = [
        { key: "GmSc", label: "Game Score", format: (v) => v.toFixed(1) },
        { key: "PPP", label: "Puntos/Partido", format: (v) => v.toFixed(1) },
        { key: "RPP", label: "Rebotes/Partido", format: (v) => v.toFixed(1) },
        { key: "APP", label: "Asistencias/Partido", format: (v) => v.toFixed(1) },
        { key: "TS_pct", label: "True Shooting %", format: (v) => `${v.toFixed(1)}%` },
        { key: "eFG_pct", label: "eFG%", format: (v) => `${v.toFixed(1)}%` },
        { key: "USG_pct", label: "Usage %", format: (v) => `${v.toFixed(1)}%` },
        { key: "MPP", label: "Minutos/Partido", format: (v) => v.toFixed(1) },
        { key: "PJ", label: "Partidos Jugados", format: (v) => String(v) },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    ⚔️ Comparar Jugadores
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Selecciona hasta 3 jugadores para comparar sus estadísticas
                </p>
            </div>

            {/* Player selectors */}
            <div className="flex flex-wrap gap-3">
                {[0, 1, 2].map((slot) => (
                    <Select
                        key={slot}
                        value={selectedNames[slot] ?? ""}
                        onValueChange={(v) => handleSelect(slot, v)}
                    >
                        <SelectTrigger className="w-[200px] h-9">
                            <SelectValue placeholder={`Jugador ${slot + 1}`} />
                        </SelectTrigger>
                        <SelectContent>
                            {playerNames.map((name) => (
                                <SelectItem key={name} value={name}>
                                    {name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                ))}
            </div>

            {selectedPlayers.length === 0 && (
                <div className="py-16 text-center text-muted-foreground">
                    <p className="text-lg">Selecciona jugadores para empezar a comparar</p>
                </div>
            )}

            {selectedPlayers.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                >
                    {/* Radar charts side by side */}
                    <div className={`grid gap-4 ${selectedPlayers.length === 1
                        ? "grid-cols-1 max-w-md"
                        : selectedPlayers.length === 2
                            ? "grid-cols-1 sm:grid-cols-2"
                            : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                        }`}>
                        {selectedPlayers.map((player) => (
                            <Card key={player.Jugador} className="border-border/50">
                                <CardContent className="p-4">
                                    <div className="mb-2 flex items-center justify-between">
                                        <div>
                                            <p className="font-semibold">{player.Jugador}</p>
                                            <p className="text-xs text-muted-foreground">{player.Equipo}</p>
                                        </div>
                                        <Badge variant="secondary" className="text-xs">
                                            {player.Rol_Tactical}
                                        </Badge>
                                    </div>
                                    <RadarPlayerChart player={player} />
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* Stats comparison table */}
                    <Card className="border-border/50 overflow-hidden">
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-border/50 bg-muted/30">
                                            <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                                Estadística
                                            </th>
                                            {selectedPlayers.map((p) => (
                                                <th
                                                    key={p.Jugador}
                                                    className="px-4 py-3 text-center font-medium"
                                                >
                                                    {p.Jugador}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {statKeys.map((stat) => {
                                            const values = selectedPlayers.map(
                                                (p) => p[stat.key] as number
                                            );
                                            const maxVal = Math.max(...values);

                                            return (
                                                <tr
                                                    key={stat.key}
                                                    className="border-b border-border/30 last:border-0"
                                                >
                                                    <td className="px-4 py-2.5 text-muted-foreground">
                                                        {stat.label}
                                                    </td>
                                                    {selectedPlayers.map((p, i) => {
                                                        const val = p[stat.key] as number;
                                                        const isBest =
                                                            values.length > 1 && val === maxVal;
                                                        return (
                                                            <td
                                                                key={p.Jugador}
                                                                className={`px-4 py-2.5 text-center tabular-nums ${isBest ? "font-bold text-green-500" : ""
                                                                    }`}
                                                            >
                                                                {stat.format(val)}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            )}
        </div>
    );
}

export default function ComparePage() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
            <Suspense
                fallback={
                    <div className="flex h-[60vh] items-center justify-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    </div>
                }
            >
                <CompareContent />
            </Suspense>
        </div>
    );
}
