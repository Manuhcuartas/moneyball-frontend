// TypeScript interfaces mirroring the FastAPI Pydantic schemas
// Code in English, but field names match backend (Spanish) for API compatibility

export interface PlayerStats {
  Jugador: string;
  Equipo: string;
  PJ: number;
  MPP: number;
  PPP: number;
  RPP: number;
  APP: number;

  // Advanced metrics
  USG_pct: number;
  TS_pct: number;
  eFG_pct: number;
  GmSc: number;

  // Role
  Rol_Tactical: string;

  // Percentiles (0-1 range from API, multiply by 100 for display)
  P_USG: number;
  P_AST: number;
  P_REB: number;
  P_3PA: number;
  P_EFF: number;
  P_DEF: number;
}

export interface SeasonResponse {
  total_jugadores: number;
  filtros_aplicados: {
    min_games: number;
    min_minutes: number;
    team: string | null;
  };
  data: PlayerStats[];
}

export interface Shot {
  id: number;
  game_id: string;
  dorsal: string;
  x: number;
  y: number;
  is_made: boolean;
  action_type: string;
  quarter: number;
}

export interface PlayerProfile {
  profile: PlayerStats;
  shots: Shot[];
}

// UI-level filter state
export interface FilterState {
  minGames: number;
  minMinutes: number;
  team: string | null;
  position: string | null;
}

// Phase 2 types
export interface TeamSummary {
  id: number;
  name: string;
  player_count: number;
}

export interface TeamRosterResponse {
  team: string;
  total_players: number;
  roster: PlayerStats[];
}

export interface LeaderboardResponse {
  category: string;
  limit: number;
  leaders: PlayerStats[];
}
