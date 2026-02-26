"use client";

import { useQuery } from "@tanstack/react-query";
import { getGameDetail } from "@/lib/api";
import { use, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import Image from "next/image";
import { format, parse } from "date-fns";
import { es } from "date-fns/locale";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

export default function GameDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { data: game, isLoading, error } = useQuery({
        queryKey: ["game", id],
        queryFn: () => getGameDetail(id),
    });

    if (isLoading) return <div className="container mx-auto py-8"><Skeleton className="h-96 w-full" /></div>;
    if (error || !game) return <div className="container mx-auto py-8 text-red-500">Error al cargar el partido.</div>;

    const offset = () => {
        if (!game?.game_flow || game.game_flow.length === 0) return 0;
        const dataMax = Math.max(...game.game_flow.map((i) => i.diff));
        const dataMin = Math.min(...game.game_flow.map((i) => i.diff));

        if (dataMax <= 0) return 0;
        if (dataMin >= 0) return 1;

        return dataMax / (dataMax - dataMin);
    };

    const off = offset();

    return (
        <div className="container mx-auto py-8">
            <Link href="/games" className="text-sm text-muted-foreground hover:text-primary mb-4 inline-block">
                &larr; Volver a partidos
            </Link>

            <div className="grid gap-6">
                {/* Header Card */}
                <Card>
                    <CardContent className="p-8 text-center">
                        <div className="flex flex-col items-center justify-center">
                            <div className="text-sm uppercase tracking-widest text-muted-foreground mb-2">Jornada {game.jornada}</div>
                            <div className="flex items-center justify-center gap-8 md:gap-16 w-full">
                                <div className="text-right flex-1">
                                    <h2 className="text-2xl md:text-3xl font-black">{game.home_team}</h2>
                                </div>
                                <div className="text-4xl md:text-6xl font-black bg-muted/20 px-6 py-3 rounded-xl border">
                                    {game.puntos_local} - {game.puntos_visitante}
                                </div>
                                <div className="text-left flex-1">
                                    <h2 className="text-2xl md:text-3xl font-black">{game.visitor_team}</h2>
                                </div>
                            </div>
                            <Badge className="mt-2 uppercase tracking-widest" variant="secondary">{game.estado}</Badge>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {game.fecha ? format(parse(game.fecha, "dd/MM/yyyy", new Date()), "PPP", { locale: es }) : ""}
                            </p>
                            {game.video_url && (
                                <a
                                    href={game.video_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-sm font-medium transition-colors"
                                >
                                    ▶ Ver Vídeo
                                </a>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Game Flow Chart */}
                {game.game_flow && game.game_flow.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Evolución del Marcador</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart
                                        data={game.game_flow}
                                        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="minute" hide />
                                        <YAxis />
                                        <Tooltip
                                            content={({ active, payload, label }) => {
                                                if (active && payload && payload.length) {
                                                    const data = payload[0].payload;
                                                    return (
                                                        <div className="bg-background border rounded-lg p-2 shadow-lg text-xs">
                                                            <p className="font-bold mb-1">Minuto: {data.minute}</p>
                                                            <p>Marcador: {data.puntos_local} - {data.puntos_visitante}</p>
                                                            <p className={data.diff > 0 ? "text-green-600" : "text-red-600"}>
                                                                Diferencia: {data.diff > 0 ? "+" : ""}{data.diff}
                                                            </p>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }}
                                        />
                                        <defs>
                                            <linearGradient id="splitColor" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset={off} stopColor="#16a34a" stopOpacity={0.8} />
                                                <stop offset={off} stopColor="#dc2626" stopOpacity={0.8} />
                                            </linearGradient>
                                        </defs>
                                        <ReferenceLine y={0} stroke="#000" />
                                        <Area
                                            type="monotone"
                                            dataKey="diff"
                                            stroke="#000"
                                            fill="url(#splitColor)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="flex justify-between text-xs text-muted-foreground mt-2 px-4">
                                <span className="text-green-600 font-bold">Ventaja Local</span>
                                <span className="text-red-600 font-bold">Ventaja Visitante</span>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Box Scores */}
                <div className="grid lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>{game.home_team}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Jugador</TableHead>
                                        <TableHead className="text-center">Min</TableHead>
                                        <TableHead className="text-center">Pts</TableHead>
                                        <TableHead className="text-center">Reb</TableHead>
                                        <TableHead className="text-center">Ast</TableHead>
                                        <TableHead className="text-center">Val</TableHead>
                                        <TableHead className="text-center">+/-</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {game.home_boxscore.map((p) => (
                                        <TableRow key={p.player_id}>
                                            <TableCell className="font-medium">
                                                <div className="flex items-center gap-2">
                                                    {p.photo_url ? (
                                                        <img
                                                            src={p.photo_url}
                                                            alt={p.player_name}
                                                            className="w-7 h-7 rounded-full object-cover border border-border/50 flex-shrink-0"
                                                        />
                                                    ) : (
                                                        <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground flex-shrink-0">
                                                            {p.player_name.charAt(0)}
                                                        </div>
                                                    )}
                                                    <span className="text-xs text-muted-foreground w-4">{p.dorsal}</span>
                                                    <Link href={`/players/${p.player_id}`} className="hover:text-primary hover:underline">{p.player_name}</Link>
                                                    {p.es_titular && <span className="text-[10px] bg-blue-100 text-blue-800 px-1 rounded">TIT</span>}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-center text-xs">{p.minutos}</TableCell>
                                            <TableCell className="text-center font-bold">{p.puntos}</TableCell>
                                            <TableCell className="text-center">{p.rebotes}</TableCell>
                                            <TableCell className="text-center">{p.asistencias}</TableCell>
                                            <TableCell className="text-center">{p.valoracion}</TableCell>
                                            <TableCell className={`text-center font-semibold ${p.mas_menos > 0 ? "text-green-600" : p.mas_menos < 0 ? "text-red-600" : ""}`}>{p.mas_menos > 0 ? "+" : ""}{p.mas_menos}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>{game.visitor_team}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Jugador</TableHead>
                                        <TableHead className="text-center">Min</TableHead>
                                        <TableHead className="text-center">Pts</TableHead>
                                        <TableHead className="text-center">Reb</TableHead>
                                        <TableHead className="text-center">Ast</TableHead>
                                        <TableHead className="text-center">Val</TableHead>
                                        <TableHead className="text-center">+/-</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {game.visitor_boxscore.map((p) => (
                                        <TableRow key={p.player_id}>
                                            <TableCell className="font-medium">
                                                <div className="flex items-center gap-2">
                                                    {p.photo_url ? (
                                                        <img
                                                            src={p.photo_url}
                                                            alt={p.player_name}
                                                            className="w-7 h-7 rounded-full object-cover border border-border/50 flex-shrink-0"
                                                        />
                                                    ) : (
                                                        <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground flex-shrink-0">
                                                            {p.player_name.charAt(0)}
                                                        </div>
                                                    )}
                                                    <span className="text-xs text-muted-foreground w-4">{p.dorsal}</span>
                                                    <Link href={`/players/${p.player_id}`} className="hover:text-primary hover:underline">{p.player_name}</Link>
                                                    {p.es_titular && <span className="text-[10px] bg-blue-100 text-blue-800 px-1 rounded">TIT</span>}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-center text-xs">{p.minutos}</TableCell>
                                            <TableCell className="text-center font-bold">{p.puntos}</TableCell>
                                            <TableCell className="text-center">{p.rebotes}</TableCell>
                                            <TableCell className="text-center">{p.asistencias}</TableCell>
                                            <TableCell className="text-center">{p.valoracion}</TableCell>
                                            <TableCell className={`text-center font-semibold ${p.mas_menos > 0 ? "text-green-600" : p.mas_menos < 0 ? "text-red-600" : ""}`}>{p.mas_menos > 0 ? "+" : ""}{p.mas_menos}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
