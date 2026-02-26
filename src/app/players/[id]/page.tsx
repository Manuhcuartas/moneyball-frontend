"use client";

import { useQuery } from "@tanstack/react-query";
import { getPlayerDetail } from "@/lib/api";
import { use, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    ResponsiveContainer, Tooltip, Bar, BarChart, XAxis, YAxis, CartesianGrid, Cell, Legend
} from "recharts";
import { useCssVar } from "@/hooks/use-css-var";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "";

export default function PlayerProfilePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const isNumeric = /^\d+$/.test(id);
    const playerId = isNumeric ? parseInt(id) : 0;
    const playerName = !isNumeric ? decodeURIComponent(id) : "";

    // If param is a name, resolve to ID and redirect
    const { data: nameResult } = useQuery({
        queryKey: ["player-by-name", playerName],
        queryFn: async () => {
            const headers: Record<string, string> = {};
            if (API_KEY) headers["X-API-Key"] = API_KEY;
            const res = await fetch(`${API_BASE}/players/by-name/${encodeURIComponent(playerName)}`, { headers });
            if (!res.ok) throw new Error("Player not found");
            return res.json() as Promise<{ id: number; name: string }>;
        },
        enabled: !isNumeric,
    });

    useEffect(() => {
        if (nameResult?.id) {
            router.replace(`/players/${nameResult.id}`);
        }
    }, [nameResult, router]);

    const { data: player, isLoading, error } = useQuery({
        queryKey: ["player-profile", playerId],
        queryFn: () => getPlayerDetail(playerId),
        enabled: isNumeric && playerId > 0,
    });

    // Hooks must be called unconditionally before early returns
    const tickColor = useCssVar("--muted-foreground", "#888");
    const borderColor = useCssVar("--border", "#333");
    const popoverBg = useCssVar("--popover", "#000");
    const popoverFg = useCssVar("--popover-foreground", "#fff");
    const textColor = useCssVar("--foreground", "#fff");

    if (!isNumeric) return (
        <div className="container mx-auto py-8 space-y-6">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-80 w-full" />
            <Skeleton className="h-96 w-full" />
        </div>
    );

    if (isLoading) return (
        <div className="container mx-auto py-8 space-y-6">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-80 w-full" />
            <Skeleton className="h-96 w-full" />
        </div>
    );
    if (error || !player) return <div className="container mx-auto py-8 text-red-500">Error al cargar el perfil del jugador.</div>;

    const stats = player.season_stats;

    // Radar chart data: uses actual percentiles relative to the rest of the league
    const radarData = stats ? [
        { stat: "PTS", player: stats.points_avg, league: stats.league_points_avg, pct: stats.points_pctile },
        { stat: "REB", player: stats.rebounds_avg, league: stats.league_rebounds_avg, pct: stats.rebounds_pctile },
        { stat: "AST", player: stats.assists_avg, league: stats.league_assists_avg, pct: stats.assists_pctile },
        { stat: "STL", player: stats.steals_avg, league: stats.league_steals_avg, pct: stats.steals_pctile },
        { stat: "VAL", player: stats.valoracion_avg, league: stats.league_valoracion_avg, pct: stats.valoracion_pctile },
        { stat: "±", player: stats.mas_menos_avg, league: stats.league_mas_menos_avg, pct: stats.mas_menos_pctile },
    ] : [];

    // Shooting splits comparison
    const shootingData = stats ? [
        { name: "TL%", player: stats.ft_pct, league: stats.league_ft_pct },
        { name: "T2%", player: stats.two_pct, league: stats.league_two_pct },
        { name: "T3%", player: stats.three_pct, league: stats.league_three_pct },
        { name: "TC%", player: stats.fg_pct, league: stats.league_fg_pct },
    ] : [];

    return (
        <div className="container mx-auto py-8">
            <Link href="/games" className="text-sm text-muted-foreground hover:text-primary mb-4 inline-block">
                &larr; Volver
            </Link>

            <div className="grid gap-6">
                {/* Hero */}
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-6">
                            {player.photo_url ? (
                                <img
                                    src={player.photo_url}
                                    alt={player.player_name}
                                    className="w-24 h-24 rounded-full object-cover border-2 border-primary/20 shadow-lg"
                                />
                            ) : (
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-3xl font-bold text-primary border-2 border-primary/20">
                                    {player.player_name.charAt(0)}
                                </div>
                            )}
                            <div>
                                <h1 className="text-2xl font-bold">{player.player_name}</h1>
                                <p className="text-muted-foreground text-sm">{player.team_name}</p>
                                <div className="flex gap-4 mt-3">
                                    {player.ppg != null && (
                                        <div className="text-center">
                                            <div className="text-xl font-bold">{player.ppg.toFixed(1)}</div>
                                            <div className="text-xs text-muted-foreground">PPG</div>
                                        </div>
                                    )}
                                    {player.mpg != null && (
                                        <div className="text-center">
                                            <div className="text-xl font-bold">{player.mpg.toFixed(1)}</div>
                                            <div className="text-xs text-muted-foreground">MPG</div>
                                        </div>
                                    )}
                                    {stats && (
                                        <>
                                            <div className="text-center">
                                                <div className="text-xl font-bold">{stats.rebounds_avg.toFixed(1)}</div>
                                                <div className="text-xs text-muted-foreground">RPG</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-xl font-bold">{stats.assists_avg.toFixed(1)}</div>
                                                <div className="text-xs text-muted-foreground">APG</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-xl font-bold">{stats.valoracion_avg.toFixed(1)}</div>
                                                <div className="text-xs text-muted-foreground">VAL</div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {stats && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Radar Chart: Player vs League */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Jugador vs Liga</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                                        <PolarGrid stroke={borderColor} />
                                        <PolarAngleAxis
                                            dataKey="stat"
                                            tick={{ fill: textColor, fontSize: 12 }}
                                        />
                                        <PolarRadiusAxis
                                            domain={[0, 100]}
                                            tick={false}
                                            axisLine={false}
                                        />
                                        <Radar
                                            name="Jugador"
                                            dataKey="pct"
                                            stroke="hsl(var(--chart-1))"
                                            fill="hsl(var(--chart-1))"
                                            fillOpacity={0.3}
                                            strokeWidth={2}
                                        />
                                        <Tooltip
                                            content={({ payload }) => {
                                                if (!payload?.length) return null;
                                                const d = payload[0].payload;
                                                return (
                                                    <div className="bg-popover p-2 rounded-md shadow-md border text-sm" style={{ backgroundColor: popoverBg, borderColor: borderColor, color: popoverFg }}>
                                                        <div className="font-semibold">{d.stat}</div>
                                                        <div>Índice: <span className="font-mono font-bold text-primary">{Math.round(d.pct)}</span> / 100</div>
                                                        <div className="text-xs text-muted-foreground mt-1">Jugador: {d.player.toFixed(1)}</div>
                                                        <div className="text-xs text-muted-foreground">Liga: {d.league.toFixed(1)}</div>
                                                    </div>
                                                );
                                            }}
                                        />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        {/* Shooting Splits */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Eficiencia de Tiro</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={shootingData} layout="vertical" margin={{ left: 10, right: 30, top: 5, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke={borderColor} horizontal={false} />
                                        <XAxis type="number" domain={[0, 100]} tick={{ fill: tickColor, fontSize: 11 }} />
                                        <YAxis dataKey="name" type="category" tick={{ fill: textColor, fontSize: 12 }} width={40} />
                                        <Tooltip
                                            content={({ payload }) => {
                                                if (!payload?.length) return null;
                                                return (
                                                    <div className="bg-popover p-2 rounded-md shadow-md border text-sm" style={{ backgroundColor: popoverBg, borderColor: borderColor, color: popoverFg }}>
                                                        {payload.map((p, i) => (
                                                            <div key={i}>{p.name}: <span className="font-mono">{Number(p.value).toFixed(1)}%</span></div>
                                                        ))}
                                                    </div>
                                                );
                                            }}
                                        />
                                        <Legend />
                                        <Bar dataKey="player" name="Jugador" fill="hsl(var(--chart-1))" radius={[0, 4, 4, 0]} barSize={16} />
                                        <Bar dataKey="league" name="Liga" fill="hsl(var(--chart-3))" radius={[0, 4, 4, 0]} barSize={16} opacity={0.5} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Season Totals */}
                {stats && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Totales de Temporada</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-4">
                                {[
                                    { label: "PTS", value: stats.total_points },
                                    { label: "REB", value: stats.total_rebounds },
                                    { label: "AST", value: stats.total_assists },
                                    { label: "STL", value: stats.total_steals },
                                    { label: "BLK", value: stats.total_blocks },
                                    { label: "TO", value: stats.total_turnovers },
                                    { label: "VAL", value: stats.total_valoracion },
                                    { label: "MIN", value: stats.total_minutes.toFixed(0) },
                                    { label: "PJ", value: stats.games_played },
                                    { label: "TS%", value: stats.ts_pct.toFixed(1) + "%" },
                                    { label: "eFG%", value: stats.efg_pct.toFixed(1) + "%" },
                                    { label: "USG%", value: stats.usg_pct.toFixed(1) + "%" },
                                ].map(s => (
                                    <div key={s.label} className="text-center p-3 bg-muted/50 rounded-md">
                                        <div className="text-lg font-bold">{s.value}</div>
                                        <div className="text-xs text-muted-foreground">{s.label}</div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Game Log */}
                {player.game_log.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Registro de Partidos</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="text-xs">Fecha</TableHead>
                                            <TableHead className="text-xs">Rival</TableHead>
                                            <TableHead className="text-xs text-center">MIN</TableHead>
                                            <TableHead className="text-xs text-center">PTS</TableHead>
                                            <TableHead className="text-xs text-center">REB</TableHead>
                                            <TableHead className="text-xs text-center">AST</TableHead>
                                            <TableHead className="text-xs text-center">STL</TableHead>
                                            <TableHead className="text-xs text-center">TO</TableHead>
                                            <TableHead className="text-xs text-center">VAL</TableHead>
                                            <TableHead className="text-xs text-center">±</TableHead>
                                            <TableHead className="text-xs text-center">TL</TableHead>
                                            <TableHead className="text-xs text-center">TC</TableHead>
                                            <TableHead className="text-xs text-center">T3</TableHead>
                                            <TableHead className="text-xs text-center text-primary/80">TS%</TableHead>
                                            <TableHead className="text-xs text-center text-primary/80">eFG%</TableHead>
                                            <TableHead className="text-xs text-center text-primary/80">USG%</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {player.game_log.map((g, i) => (
                                            <TableRow key={i}>
                                                <TableCell className="text-xs whitespace-nowrap">{g.date}</TableCell>
                                                <TableCell className="text-xs whitespace-nowrap">
                                                    <span className="text-muted-foreground mr-1">{g.is_home ? "vs" : "@"}</span>
                                                    {g.opponent.length > 20 ? g.opponent.slice(0, 18) + "…" : g.opponent}
                                                </TableCell>
                                                <TableCell className="text-xs text-center font-mono">{g.minutes}</TableCell>
                                                <TableCell className="text-xs text-center font-mono font-semibold">{g.points}</TableCell>
                                                <TableCell className="text-xs text-center font-mono">{g.rebounds}</TableCell>
                                                <TableCell className="text-xs text-center font-mono">{g.assists}</TableCell>
                                                <TableCell className="text-xs text-center font-mono">{g.steals}</TableCell>
                                                <TableCell className="text-xs text-center font-mono">{g.turnovers}</TableCell>
                                                <TableCell className="text-xs text-center font-mono">{g.valoracion}</TableCell>
                                                <TableCell className={`text-xs text-center font-mono ${g.mas_menos > 0 ? "text-green-500" : g.mas_menos < 0 ? "text-red-500" : ""}`}>
                                                    {g.mas_menos > 0 ? `+${g.mas_menos}` : g.mas_menos}
                                                </TableCell>
                                                <TableCell className="text-xs text-center font-mono">{g.ft_made}/{g.ft_attempted}</TableCell>
                                                <TableCell className="text-xs text-center font-mono">{g.fg_made}/{g.fg_attempted}</TableCell>
                                                <TableCell className="text-xs text-center font-mono">{g.three_made}/{g.three_attempted}</TableCell>
                                                <TableCell className="text-xs text-center font-mono text-primary/80">{g.ts_pct.toFixed(1)}%</TableCell>
                                                <TableCell className="text-xs text-center font-mono text-primary/80">{g.efg_pct.toFixed(1)}%</TableCell>
                                                <TableCell className="text-xs text-center font-mono text-primary/80">{g.usg_pct.toFixed(1)}%</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {!stats && player.game_log.length === 0 && (
                    <Card>
                        <CardContent className="p-8 text-center text-muted-foreground">
                            <p className="text-lg">No hay estadísticas detalladas disponibles.</p>
                            <p className="text-sm mt-2">Las estadísticas se sincronizarán la próxima vez que el crawler se ejecute.</p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}

/** Normalize a stat vs league average to a 0-100 scale (league = 50) */
function normalize(player: number, league: number): number {
    if (league === 0) return player > 0 ? 100 : 50;
    const ratio = player / league;
    return Math.min(100, Math.max(0, ratio * 50));
}

/** Normalize +/- which can be negative */
function normalizePlusMinus(player: number, league: number): number {
    const diff = player - league;
    return Math.min(100, Math.max(0, 50 + diff * 5));
}
