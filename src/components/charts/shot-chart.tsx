"use client";

import type { Shot } from "@/lib/types";
import { useState, useEffect } from "react";

interface ShotChartProps {
    shots: Shot[];
    width?: number;
    height?: number;
}

/**
 * Resolve a CSS variable to its computed color value.
 * Theme uses oklch() format — we read the actual computed color
 * from a temporary element that uses the CSS variable.
 */
function useCssVar(varName: string, fallback: string) {
    const [value, setValue] = useState(fallback);

    useEffect(() => {
        function resolve() {
            const el = document.createElement("div");
            el.style.color = `var(${varName})`;
            el.style.display = "none";
            document.body.appendChild(el);
            const computed = getComputedStyle(el).color;
            document.body.removeChild(el);
            if (computed) setValue(computed);
        }
        resolve();

        const observer = new MutationObserver(() => resolve());
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        return () => observer.disconnect();
    }, [varName]);

    return value;
}

/**
 * FIBA half-court shot chart.
 *
 * Real FIBA court: 28m × 15m.  Half-court = 14m × 15m.
 * We use a viewBox where 1 unit = 10cm, so half-court = 140 × 150.
 * Basket center is at (75, 126) — 1.575m from baseline.
 *
 * Key dimensions (FIBA):
 *   - Paint:       4.9m wide (49 units), 5.8m deep (58 units)
 *   - FT circle:   radius 1.8m (18 units)
 *   - 3-pt arc:    radius 6.75m (67.5 units), corners 0.9m (9 units) from sideline
 *   - Restricted:  radius 1.25m (12.5 units)
 *   - Basket ring: radius 0.225m (~2.3 units)
 *   - Backboard:   1.8m wide (18 units), 1.2m from baseline
 */
export function ShotChart({ shots, width = 420, height = 400 }: ShotChartProps) {
    const [hoveredShot, setHoveredShot] = useState<Shot | null>(null);

    const lineColor = useCssVar("--border", "#444");
    const courtBg = useCssVar("--card", "#111");
    const fgColor = useCssVar("--foreground", "#fff");

    // --- viewBox: half-court 150 wide × 140 deep, with 5-unit padding on each side ---
    // 1 SVG unit = 0.1m (150 units = 15m width, 140 units = 14m depth)
    const pad = 5;
    const cW = 150; // court width (sideline-to-sideline)
    const cH = 140; // court depth (half-court baseline to half-court line)
    const vbW = cW + pad * 2;
    const vbH = cH + pad * 2;

    // Basket position — calibrated from shot data, NOT raw FIBA measurements.
    // Close-range made shots cluster at rawX ≈ 10-12 in data coords (0-50 scale).
    // The data coord system has an offset behind the baseline.
    const basketDataX = 11; // basket rawX in data coordinates
    const bx = pad + cW / 2;    // 80 (centered, correct)
    const by = pad + (1 - basketDataX / 50) * cH; // ≈ 114.2

    // All court elements are derived relative to basket position.
    // 1 SVG unit = 0.1m, so all FIBA distances × 10.

    // Paint: 4.9m wide × 5.8m deep
    const paintW = 49;
    const paintH = 58;
    const paintX = bx - paintW / 2;
    const paintY = by - paintH + 15.75; // paint extends from baseline area to FT line

    // FT circle: radius 1.8m, centered at top of paint
    const ftR = 18;
    const ftCx = bx;
    const ftCy = paintY;

    // 3-point arc: radius 6.75m from basket center
    const arc3R = 67.5;
    const cornerDist = 9; // 0.9m from sideline
    const arc3Left = pad + cornerDist;
    const arc3Right = pad + cW - cornerDist;
    // Height where the arc meets the corner line
    const dx3 = bx - arc3Left;
    const arc3CornerY = by + Math.sqrt(arc3R * arc3R - dx3 * dx3);

    // Restricted area arc: radius 1.25m
    const restrictedR = 12.5;

    // Backboard: 1.8m wide, ~0.375m in front of basket
    const bbW = 18;
    const bbY = by + 3.75; // slightly behind the basket

    // --- Transform shot to SVG coords ---
    // Backend: x = 0-100 (baseline→baseline), y = 0-100 (sideline→sideline)
    // We fold to half-court (x ≤ 50), and map to our SVG.
    const transformShot = (shot: Shot) => {
        // y → across court (sideline to sideline) → maps to SVG x
        const svgX = pad + (shot.y / 100) * cW;
        // x → along court (baseline to baseline), fold to 0-50 range
        const rawX = shot.x <= 50 ? shot.x : 100 - shot.x;
        // rawX=0 → baseline (bottom of SVG), rawX=50 → half-court (top)
        const svgY = pad + (1 - rawX / 50) * cH;
        return { svgX, svgY };
    };

    // Pre-compute 3-pt arc path
    const arc3Path = (() => {
        const startY = arc3CornerY;
        // Arc from left corner up and over to right corner
        // We draw: left corner line up → arc → right corner line down
        const baselineY = pad + cH;
        return `M ${arc3Left} ${baselineY} L ${arc3Left} ${startY} A ${arc3R} ${arc3R} 0 1 1 ${arc3Right} ${startY} L ${arc3Right} ${baselineY}`;
    })();

    // Restricted area arc
    const restrictedPath = (() => {
        const leftX = bx - restrictedR;
        const rightX = bx + restrictedR;
        return `M ${leftX} ${by} A ${restrictedR} ${restrictedR} 0 0 1 ${rightX} ${by}`;
    })();

    const strokeW = 1;
    const strokeWSm = 0.7;

    return (
        <div className="relative" style={{ maxWidth: width }}>
            <svg
                viewBox={`0 0 ${vbW} ${vbH}`}
                className="w-full h-auto"
                style={{ maxHeight: height }}
            >
                {/* Court background */}
                <rect x="0" y="0" width={vbW} height={vbH} fill={courtBg} rx="4" />

                {/* Court floor (slightly different shade) */}
                <rect
                    x={pad}
                    y={pad}
                    width={cW}
                    height={cH}
                    fill="none"
                    stroke={lineColor}
                    strokeWidth={strokeW * 1.5}
                />

                {/* Half-court line (top edge) is the court outline top */}
                {/* Center circle (only the bottom half, visible on half-court) */}
                <path
                    d={`M ${bx - ftR} ${pad} A ${ftR} ${ftR} 0 0 0 ${bx + ftR} ${pad}`}
                    fill="none"
                    stroke={lineColor}
                    strokeWidth={strokeWSm}
                />

                {/* Paint / key area */}
                <rect
                    x={paintX}
                    y={paintY}
                    width={paintW}
                    height={paintH}
                    fill="none"
                    stroke={lineColor}
                    strokeWidth={strokeW}
                />

                {/* Free throw circle — top half solid, bottom half dashed */}
                <path
                    d={`M ${ftCx - ftR} ${ftCy} A ${ftR} ${ftR} 0 0 1 ${ftCx + ftR} ${ftCy}`}
                    fill="none"
                    stroke={lineColor}
                    strokeWidth={strokeWSm}
                />
                <path
                    d={`M ${ftCx - ftR} ${ftCy} A ${ftR} ${ftR} 0 0 0 ${ftCx + ftR} ${ftCy}`}
                    fill="none"
                    stroke={lineColor}
                    strokeWidth={strokeWSm}
                    strokeDasharray="3 2"
                />

                {/* Three-point line */}
                <path
                    d={arc3Path}
                    fill="none"
                    stroke={lineColor}
                    strokeWidth={strokeW}
                />

                {/* Restricted area arc */}
                <path
                    d={restrictedPath}
                    fill="none"
                    stroke={lineColor}
                    strokeWidth={strokeWSm}
                />

                {/* Backboard */}
                <line
                    x1={bx - bbW / 2}
                    y1={bbY}
                    x2={bx + bbW / 2}
                    y2={bbY}
                    stroke={fgColor}
                    strokeWidth={1.5}
                />

                {/* Basket ring */}
                <circle
                    cx={bx}
                    cy={by}
                    r={2.3}
                    fill="none"
                    stroke="hsl(25, 95%, 53%)"
                    strokeWidth={1.2}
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
                                    r="2.5"
                                    fill="hsl(142, 76%, 36%)"
                                    fillOpacity={0.75}
                                    stroke="hsl(142, 76%, 26%)"
                                    strokeWidth="0.6"
                                />
                            ) : (
                                <>
                                    <line
                                        x1={svgX - 1.8}
                                        y1={svgY - 1.8}
                                        x2={svgX + 1.8}
                                        y2={svgY + 1.8}
                                        stroke="hsl(0, 84%, 60%)"
                                        strokeWidth="0.8"
                                        strokeLinecap="round"
                                    />
                                    <line
                                        x1={svgX + 1.8}
                                        y1={svgY - 1.8}
                                        x2={svgX - 1.8}
                                        y2={svgY + 1.8}
                                        stroke="hsl(0, 84%, 60%)"
                                        strokeWidth="0.8"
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
