"use client";

import {
    Radar,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    ResponsiveContainer,
    Tooltip,
} from "recharts";
import type { PlayerStats } from "@/lib/types";
import { useEffect, useState } from "react";

interface RadarPlayerChartProps {
    player: PlayerStats;
    size?: number;
}

const RADAR_CATEGORIES = [
    { key: "P_USG" as const, label: "Uso Ofensivo" },
    { key: "P_EFF" as const, label: "Eficiencia" },
    { key: "P_AST" as const, label: "Creación" },
    { key: "P_REB" as const, label: "Rebote" },
    { key: "P_DEF" as const, label: "Defensa" },
];

/**
 * Resolve a CSS variable to its computed color value.
 * Theme uses oklch() format, not hsl() — we read the actual computed color
 * from a temporary element that uses the CSS variable.
 */
function useCssVar(varName: string, fallback: string) {
    const [value, setValue] = useState(fallback);

    useEffect(() => {
        function resolve() {
            // Create a temp element that uses the CSS var, then read computed color
            const el = document.createElement("div");
            el.style.color = `var(${varName})`;
            el.style.display = "none";
            document.body.appendChild(el);
            const computed = getComputedStyle(el).color;
            document.body.removeChild(el);
            if (computed) setValue(computed);
        }
        resolve();

        // Re-read when theme changes (dark/light toggle mutates the class)
        const observer = new MutationObserver(() => resolve());
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        return () => observer.disconnect();
    }, [varName]);

    return value;
}

export function RadarPlayerChart({ player }: RadarPlayerChartProps) {
    const tickColor = useCssVar("--muted-foreground", "#888");
    const borderColor = useCssVar("--border", "#333");
    const popoverBg = useCssVar("--popover", "#000");
    const popoverFg = useCssVar("--popover-foreground", "#fff");

    const data = RADAR_CATEGORIES.map((cat) => ({
        category: cat.label,
        value: Math.round((player[cat.key] ?? 0) * 100),
        fullMark: 100,
    }));

    return (
        <ResponsiveContainer width="100%" height={300}>
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
                <PolarGrid
                    gridType="polygon"
                    stroke={borderColor}
                    strokeOpacity={0.3}
                />
                <PolarAngleAxis
                    dataKey="category"
                    tick={{ fill: tickColor, fontSize: 11 }}
                />
                <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    tick={false}
                    axisLine={false}
                />
                <Radar
                    name={player.Jugador}
                    dataKey="value"
                    stroke="hsl(142, 76%, 36%)"
                    fill="hsl(142, 76%, 36%)"
                    fillOpacity={0.25}
                    strokeWidth={2}
                />
                <Tooltip
                    contentStyle={{
                        backgroundColor: popoverBg,
                        border: `1px solid ${borderColor}`,
                        borderRadius: "8px",
                        color: popoverFg,
                        fontSize: "12px",
                    }}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(value: any) => [`${value ?? 0}°`, "Percentil"]}
                />
            </RadarChart>
        </ResponsiveContainer>
    );
}
