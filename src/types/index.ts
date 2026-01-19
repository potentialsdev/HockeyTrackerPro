export interface Player {
  id: string;
  name: string;
  jerseyNumber: number;
  position: 'C' | 'LW' | 'RW' | 'LD' | 'RD';
  isActive: boolean;
  isGoalie: boolean;
}

export interface Goalie {
  id: string;
  name: string;
  jerseyNumber: number;
  isActive: boolean;
}

export interface Game {
  id: string;
  date: string;
  opponent: string;
  location: 'home' | 'away' | 'tournament' | 'exhibition';
  ourScore: number;
  opponentScore: number;
  period: 1 | 2 | 3 | 4; // 4 for overtime
  isComplete: boolean;
  gameActions?: GameAction[];
}

export interface PlayerStats {
  playerId: string;
  goals: number;
  assists: number;
  shots: number;
  hitsFor: number; // HF - Hits for
  hitsAgainst: number; // HA - Hits against
  pim: number; // penalty minutes
  faceoffsWon: number; // FW - Faceoffs won
  faceoffsLost: number; // FL - Faceoffs lost
  plusMinus: number;
  ppg: number; // power play goals
  shg: number; // short handed goals
  ppga: number; // power play goals against us
}

export interface GoalieStats {
  goalieId: string;
  shotsAgainst: number;
  goalsAgainst: number;
  shortHandedGoalsAgainst: number; // SSGA - Short-handed goals against us
  powerPlayGoalsAgainst: number; // PPGA - Power play goals against us
  minutesPlayed: number;
}

export interface GameAction {
  id: string;
  gameId: string;
  timestamp: number;
  type: 'player' | 'goalie';
  playerId?: string;
  goalieId?: string;
  action: PlayerAction | GoalieAction;
}

export type PlayerAction = 
  | { type: 'goal'; isPowerPlay?: boolean; isShortHanded?: boolean }
  | { type: 'assist' }
  | { type: 'shot' }
  | { type: 'hitFor' }
  | { type: 'hitAgainst' }
  | { type: 'faceoffWon' }
  | { type: 'faceoffLost' }
  | { type: 'pim'; minutes: number }
  | { type: 'plus' }
  | { type: 'minus' };

export type GoalieAction = 
  | { type: 'shotAgainst' }
  | { type: 'goalAgainst' }
  | { type: 'shortHandedGoalAgainst' }
  | { type: 'powerPlayGoalAgainst' }
  | { type: 'minutePlayed' };

export interface Roster {
  players: Player[];
  goalies: Goalie[];
}

export interface SeasonStats {
  playerTotals: Record<string, PlayerStats>;
  goalieTotals: Record<string, GoalieStats>;
  games: Game[];
}

export interface GameSetup {
  opponent: string;
  date: string;
  gameType: 'league' | 'tournament' | 'exhibition' | 'playoff';
  gameNumber: number;
  location: 'home' | 'away' | 'tournament' | 'exhibition';
}

export interface ExportData {
  gameSummary: {
    game: Game;
    playerStats: Record<string, PlayerStats>;
    goalieStats: Record<string, GoalieStats>;
  };
  seasonSummary: {
    totalGames: number;
    totalWins: number;
    totalLosses: number;
    totalTies: number;
    totalGoalsFor: number;
    totalGoalsAgainst: number;
    totalShotsFor: number;
    totalShotsAgainst: number;
    playerTotals: Record<string, PlayerStats>;
    goalieTotals: Record<string, GoalieStats>;
  };
}

export interface AppState {
  currentGame: Game | null;
  roster: Roster;
  gameActions: GameAction[];
  seasonStats: SeasonStats;
}