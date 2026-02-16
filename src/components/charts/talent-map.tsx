"use client";

import {
    ScatterChart,
    Scatter,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine,
    ZAxis,
    Cell,
} from "recharts";
import type { PlayerStats } from "@/lib/types";
import { useTheme } from "@/components/providers";

interface TalentMapProps {
    players: PlayerStats[];
}

// Generate a stable color from team name
function teamColor(team: string): string {
    let hash = 0;
    for (let i = 0; i < team.length; i++) {
        hash = team.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash) % 360;
    return `hsl(${h}, 70%, 55%)`;
}

export function TalentMap({ players }: TalentMapProps) {
    const { theme } = useTheme();
    const isDark = theme === "dark";

    // Theme-aware colors (Recharts SVG doesn't support CSS variables reliably)
    const axisColor = isDark ? "#a1a1aa" : "#71717a";      // zinc-400 / zinc-500
    const gridColor = isDark ? "#27272a" : "#e4e4e7";      // zinc-800 / zinc-200
    const refLineColor = isDark ? "#71717a" : "#a1a1aa";    // zinc-500 / zinc-400

    // Group by team
    const teams = [...new Set(players.map((p) => p.Equipo))].sort();
    const teamColorMap = Object.fromEntries(teams.map((t) => [t, teamColor(t)]));

    const data = players.map((p) => ({
        x: p.USG_pct,
        y: p.TS_pct,
        z: Math.max(p.GmSc, 2),
        name: p.Jugador,
        team: p.Equipo,
        gmsc: p.GmSc,
    }));

    return (
        <ResponsiveContainer width="100%" height={420}>
            <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
                <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridColor}
                    strokeOpacity={0.5}
                />
                <XAxis
                    type="number"
                    dataKey="x"
                    name="USG%"
                    label={{
                        value: "Uso (USG%)",
                        position: "insideBottom",
                        offset: -10,
                        style: { fill: axisColor, fontSize: 12 },
                    }}
                    tick={{ fill: axisColor, fontSize: 11 }}
                    stroke={gridColor}
                />
                <YAxis
                    type="number"
                    dataKey="y"
                    name="TS%"
                    label={{
                        value: "Eficiencia (TS%)",
                        angle: -90,
                        position: "insideLeft",
                        offset: 10,
                        style: { fill: axisColor, fontSize: 12 },
                    }}
                    tick={{ fill: axisColor, fontSize: 11 }}
                    stroke={gridColor}
                />
                <ZAxis type="number" dataKey="z" range={[40, 400]} />
                <ReferenceLine
                    y={50}
                    stroke={refLineColor}
                    strokeDasharray="6 3"
                    strokeOpacity={0.5}
                />
                <ReferenceLine
                    x={20}
                    stroke={refLineColor}
                    strokeDasharray="6 3"
                    strokeOpacity={0.5}
                />
                <Tooltip
                    content={({ payload }) => {
                        if (!payload || payload.length === 0) return null;
                        const d = payload[0]?.payload;
                        if (!d) return null;
                        return (
                            <div className="rounded-lg border border-border bg-popover p-2.5 shadow-xl text-xs text-popover-foreground">
                                <p className="font-semibold text-sm">{d.name}</p>
                                <p className="text-muted-foreground">{d.team}</p>
                                <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5">
                                    <span>USG%</span>
                                    <span className="font-medium">{d.x.toFixed(1)}</span>
                                    <span>TS%</span>
                                    <span className="font-medium">{d.y.toFixed(1)}</span>
                                    <span>GmSc</span>
                                    <span className="font-medium">{d.gmsc.toFixed(1)}</span>
                                </div>
                            </div>
                        );
                    }}
                />
                <Scatter data={data} isAnimationActive={false}>
                    {data.map((entry, index) => (
                        <Cell
                            key={`cell-${index}`}
                            fill={teamColorMap[entry.team]}
                            fillOpacity={0.7}
                            stroke={teamColorMap[entry.team]}
                            strokeWidth={1}
                        />
                    ))}
                </Scatter>
            </ScatterChart>
        </ResponsiveContainer>
    );
}
