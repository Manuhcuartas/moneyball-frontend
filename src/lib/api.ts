import type { SeasonResponse, PlayerProfile, TeamSummary, TeamRosterResponse, LeaderboardResponse } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

async function fetchApi<T>(path: string, params?: Record<string, string | number | null | undefined>): Promise<T> {
    const url = new URL(`${API_BASE}${path}`);

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== "") {
                url.searchParams.set(key, String(value));
            }
        });
    }

    const res = await fetch(url.toString());

    if (!res.ok) {
        throw new Error(`API Error: ${res.status} ${res.statusText}`);
    }

    return res.json();
}

export async function getSeasonStats(options: {
    minGames?: number;
    minMinutes?: number;
    team?: string | null;
    sortBy?: string;
}): Promise<SeasonResponse> {
    return fetchApi<SeasonResponse>("/season/advanced", {
        min_games: options.minGames ?? 3,
        min_minutes: options.minMinutes ?? 10,
        team: options.team,
        sort_by: options.sortBy ?? "GmSc",
    });
}

export async function getPlayerProfile(name: string, team?: string): Promise<PlayerProfile> {
    return fetchApi<PlayerProfile>("/player/profile", { name, team });
}

export async function getTeams(): Promise<TeamSummary[]> {
    return fetchApi<TeamSummary[]>("/teams");
}

export async function getTeamRoster(teamName: string): Promise<TeamRosterResponse> {
    return fetchApi<TeamRosterResponse>(`/teams/${encodeURIComponent(teamName)}/roster`);
}

export async function getLeaderboards(options: {
    category?: string;
    limit?: number;
    minGames?: number;
    minMinutes?: number;
}): Promise<LeaderboardResponse> {
    return fetchApi<LeaderboardResponse>("/leaderboards", {
        category: options.category ?? "GmSc",
        limit: options.limit ?? 10,
        min_games: options.minGames ?? 3,
        min_minutes: options.minMinutes ?? 10,
    });
}

export interface Game {
    id: string;
    jornada: string;
    fecha: string;
    estado: string;
    home_team: string;
    visitor_team: string;
    puntos_local: number;
    puntos_visitante: number;
}

export interface PlayerBoxScore {
    player_id: number;
    player_name: string;
    dorsal: string;
    minutos: string;
    puntos: number;
    valoracion: number;
    mas_menos: number;
    rebotes: number;
    asistencias: number;
    es_titular: boolean;
}

export interface GameFlowPoint {
    minute: string;
    diff: number;
    puntos_local: number;
    puntos_visitante: number;
}

export interface GameDetail extends Game {
    home_boxscore: PlayerBoxScore[];
    visitor_boxscore: PlayerBoxScore[];
    game_flow: GameFlowPoint[];
}

export async function getGames(jornada?: string): Promise<Game[]> {
    return fetchApi<Game[]>("/games", { jornada });
}

export async function getGameDetail(id: string): Promise<GameDetail> {
    return fetchApi<GameDetail>(`/games/${id}`);
}
