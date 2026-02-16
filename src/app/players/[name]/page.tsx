"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { getPlayerProfile } from "@/lib/api";
import { RadarPlayerChart } from "@/components/charts/radar-chart";
import { ShotChart } from "@/components/charts/shot-chart";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function PlayerProfilePage() {
    const params = useParams();
    const playerName = decodeURIComponent(params.name as string);

    const { data, isLoading, error } = useQuery({
        queryKey: ["player", playerName],
        queryFn: () => getPlayerProfile(playerName),
        enabled: !!playerName,
    });

    if (isLoading) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
                <div className="flex h-[60vh] items-center justify-center">
                    <div className="flex flex-col items-center gap-3">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                        <p className="text-sm text-muted-foreground">Cargando perfil…</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
                <div className="flex h-[60vh] items-center justify-center">
                    <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
                        <p className="text-lg font-semibold">❌ Jugador no encontrado</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            &quot;{playerName}&quot; no existe en la base de datos.
                        </p>
                        <Link href="/" className="mt-3 inline-block text-sm text-primary hover:underline">
                            ← Volver a la liga
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const { profile: p, shots } = data;

    const statCards = [
        { label: "PPP", value: p.PPP.toFixed(1), icon: "🏀" },
        { label: "RPP", value: p.RPP.toFixed(1), icon: "💪" },
        { label: "APP", value: p.APP.toFixed(1), icon: "🎯" },
        { label: "GmSc", value: p.GmSc.toFixed(1), icon: "⭐" },
        { label: "TS%", value: `${p.TS_pct.toFixed(1)}%`, icon: "📈" },
        { label: "eFG%", value: `${p.eFG_pct.toFixed(1)}%`, icon: "🎯" },
        { label: "USG%", value: `${p.USG_pct.toFixed(1)}%`, icon: "🔥" },
        { label: "MPP", value: p.MPP.toFixed(1), icon: "⏱️" },
    ];

    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
            {/* Breadcrumb */}
            <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
                <Link href="/" className="hover:text-foreground transition-colors">
                    Liga
                </Link>
                <span>/</span>
                <span className="text-foreground font-medium">{p.Jugador}</span>
            </div>

            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="mb-6"
            >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                            {p.Jugador}
                        </h1>
                        <p className="mt-1 text-muted-foreground">{p.Equipo} · {p.PJ} partidos</p>
                    </div>
                    <div className="flex gap-2">
                        <Badge className="text-sm px-3 py-1">{p.Rol_Tactical}</Badge>
                    </div>
                </div>
            </motion.div>

            {/* Stat Cards Grid */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4"
            >
                {statCards.map((stat) => (
                    <Card
                        key={stat.label}
                        className="border-border/50 transition-shadow hover:shadow-md"
                    >
                        <CardContent className="p-3 sm:p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-lg">{stat.icon}</span>
                                <span className="text-xs text-muted-foreground">{stat.label}</span>
                            </div>
                            <p className="mt-1 text-xl font-bold tabular-nums sm:text-2xl">
                                {stat.value}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </motion.div>

            <Separator className="my-6" />

            {/* Radar + Shot Chart */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="grid gap-6 md:grid-cols-2"
            >
                {/* Radar Chart */}
                <Card className="border-border/50">
                    <CardContent className="p-4 sm:p-6">
                        <h2 className="mb-2 text-lg font-semibold">📊 Perfil de Percentiles</h2>
                        <p className="mb-3 text-xs text-muted-foreground">
                            Comparado contra todos los jugadores de la liga
                        </p>
                        <RadarPlayerChart player={p} />
                    </CardContent>
                </Card>

                {/* Shot Chart */}
                <Card className="border-border/50">
                    <CardContent className="flex flex-col items-center p-4 sm:p-6">
                        <h2 className="mb-2 self-start text-lg font-semibold">🏀 Mapa de Tiros</h2>
                        <p className="mb-3 self-start text-xs text-muted-foreground">
                            {shots.length > 0
                                ? `${shots.length} tiros registrados`
                                : "Sin datos de tiros disponibles"}
                        </p>
                        {shots.length > 0 ? (
                            <ShotChart shots={shots} />
                        ) : (
                            <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                                Sin tiros registrados para este jugador
                            </div>
                        )}
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}
