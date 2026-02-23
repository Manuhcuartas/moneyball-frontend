"use client";

import { useQuery } from "@tanstack/react-query";
import { getStandings } from "@/lib/api";
import { motion } from "framer-motion";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { getLogoUrl } from "@/lib/utils";

export default function StandingsPage() {
    const { data, isLoading, error } = useQuery({
        queryKey: ["standings"],
        queryFn: () => getStandings(),
    });

    if (isLoading) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex h-[60vh] items-center justify-center">
                    <div className="flex flex-col items-center gap-3">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                        <p className="text-sm text-muted-foreground">Cargando clasificación...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
                    <p className="text-lg font-semibold">❌ Error al cargar la clasificación</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        No se pudieron obtener los datos de la temporada.
                    </p>
                </div>
            </div>
        );
    }

    const { season, standings } = data || { season: "Unknown", standings: [] };

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl bg-gradient-to-r from-orange-400 to-amber-500 bg-clip-text text-transparent w-fit">
                            Clasificación
                        </h1>
                        <p className="text-muted-foreground">Temporada {season}</p>
                    </div>
                </div>

                <Card className="border-border/50 overflow-hidden">
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader className="bg-muted/50">
                                <TableRow>
                                    <TableHead className="w-[60px] text-center">Pos</TableHead>
                                    <TableHead>Equipo</TableHead>
                                    <TableHead className="text-center">PJ</TableHead>
                                    <TableHead className="text-center text-green-500">G</TableHead>
                                    <TableHead className="text-center text-red-500">P</TableHead>
                                    <TableHead className="text-right font-bold">Puntos</TableHead>
                                    <TableHead className="text-right hidden sm:table-cell">% Vic</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {standings.length > 0 ? (
                                    standings.map((team) => (
                                        <TableRow key={team.team_id} className="hover:bg-muted/30">
                                            <TableCell className="text-center font-medium">
                                                {team.position}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    {getLogoUrl(team.team_logo) ? (
                                                        <img
                                                            src={getLogoUrl(team.team_logo)}
                                                            alt={team.team_name}
                                                            className="h-8 w-8 object-contain"
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = 'none';
                                                                e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                                            }}
                                                        />
                                                    ) : null}
                                                    <div className={`h-8 w-8 bg-muted rounded-full flex items-center justify-center text-[10px] font-bold text-muted-foreground/50 flex-shrink-0 ${getLogoUrl(team.team_logo) ? 'hidden' : ''}`}>
                                                        {team.team_name.substring(0, 2)}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="font-medium text-foreground">
                                                            {team.team_name}
                                                        </span>
                                                        {/* Optional: Add badge for streaks or status */}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-center text-muted-foreground">
                                                {team.played}
                                            </TableCell>
                                            <TableCell className="text-center font-bold text-green-600 dark:text-green-400">
                                                {team.won}
                                            </TableCell>
                                            <TableCell className="text-center font-bold text-red-600 dark:text-red-400">
                                                {team.lost}
                                            </TableCell>
                                            <TableCell className="text-right font-bold text-lg">
                                                {team.points}
                                            </TableCell>
                                            <TableCell className="text-right text-muted-foreground hidden sm:table-cell">
                                                {(team.win_rate * 100).toFixed(1)}%
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center">
                                            No hay datos de clasificación disponibles.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <p className="mt-4 text-xs text-muted-foreground text-center">
                    Datos actualizados directamente desde la Federación de Baloncesto del Principado de Asturias.
                </p>
            </motion.div>
        </div>
    );
}
