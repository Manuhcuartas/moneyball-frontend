"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useCallback } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";

interface FilterBarProps {
    teams: string[];
    positions: string[];
}

export function FilterBar({ teams, positions }: FilterBarProps) {
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    const minGames = Number(searchParams.get("minGames") ?? 3);
    const minMinutes = Number(searchParams.get("minMinutes") ?? 15);
    const team = searchParams.get("team") ?? "";
    const position = searchParams.get("position") ?? "";

    const updateParam = useCallback(
        (key: string, value: string | number) => {
            const params = new URLSearchParams(searchParams.toString());
            if (value === "" || value === 0) {
                params.delete(key);
            } else {
                params.set(key, String(value));
            }
            router.replace(`${pathname}?${params.toString()}`, { scroll: false });
        },
        [searchParams, router, pathname]
    );

    const activeFilters = [
        team && `Equipo: ${team}`,
        position && `Rol: ${position}`,
        minGames !== 3 && `Min PJ: ${minGames}`,
        minMinutes !== 15 && `Min Min: ${minMinutes}`,
    ].filter(Boolean);

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
                {/* Team filter */}
                <Select value={team} onValueChange={(v) => updateParam("team", v === "all" ? "" : v)}>
                    <SelectTrigger className="w-[160px] h-9 text-sm">
                        <SelectValue placeholder="Equipo" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        {teams.map((t) => (
                            <SelectItem key={t} value={t}>
                                {t}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {/* Position filter */}
                <Select value={position} onValueChange={(v) => updateParam("position", v === "all" ? "" : v)}>
                    <SelectTrigger className="w-[140px] h-9 text-sm">
                        <SelectValue placeholder="Rol" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todas</SelectItem>
                        {positions.map((p) => (
                            <SelectItem key={p} value={p}>
                                {p}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {/* Min Games slider */}
                <div className="flex items-center gap-2 min-w-[160px]">
                    <span className="text-xs text-muted-foreground whitespace-nowrap">Min PJ</span>
                    <Slider
                        value={[minGames]}
                        onValueChange={([v]) => updateParam("minGames", v)}
                        min={1}
                        max={10}
                        step={1}
                        className="w-24"
                    />
                    <span className="text-xs font-medium w-4 text-right">{minGames}</span>
                </div>

                {/* Min Minutes slider */}
                <div className="flex items-center gap-2 min-w-[160px]">
                    <span className="text-xs text-muted-foreground whitespace-nowrap">Min Min</span>
                    <Slider
                        value={[minMinutes]}
                        onValueChange={([v]) => updateParam("minMinutes", v)}
                        min={5}
                        max={30}
                        step={1}
                        className="w-24"
                    />
                    <span className="text-xs font-medium w-4 text-right">{minMinutes}</span>
                </div>
            </div>

            {/* Active filter badges */}
            {activeFilters.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {activeFilters.map((f) => (
                        <Badge key={f as string} variant="secondary" className="text-xs">
                            {f}
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    );
}
