// TypeScript interfaces mirroring the FastAPI Pydantic schemas
// Field names match backend (Spanish) for API compatibility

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

  // Percentiles (0–1 range from API)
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

// Team & roster
export interface TeamSummary {
  id: number;
  name: string;
  logo_url?: string;
  player_count: number;
}

export interface TeamRosterResponse {
  team: string;
  total_players: number;
  roster: PlayerStats[];
}

// Leaderboard
export interface LeaderboardResponse {
  category: string;
  limit: number;
  leaders: PlayerStats[];
}

// Games
export interface Game {
  id: string;
  jornada: string;
  fecha: string;
  estado: string;
  home_team: string;
  visitor_team: string;
  puntos_local: number;
  puntos_visitante: number;
  time?: string;
  venue?: string;
  address?: string;
  video_url?: string;
  home_team_logo?: string;
  visitor_team_logo?: string;
}

export interface PlayerBoxScore {
  player_id: number;
  player_name: string;
  photo_url?: string;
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

// Standings
export interface Standing {
  team_id: number;
  team_name: string;
  team_logo?: string;
  season: string;
  position: number;
  played: number;
  won: number;
  lost: number;
  points: number;
  win_rate: number;
  streak: string | null;
}

export interface StandingsResponse {
  season: string;
  standings: Standing[];
}
