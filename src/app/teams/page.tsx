"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { getTeams, getTeamRoster } from "@/lib/api";
import type { TeamSummary, PlayerStats } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatStat, displayPct, getLogoUrl } from "@/lib/utils";

export default function TeamsPage() {
    const [selectedTeam, setSelectedTeam] = useState<string | null>(null);

    const { data: teams, isLoading: loadingTeams } = useQuery({
        queryKey: ["teams"],
        queryFn: getTeams,
    });

    const { data: rosterData, isLoading: loadingRoster } = useQuery({
        queryKey: ["roster", selectedTeam],
        queryFn: () => getTeamRoster(selectedTeam!),
        enabled: !!selectedTeam,
    });

    return (
        <main className="container mx-auto px-4 py-8 max-w-7xl">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h1 className="text-3xl font-bold mb-2">🏀 Equipos</h1>
                <p className="text-muted-foreground mb-8">
                    Selecciona un equipo para ver la plantilla con estadísticas avanzadas
                </p>
            </motion.div>

            {/* Team Grid */}
            {loadingTeams ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="h-24 bg-muted/50 rounded-xl animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-10">
                    {teams?.map((team: TeamSummary, i: number) => (
                        <motion.div
                            key={team.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.03 }}
                        >
                            <Card
                                className={`cursor-pointer transition-all duration-200 hover:ring-2 hover:ring-primary/50 hover:shadow-lg ${selectedTeam === team.name
                                    ? "ring-2 ring-primary bg-primary/5"
                                    : ""
                                    }`}
                                onClick={() =>
                                    setSelectedTeam(
                                        selectedTeam === team.name ? null : team.name
                                    )
                                }
                            >
                                <CardContent className="p-4 text-center">
                                    <div className="flex justify-center mb-2">
                                        {getLogoUrl(team.logo_url) ? (
                                            <img
                                                src={getLogoUrl(team.logo_url)}
                                                alt={team.name}
                                                className="h-12 w-12 object-contain"
                                                onError={(e) => {
                                                    e.currentTarget.style.display = 'none';
                                                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                                }}
                                            />
                                        ) : null}
                                        <div className={`h-12 w-12 bg-muted rounded-full flex items-center justify-center text-xs font-bold text-muted-foreground/50 ${getLogoUrl(team.logo_url) ? 'hidden' : ''}`}>
                                            {team.name.substring(0, 2)}
                                        </div>
                                    </div>
                                    <p className="font-semibold text-sm leading-tight mb-1 line-clamp-2" title={team.name}>
                                        {team.name}
                                    </p>
                                    <Badge variant="secondary" className="text-xs">
                                        {team.player_count} jugadores
                                    </Badge>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Team Roster */}
            <AnimatePresence mode="wait">
                {selectedTeam && (
                    <motion.div
                        key={selectedTeam}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div className="flex items-center gap-4 mb-6">
                            {getLogoUrl(teams?.find(t => t.name === selectedTeam)?.logo_url) ? (
                                <img
                                    src={getLogoUrl(teams!.find(t => t.name === selectedTeam)!.logo_url)}
                                    alt={selectedTeam}
                                    className="h-16 w-16 object-contain"
                                    onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                        e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                    }}
                                />
                            ) : null}
                            <div className={`h-16 w-16 bg-muted rounded-full flex items-center justify-center text-xl font-bold text-muted-foreground/50 ${getLogoUrl(teams?.find(t => t.name === selectedTeam)?.logo_url) ? 'hidden' : ''}`}>
                                {selectedTeam.substring(0, 2)}
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold">{selectedTeam}</h2>
                                <p className="text-sm text-muted-foreground">
                                    {rosterData?.total_players ?? "..."} jugadores
                                </p>
                            </div>
                        </div>

                        {loadingRoster ? (
                            <div className="space-y-3">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <div key={i} className="h-16 bg-muted/50 rounded-lg animate-pulse" />
                                ))}
                            </div>
                        ) : (
                            <>
                                {/* Team Averages */}
                                {rosterData && rosterData.roster.length > 0 && (
                                    <TeamAverages roster={rosterData.roster} />
                                )}

                                {/* Player Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                                    {rosterData?.roster.map((player: PlayerStats, i: number) => (
                                        <motion.div
                                            key={player.Jugador}
                                            initial={{ opacity: 0, y: 15 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.05 }}
                                        >
                                            <Link href={`/players/${encodeURIComponent(player.Jugador)}`}>
                                                <Card className="hover:shadow-lg transition-all duration-200 hover:ring-1 hover:ring-primary/30">
                                                    <CardHeader className="pb-2">
                                                        <CardTitle className="text-base flex items-center justify-between">
                                                            <span>{player.Jugador}</span>
                                                            <Badge variant="outline" className="text-xs">
                                                                {player.Rol_Tactical}
                                                            </Badge>
                                                        </CardTitle>
                                                        <p className="text-xs text-muted-foreground">
                                                            {player.Rol_Tactical} • {player.PJ} partidos •{" "}
                                                            {player.MPP} min/partido
                                                        </p>
                                                    </CardHeader>
                                                    <CardContent>
                                                        <div className="grid grid-cols-4 gap-2 text-center">
                                                            <StatCell label="GmSc" value={formatStat(player.GmSc)} />
                                                            <StatCell label="PPP" value={formatStat(player.PPP)} />
                                                            <StatCell label="RPP" value={formatStat(player.RPP)} />
                                                            <StatCell label="APP" value={formatStat(player.APP)} />
                                                        </div>
                                                        <div className="grid grid-cols-3 gap-2 text-center mt-2 pt-2 border-t border-border/50">
                                                            <StatCell
                                                                label="TS%"
                                                                value={displayPct(player.TS_pct)}
                                                            />
                                                            <StatCell
                                                                label="USG%"
                                                                value={displayPct(player.USG_pct)}
                                                            />
                                                            <StatCell
                                                                label="eFG%"
                                                                value={displayPct(player.eFG_pct)}
                                                            />
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </Link>
                                        </motion.div>
                                    ))}
                                </div>
                            </>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </main>
    );
}

function StatCell({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="font-semibold text-sm">{value}</p>
        </div>
    );
}

function TeamAverages({ roster }: { roster: PlayerStats[] }) {
    const avg = (key: keyof PlayerStats) => {
        const vals = roster.map((p) => Number(p[key]) || 0);
        return vals.reduce((a, b) => a + b, 0) / vals.length;
    };

    const stats = [
        { label: "GmSc Prom.", value: formatStat(avg("GmSc")) },
        { label: "PPP Prom.", value: formatStat(avg("PPP")) },
        { label: "TS% Prom.", value: displayPct(avg("TS_pct")) },
        { label: "USG% Prom.", value: displayPct(avg("USG_pct")) },
    ];

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {stats.map((s) => (
                <Card key={s.label} className="bg-muted/30">
                    <CardContent className="p-3 text-center">
                        <p className="text-xs text-muted-foreground">{s.label}</p>
                        <p className="text-xl font-bold">{s.value}</p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
