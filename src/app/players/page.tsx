"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { getSeasonStats } from "@/lib/api";
import { FilterBar } from "@/components/layout/filter-bar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";

function PlayersListContent() {
    const searchParams = useSearchParams();
    const [search, setSearch] = useState("");
    const minGames = Number(searchParams.get("minGames") ?? 3);
    const minMinutes = Number(searchParams.get("minMinutes") ?? 15);
    const team = searchParams.get("team") || undefined;
    const position = searchParams.get("position") || undefined;

    const { data, isLoading } = useQuery({
        queryKey: ["season", minGames, minMinutes, team],
        queryFn: () => getSeasonStats({ minGames, minMinutes, team }),
    });

    if (isLoading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
        );
    }

    let players = data?.data ?? [];

    // Client-side filters
    if (position) {
        players = players.filter((p) => p.Rol_Tactical === position);
    }
    if (search) {
        const q = search.toLowerCase();
        players = players.filter(
            (p) =>
                p.Jugador.toLowerCase().includes(q) ||
                p.Equipo.toLowerCase().includes(q)
        );
    }

    const teams = [...new Set(data?.data.map((p) => p.Equipo) ?? [])].sort();
    const positions = [...new Set(data?.data.map((p) => p.Rol_Tactical) ?? [])].sort();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">👤 Jugadores</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Explora los perfiles de todos los jugadores de la liga
                </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <Input
                    placeholder="Buscar jugador o equipo…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="h-9 w-full sm:max-w-xs"
                />
                <FilterBar teams={teams} positions={positions} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {players.map((player, i) => (
                    <motion.div
                        key={`${player.Jugador}-${player.Equipo}`}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: Math.min(i * 0.03, 0.5) }}
                    >
                        <Link href={`/players/${encodeURIComponent(player.Jugador)}`}>
                            <Card className="border-border/50 transition-all hover:shadow-lg hover:border-primary/30 cursor-pointer group">
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                                {player.Jugador}
                                            </p>
                                            <p className="text-sm text-muted-foreground">{player.Equipo}</p>
                                        </div>
                                        <div className="flex gap-1.5">
                                            <Badge variant="secondary" className="text-xs">{player.Rol_Tactical}</Badge>
                                        </div>
                                    </div>

                                    <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                                        <div>
                                            <p className="text-lg font-bold tabular-nums">{player.GmSc.toFixed(1)}</p>
                                            <p className="text-xs text-muted-foreground">GmSc</p>
                                        </div>
                                        <div>
                                            <p className="text-lg font-bold tabular-nums">{player.PPP.toFixed(1)}</p>
                                            <p className="text-xs text-muted-foreground">PPP</p>
                                        </div>
                                        <div>
                                            <p className="text-lg font-bold tabular-nums">{player.RPP.toFixed(1)}</p>
                                            <p className="text-xs text-muted-foreground">RPP</p>
                                        </div>
                                        <div>
                                            <p className="text-lg font-bold tabular-nums">{player.APP.toFixed(1)}</p>
                                            <p className="text-xs text-muted-foreground">APP</p>
                                        </div>
                                    </div>

                                    <div className="mt-2">
                                        <Badge variant="outline" className="text-xs font-normal">
                                            {player.Rol_Tactical}
                                        </Badge>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    </motion.div>
                ))}
            </div>

            {players.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">
                    No se encontraron jugadores con los filtros actuales
                </div>
            )}
        </div>
    );
}

export default function PlayersPage() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
            <Suspense
                fallback={
                    <div className="flex h-[60vh] items-center justify-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    </div>
                }
            >
                <PlayersListContent />
            </Suspense>
        </div>
    );
}
