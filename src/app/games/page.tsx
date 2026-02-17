"use client";

import { useQuery } from "@tanstack/react-query";
import { getGames } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { format, parse } from "date-fns";
import { es } from "date-fns/locale";

export default function GamesPage() {
    const { data: games, isLoading, error } = useQuery({
        queryKey: ["games"],
        queryFn: () => getGames(),
    });

    if (isLoading) {
        return (
            <div className="container mx-auto py-8">
                <h1 className="text-3xl font-bold mb-6">Partidos</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                        <Skeleton key={i} className="h-40 w-full" />
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container mx-auto py-8 text-center text-red-500">
                Error al cargar los partidos. Por favor, intenta de nuevo.
            </div>
        );
    }

    // Group items by "jornada"
    const gamesByRound = games?.reduce((acc, game) => {
        const round = game.jornada || "Desconocida";
        if (!acc[round]) acc[round] = [];
        acc[round].push(game);
        return acc;
    }, {} as Record<string, typeof games>);

    // Sort rounds safely (numeric if possible)
    const sortedRounds = Object.keys(gamesByRound || {}).sort((a, b) => {
        const numA = parseInt(a);
        const numB = parseInt(b);
        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
        return a.localeCompare(b);
    });

    return (
        <div className="container mx-auto py-8">
            <h1 className="text-3xl font-bold mb-8">Partidos de la Temporada</h1>

            {sortedRounds.map((round) => (
                <div key={round} className="mb-10">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm">
                            Jornada {round}
                        </span>
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {gamesByRound?.[round]?.map((game) => (
                            <Link href={`/games/${game.id}`} key={game.id} className="block group">
                                <Card className="h-full hover:border-primary/50 transition-colors">
                                    <CardContent className="p-5">
                                        <div className="flex justify-between items-center text-xs text-muted-foreground mb-4">
                                            <span>{game.fecha ? format(parse(game.fecha, "dd/MM/yyyy", new Date()), "dd MMM yyyy", { locale: es }) : "Fecha desc."}</span>
                                            <Badge variant={game.estado === "Terminado" ? "secondary" : "outline"} className="text-[10px] uppercase">
                                                {game.estado}
                                            </Badge>
                                        </div>

                                        <div className="flex justify-between items-center mb-4">
                                            <div className="text-center w-1/3">
                                                <div className="font-bold text-lg leading-tight mb-1 truncate" title={game.home_team}>
                                                    {game.home_team}
                                                </div>
                                            </div>

                                            <div className="text-2xl font-black text-center w-1/3 bg-muted/30 py-1 rounded-lg">
                                                {game.puntos_local} - {game.puntos_visitante}
                                            </div>

                                            <div className="text-center w-1/3">
                                                <div className="font-bold text-lg leading-tight mb-1 truncate" title={game.visitor_team}>
                                                    {game.visitor_team}
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
