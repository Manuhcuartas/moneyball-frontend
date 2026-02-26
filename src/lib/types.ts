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

// Player profile
export interface PlayerSeasonStats {
  minutes_avg: number;
  points_avg: number;
  valoracion_avg: number;
  mas_menos_avg: number;
  rebounds_avg: number;
  assists_avg: number;
  steals_avg: number;
  turnovers_avg: number;
  blocks_avg: number;
  fouls_drawn_avg: number;
  fouls_committed_avg: number;

  league_minutes_avg: number;
  league_points_avg: number;
  league_valoracion_avg: number;
  league_mas_menos_avg: number;
  league_rebounds_avg: number;
  league_assists_avg: number;
  league_steals_avg: number;
  league_turnovers_avg: number;
  league_blocks_avg: number;
  league_fouls_drawn_avg: number;
  league_fouls_committed_avg: number;

  points_pctile: number;
  rebounds_pctile: number;
  assists_pctile: number;
  steals_pctile: number;
  blocks_pctile: number;
  valoracion_pctile: number;
  mas_menos_pctile: number;

  ft_pct: number;
  fg_pct: number;
  two_pct: number;
  three_pct: number;

  league_ft_pct: number;
  league_fg_pct: number;
  league_two_pct: number;
  league_three_pct: number;

  ts_pct: number;
  efg_pct: number;
  usg_pct: number;

  games_played: number;
  total_points: number;
  total_minutes: number;
  total_valoracion: number;
  total_rebounds: number;
  total_assists: number;
  total_steals: number;
  total_turnovers: number;
  total_blocks: number;
}

export interface PlayerGameLogEntry {
  date: string;
  opponent: string;
  is_home: boolean;
  game_id?: string;
  minutes: string;
  points: number;
  valoracion: number;
  mas_menos: number;
  rebounds: number;
  assists: number;
  steals: number;
  turnovers: number;
  ft_made: number;
  ft_attempted: number;
  fg_made: number;
  fg_attempted: number;
  three_made: number;
  three_attempted: number;

  ts_pct: number;
  efg_pct: number;
  usg_pct: number;
}

export interface PlayerProfileDetail {
  player_id: number;
  player_name: string;
  team_name: string;
  photo_url?: string;
  ppg?: number;
  mpg?: number;
  season_stats?: PlayerSeasonStats;
  game_log: PlayerGameLogEntry[];
}

