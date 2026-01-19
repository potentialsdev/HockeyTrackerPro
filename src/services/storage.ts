import AsyncStorage from '@react-native-async-storage/async-storage';
import { Game, Player, Goalie, GameAction, SeasonStats, AppState } from '../types';

const STORAGE_KEYS = {
  CURRENT_GAME: '@current_game',
  ROSTER: '@roster',
  GAME_ACTIONS: '@game_actions',
  SEASON_STATS: '@season_stats',
};

class StorageService {
  private static instance: StorageService;

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  async saveCurrentGame(game: Game | null): Promise<void> {
    if (game) {
      await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_GAME, JSON.stringify(game));
    } else {
      await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_GAME);
    }
  }

  async loadCurrentGame(): Promise<Game | null> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_GAME);
    return data ? JSON.parse(data) : null;
  }

  async saveRoster(roster: { players: Player[]; goalies: Goalie[] }): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.ROSTER, JSON.stringify(roster));
  }

  async loadRoster(): Promise<{ players: Player[]; goalies: Goalie[] }> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.ROSTER);
    return data ? JSON.parse(data) : { players: [], goalies: [] };
  }

  async saveGameActions(actions: GameAction[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.GAME_ACTIONS, JSON.stringify(actions));
  }

  async loadGameActions(): Promise<GameAction[]> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.GAME_ACTIONS);
    return data ? JSON.parse(data) : [];
  }

  async saveSeasonStats(stats: SeasonStats): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.SEASON_STATS, JSON.stringify(stats));
  }

  async loadSeasonStats(): Promise<SeasonStats> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SEASON_STATS);
    return data ? JSON.parse(data) : { playerTotals: {}, goalieTotals: {}, games: [] };
  }

  async loadAppState(): Promise<AppState> {
    const [currentGame, roster, gameActions, seasonStats] = await Promise.all([
      this.loadCurrentGame(),
      this.loadRoster(),
      this.loadGameActions(),
      this.loadSeasonStats(),
    ]);

    return {
      currentGame,
      roster,
      gameActions,
      seasonStats,
    };
  }

  async clearGameActions(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.GAME_ACTIONS);
  }

  async exportGameData(gameId: string): Promise<string> {
    const actions = await this.loadGameActions();
    const gameActions = actions.filter(action => action.gameId === gameId);
    return JSON.stringify(gameActions, null, 2);
  }
}

export const storage = StorageService.getInstance();