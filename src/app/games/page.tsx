"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getGames } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, CalendarOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format, parse } from "date-fns";
import { es } from "date-fns/locale";
import { getLogoUrl } from "@/lib/utils";

export default function GamesPage() {
    const router = useRouter();
    const { data: games, isLoading, error } = useQuery({
        queryKey: ["games"],
        queryFn: () => getGames(),
    });

    const [selectedRound, setSelectedRound] = useState<string | null>(null);

    // Calculate rounds and default selection
    useEffect(() => {
        if (games && games.length > 0 && !selectedRound) {
            // Find unique rounds
            const rounds = Array.from(new Set(games.map(g => g.jornada))).sort((a, b) => {
                return parseInt(a) - parseInt(b);
            });

            // Find first round with pending games, or default to last round
            const activeRound = rounds.find(r =>
                games.some(g => g.jornada === r && g.estado !== "Terminado")
            ) || rounds[rounds.length - 1];

            setSelectedRound(activeRound);
        }
    }, [games, selectedRound]);

    if (isLoading) {
        return (
            <div className="container mx-auto py-8">
                <h1 className="text-3xl font-bold mb-6">Partidos</h1>
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {[...Array(5)].map((_, i) => (
                        <Skeleton key={i} className="h-10 w-24 rounded-full flex-shrink-0" />
                    ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                        <Skeleton key={i} className="h-48 w-full" />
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

    const rounds = Array.from(new Set(games?.map(g => g.jornada) || [])).sort((a, b) => parseInt(a) - parseInt(b));
    const filteredGames = games?.filter(g => g.jornada === selectedRound) || [];

    // Sort games by date/time
    filteredGames.sort((a, b) => {
        const dateA = a.fecha ? new Date(a.fecha).getTime() : 0;
        const dateB = b.fecha ? new Date(b.fecha).getTime() : 0;
        return dateA - dateB;
    });

    const handlePrevRound = () => {
        if (!selectedRound) return;
        const currentIndex = rounds.indexOf(selectedRound);
        if (currentIndex > 0) {
            setSelectedRound(rounds[currentIndex - 1]);
        }
    };

    const handleNextRound = () => {
        if (!selectedRound) return;
        const currentIndex = rounds.indexOf(selectedRound);
        if (currentIndex < rounds.length - 1) {
            setSelectedRound(rounds[currentIndex + 1]);
        }
    };

    return (
        <div className="container mx-auto py-8 px-4">
            <h1 className="text-3xl font-bold mb-8">Partidos de la Temporada</h1>

            {/* Navigation Controls */}
            <div className="flex items-center justify-between max-w-xl mx-auto mb-8 bg-card p-2 rounded-xl border shadow-sm">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handlePrevRound}
                    disabled={!selectedRound || rounds.indexOf(selectedRound) <= 0}
                    className="hover:bg-primary/10 hover:text-primary transition-colors"
                >
                    <ChevronLeft className="h-6 w-6" />
                </Button>

                <div className="flex-1 px-4 text-center">
                    <Select
                        value={selectedRound || ""}
                        onValueChange={setSelectedRound}
                    >
                        <SelectTrigger className="w-full text-center font-bold text-lg border-none shadow-none focus:ring-0">
                            <SelectValue placeholder="Seleccionar Jornada">
                                <span className="flex items-center justify-center gap-2">
                                    <span className="text-muted-foreground font-normal text-sm uppercase tracking-wider">Jornada</span>
                                    <span className="text-2xl font-black text-primary">{selectedRound}</span>
                                </span>
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {rounds.map((round) => (
                                <SelectItem key={round} value={round} className="cursor-pointer">
                                    Jornada {round}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <div className="text-xs text-muted-foreground mt-1">
                        {games?.filter(g => g.jornada === selectedRound).length} partidos
                    </div>
                </div>

                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleNextRound}
                    disabled={!selectedRound || rounds.indexOf(selectedRound) >= rounds.length - 1}
                    className="hover:bg-primary/10 hover:text-primary transition-colors"
                >
                    <ChevronRight className="h-6 w-6" />
                </Button>
            </div>

            {/* Games Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
                {filteredGames.length === 0 ? (
                    <div className="col-span-full text-center py-10 text-muted-foreground flex flex-col items-center">
                        <div className="bg-muted rounded-full p-4 mb-3">
                            <CalendarOff className="h-8 w-8 opacity-50" />
                        </div>
                        <p>No hay partidos programados para la Jornada {selectedRound}.</p>
                    </div>
                ) : (
                    filteredGames.map((game) => {
                        const isFinished = ["Terminado", "FINALIZADO", "Cerrado"].includes(game.estado || "");
                        const isBye = game.home_team === "DESCANSA" || game.visitor_team === "DESCANSA";
                        const hasVideo = !!game.video_url;

                        if (isBye) {
                            return (
                                <Card key={game.id} className="h-full border-dashed border-border flex items-center justify-center bg-muted/5 opacity-70">
                                    <CardContent className="p-6 text-center text-muted-foreground italic">
                                        <span className="font-semibold block mb-1">
                                            {game.home_team === "DESCANSA" ? game.visitor_team : game.home_team}
                                        </span>
                                        Descansa esta jornada
                                    </CardContent>
                                </Card>
                            )
                        }

                        return (
                            <div key={game.id} className="h-full block">
                                <Card
                                    className={`h-full transition-all duration-200 border-2 ${isFinished
                                        ? 'hover:border-primary/50 hover:shadow-md cursor-pointer border-border'
                                        : 'border-muted/40 bg-muted/5'
                                        }`}
                                    onClick={() => isFinished && router.push(`/games/${game.id}`)}
                                >
                                    <CardContent className="p-5 flex flex-col h-full">
                                        {/* Header: Date & Status */}
                                        <div className="flex justify-between items-start mb-4 text-xs text-muted-foreground">
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-foreground flex items-center gap-1">
                                                    {game.fecha ? format(parse(game.fecha, "dd/MM/yyyy", new Date()), "d MMM", { locale: es }) : "Fecha TBD"}
                                                    {!isFinished && game.time && <span className="font-normal opacity-80"> • {game.time.slice(0, 5)}</span>}
                                                </span>
                                                <span className="text-[10px] mt-0.5">
                                                    {isFinished ? "Finalizado" : "Programado"}
                                                </span>
                                            </div>
                                            <Badge variant={isFinished ? "default" : "outline"} className={`text-[10px] uppercase tracking-wider ${isFinished ? "bg-primary text-primary-foreground" : "text-muted-foreground border-muted-foreground/30"}`}>
                                                {isFinished ? "Final" : (game.estado || "Pendiente")}
                                            </Badge>
                                        </div>

                                        {/* Teams & Score */}
                                        <div className="flex justify-between items-center mb-6 flex-grow">
                                            <div className="text-center w-5/12 flex flex-col items-center gap-2">
                                                {/* Logo Home */}
                                                {getLogoUrl(game.home_team_logo) ? (
                                                    <img
                                                        src={getLogoUrl(game.home_team_logo)}
                                                        alt={game.home_team}
                                                        className="h-12 w-12 object-contain"
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = 'none';
                                                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                                        }}
                                                    />
                                                ) : null}
                                                <div className={`h-10 w-10 bg-muted rounded-full flex items-center justify-center text-[10px] font-bold text-muted-foreground/50 ${getLogoUrl(game.home_team_logo) ? 'hidden' : ''}`}>
                                                    {game.home_team.substring(0, 2)}
                                                </div>

                                                <div className="font-bold text-sm md:text-base leading-tight line-clamp-2" title={game.home_team}>
                                                    {game.home_team}
                                                </div>
                                            </div>

                                            <div className="text-center w-2/12 flex justify-center">
                                                {isFinished ? (
                                                    <div className="flex flex-col items-center">
                                                        <div className="text-xl md:text-2xl font-black whitespace-nowrap tracking-tighter">
                                                            {game.puntos_local} - {game.puntos_visitante}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                                                        VS
                                                    </div>
                                                )}
                                            </div>

                                            <div className="text-center w-5/12 flex flex-col items-center gap-2">
                                                {/* Logo Visitor */}
                                                {getLogoUrl(game.visitor_team_logo) ? (
                                                    <img
                                                        src={getLogoUrl(game.visitor_team_logo)}
                                                        alt={game.visitor_team}
                                                        className="h-12 w-12 object-contain"
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = 'none';
                                                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                                        }}
                                                    />
                                                ) : null}
                                                <div className={`h-10 w-10 bg-muted rounded-full flex items-center justify-center text-[10px] font-bold text-muted-foreground/50 ${getLogoUrl(game.visitor_team_logo) ? 'hidden' : ''}`}>
                                                    {game.visitor_team.substring(0, 2)}
                                                </div>

                                                <div className="font-bold text-sm md:text-base leading-tight line-clamp-2" title={game.visitor_team}>
                                                    {game.visitor_team}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Footer: Venue & Actions */}
                                        <div className={`pt-4 border-t mt-auto flex justify-between items-center text-xs ${isFinished ? 'border-border/40' : 'border-dashed border-border/30'}`}>
                                            <div className="flex flex-col truncate pr-2 max-w-[80%]">
                                                <span className="font-medium text-foreground truncate" title={game.venue}>
                                                    {game.venue || "Pabellón por determinar"}
                                                </span>
                                                <span className="text-muted-foreground truncate hidden sm:block text-[10px]" title={game.address}>
                                                    {game.address}
                                                </span>
                                            </div>

                                            <div className="flex gap-2 flex-shrink-0">
                                                {hasVideo && (
                                                    <a
                                                        href={game.video_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-md transition-colors"
                                                        title="Ver partido en Federación TV"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                                            <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
                                                        </svg>
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
