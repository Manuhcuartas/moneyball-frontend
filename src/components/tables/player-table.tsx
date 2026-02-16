"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { PlayerStats } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

interface PlayerTableProps {
    players: PlayerStats[];
}

type SortKey = keyof Pick<
    PlayerStats,
    "Jugador" | "GmSc" | "PPP" | "RPP" | "APP" | "TS_pct" | "USG_pct" | "eFG_pct" | "MPP" | "PJ"
>;

const COLUMNS: { key: SortKey; label: string; hideOnMobile?: boolean }[] = [
    { key: "Jugador", label: "Jugador" },
    { key: "PJ", label: "PJ", hideOnMobile: true },
    { key: "GmSc", label: "GmSc" },
    { key: "PPP", label: "PPP" },
    { key: "RPP", label: "RPP", hideOnMobile: true },
    { key: "APP", label: "APP", hideOnMobile: true },
    { key: "TS_pct", label: "TS%" },
    { key: "USG_pct", label: "USG%", hideOnMobile: true },
    { key: "eFG_pct", label: "eFG%", hideOnMobile: true },
];

// GmSc color gradient
function gmscBg(value: number, max: number): string {
    if (max === 0) return "";
    const pct = Math.min(value / max, 1);
    const hue = 142; // green
    return `hsla(${hue}, 76%, 36%, ${pct * 0.3})`;
}

export function PlayerTable({ players }: PlayerTableProps) {
    const [sortKey, setSortKey] = useState<SortKey>("GmSc");
    const [sortAsc, setSortAsc] = useState(false);

    const sorted = useMemo(() => {
        const copy = [...players];
        copy.sort((a, b) => {
            const aVal = a[sortKey];
            const bVal = b[sortKey];
            if (typeof aVal === "string" && typeof bVal === "string") {
                return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
            }
            return sortAsc ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
        });
        return copy;
    }, [players, sortKey, sortAsc]);

    const maxGmSc = Math.max(...players.map((p) => p.GmSc), 1);

    const handleSort = (key: SortKey) => {
        if (key === sortKey) {
            setSortAsc(!sortAsc);
        } else {
            setSortKey(key);
            setSortAsc(false);
        }
    };

    return (
        <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent">
                            <TableHead className="w-10 text-center">#</TableHead>
                            {COLUMNS.map((col) => (
                                <TableHead
                                    key={col.key}
                                    className={`cursor-pointer select-none transition-colors hover:text-foreground ${col.hideOnMobile ? "hidden sm:table-cell" : ""
                                        } ${sortKey === col.key ? "text-foreground" : ""}`}
                                    onClick={() => handleSort(col.key)}
                                >
                                    <span className="flex items-center gap-1">
                                        {col.label}
                                        {sortKey === col.key && (
                                            <span className="text-xs">{sortAsc ? "↑" : "↓"}</span>
                                        )}
                                    </span>
                                </TableHead>
                            ))}
                            <TableHead className="hidden md:table-cell">Rol</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sorted.map((player, i) => (
                            <TableRow
                                key={`${player.Jugador}-${player.Equipo}`}
                                className="group transition-colors"
                            >
                                <TableCell className="text-center text-xs text-muted-foreground">
                                    {i + 1}
                                </TableCell>

                                {/* Player name — links to profile */}
                                <TableCell>
                                    <Link
                                        href={`/players/${encodeURIComponent(player.Jugador)}`}
                                        className="font-medium text-foreground hover:text-primary transition-colors"
                                    >
                                        {player.Jugador}
                                    </Link>
                                    <p className="text-xs text-muted-foreground">{player.Equipo}</p>
                                </TableCell>

                                <TableCell className="hidden sm:table-cell text-sm tabular-nums">
                                    {player.PJ}
                                </TableCell>

                                <TableCell
                                    className="text-sm font-semibold tabular-nums"
                                    style={{ backgroundColor: gmscBg(player.GmSc, maxGmSc) }}
                                >
                                    {player.GmSc.toFixed(1)}
                                </TableCell>

                                <TableCell className="text-sm tabular-nums">
                                    {player.PPP.toFixed(1)}
                                </TableCell>

                                <TableCell className="hidden sm:table-cell text-sm tabular-nums">
                                    {player.RPP.toFixed(1)}
                                </TableCell>

                                <TableCell className="hidden sm:table-cell text-sm tabular-nums">
                                    {player.APP.toFixed(1)}
                                </TableCell>

                                <TableCell className="text-sm tabular-nums">
                                    {player.TS_pct.toFixed(1)}%
                                </TableCell>

                                <TableCell className="hidden sm:table-cell text-sm tabular-nums">
                                    {player.USG_pct.toFixed(1)}%
                                </TableCell>

                                <TableCell className="hidden sm:table-cell text-sm tabular-nums">
                                    {player.eFG_pct.toFixed(1)}%
                                </TableCell>

                                <TableCell className="hidden md:table-cell">
                                    <Badge variant="secondary" className="text-xs font-normal">
                                        {player.Rol_Tactical}
                                    </Badge>
                                </TableCell>

                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
