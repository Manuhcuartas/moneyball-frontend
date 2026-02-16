"use client";

import type { Shot } from "@/lib/types";
import { useState } from "react";

interface ShotChartProps {
    shots: Shot[];
    width?: number;
    height?: number;
}

export function ShotChart({ shots, width = 400, height = 380 }: ShotChartProps) {
    const [hoveredShot, setHoveredShot] = useState<Shot | null>(null);

    // Court dimensions (SVG viewBox units)
    const courtW = 500;
    const courtH = 472;

    // Transform shot coordinates to SVG space
    // Backend: x=0-100 (baseline to baseline), y=0-100 (sideline to sideline)
    // We display only one half of the court
    const transformShot = (shot: Shot) => {
        const svgX = (shot.y / 100) * courtW;
        const rawY = shot.x <= 50 ? shot.x : 100 - shot.x;
        const svgY = courtH - (rawY / 50) * courtH;
        return { svgX, svgY };
    };

    return (
        <div className="relative" style={{ maxWidth: width }}>
            <svg
                viewBox={`0 0 ${courtW} ${courtH}`}
                className="w-full h-auto"
                style={{ maxHeight: height }}
            >
                {/* Court background */}
                <rect x="0" y="0" width={courtW} height={courtH} fill="hsl(var(--card))" rx="4" />

                {/* Half court outline */}
                <rect
                    x="20"
                    y="20"
                    width={courtW - 40}
                    height={courtH - 40}
                    fill="none"
                    stroke="hsl(var(--border))"
                    strokeWidth="2"
                />

                {/* Paint / key area */}
                <rect
                    x="155"
                    y={courtH - 210}
                    width="190"
                    height="190"
                    fill="none"
                    stroke="hsl(var(--border))"
                    strokeWidth="2"
                />

                {/* Free throw circle */}
                <circle
                    cx="250"
                    cy={courtH - 210}
                    r="60"
                    fill="none"
                    stroke="hsl(var(--border))"
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                />

                {/* Basket */}
                <circle
                    cx="250"
                    cy={courtH - 45}
                    r="8"
                    fill="none"
                    stroke="hsl(142, 76%, 36%)"
                    strokeWidth="2"
                />

                {/* Backboard */}
                <line
                    x1="220"
                    y1={courtH - 35}
                    x2="280"
                    y2={courtH - 35}
                    stroke="hsl(var(--foreground))"
                    strokeWidth="3"
                />

                {/* Three point arc */}
                <path
                    d={`M 50 ${courtH - 20} L 50 ${courtH - 145} Q 250 ${courtH - 430} 450 ${courtH - 145} L 450 ${courtH - 20}`}
                    fill="none"
                    stroke="hsl(var(--border))"
                    strokeWidth="1.5"
                />

                {/* Shots */}
                {shots.map((shot, i) => {
                    const { svgX, svgY } = transformShot(shot);
                    const isMade = shot.is_made;

                    return (
                        <g
                            key={i}
                            onMouseEnter={() => setHoveredShot(shot)}
                            onMouseLeave={() => setHoveredShot(null)}
                            className="cursor-pointer"
                        >
                            {isMade ? (
                                <circle
                                    cx={svgX}
                                    cy={svgY}
                                    r="6"
                                    fill="hsl(142, 76%, 36%)"
                                    fillOpacity={0.7}
                                    stroke="hsl(142, 76%, 26%)"
                                    strokeWidth="1.5"
                                />
                            ) : (
                                <>
                                    <line
                                        x1={svgX - 4}
                                        y1={svgY - 4}
                                        x2={svgX + 4}
                                        y2={svgY + 4}
                                        stroke="hsl(0, 84%, 60%)"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    />
                                    <line
                                        x1={svgX + 4}
                                        y1={svgY - 4}
                                        x2={svgX - 4}
                                        y2={svgY + 4}
                                        stroke="hsl(0, 84%, 60%)"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    />
                                </>
                            )}
                        </g>
                    );
                })}
            </svg>

            {/* Tooltip */}
            {hoveredShot && (
                <div className="absolute top-2 right-2 rounded-lg border border-border bg-popover p-2 text-xs shadow-lg">
                    <p className="font-medium">{hoveredShot.action_type}</p>
                    <p className={hoveredShot.is_made ? "text-green-500" : "text-red-500"}>
                        {hoveredShot.is_made ? "✅ Anotado" : "❌ Fallado"}
                    </p>
                    {hoveredShot.quarter > 0 && (
                        <p className="text-muted-foreground">Q{hoveredShot.quarter}</p>
                    )}
                </div>
            )}

            {/* Legend */}
            <div className="mt-2 flex items-center justify-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                    <span className="inline-block h-3 w-3 rounded-full bg-green-600" />
                    Anotado
                </span>
                <span className="flex items-center gap-1">
                    <span className="inline-block h-3 w-3 text-red-500 font-bold text-center leading-3">✕</span>
                    Fallado
                </span>
                <span className="text-muted-foreground/60">
                    {shots.length} tiros
                </span>
            </div>
        </div>
    );
}
