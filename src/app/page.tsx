"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { motion } from "framer-motion";
import { getSeasonStats } from "@/lib/api";
import { FilterBar } from "@/components/layout/filter-bar";
import { PlayerTable } from "@/components/tables/player-table";
import { TalentMap } from "@/components/charts/talent-map";
import { KpiCards } from "@/components/cards/kpi-cards";

function LeagueContent() {
  const searchParams = useSearchParams();
  const minGames = Number(searchParams.get("minGames") ?? 3);
  const minMinutes = Number(searchParams.get("minMinutes") ?? 15);
  const team = searchParams.get("team") || undefined;
  const position = searchParams.get("position") || undefined;

  const { data, isLoading, error } = useQuery({
    queryKey: ["season", minGames, minMinutes, team],
    queryFn: () => getSeasonStats({ minGames, minMinutes, team }),
  });

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Cargando estadísticas…</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <p className="text-lg font-semibold">⚠️ Error de conexión</p>
          <p className="mt-1 text-sm text-muted-foreground">
            No se pudo conectar con la API. Verifica que el backend esté corriendo.
          </p>
        </div>
      </div>
    );
  }

  // Client-side role filter
  let filtered = data.data;
  if (position) {
    filtered = filtered.filter((p) => p.Rol_Tactical === position);
  }

  const teams = [...new Set(data.data.map((p) => p.Equipo))].sort();
  const positions = [...new Set(data.data.map((p) => p.Rol_Tactical))].sort();

  return (
    <div className="space-y-6">
      {/* Header + Filters */}
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            🏆 Liga FBPA
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{filtered.length}</span>{" "}
            jugadores · Temporada completa · Métricas avanzadas
          </p>
        </div>

        <FilterBar teams={teams} positions={positions} />
      </div>

      {/* KPI Cards */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <KpiCards players={filtered} />
      </motion.div>

      {/* Player Table */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <PlayerTable players={filtered} />
      </motion.div>

      {/* Talent Map */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="rounded-xl border border-border/50 bg-card p-4 sm:p-6"
      >
        <h2 className="mb-4 text-lg font-semibold">📊 Mapa de Talento</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          Eficiencia real (TS%) vs Uso ofensivo (USG%). Tamaño = Game Score.
        </p>
        <TalentMap players={filtered} />
      </motion.div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <Suspense
        fallback={
          <div className="flex h-[60vh] items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        }
      >
        <LeagueContent />
      </Suspense>
    </div>
  );
}
