import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Game, Player, Goalie, GameAction, AppState } from '../types';
import { storage } from '../services/storage';
import { StatsCalculator } from '../services/stats';

interface GameContextType {
  currentGame: Game | null;
  roster: { players: Player[]; goalies: Goalie[] };
  gameActions: GameAction[];
  seasonStats: any;
  
  // Game management
  createNewGame: (opponent: string, location: string) => Promise<void>;
  endCurrentGame: () => Promise<void>;
  
  // Player actions
  recordPlayerAction: (playerId: string, action: any) => Promise<void>;
  recordGoalieAction: (goalieId: string, action: any) => Promise<void>;
  
  // Undo functionality
  undoLastAction: (playerId?: string, goalieId?: string) => Promise<void>;
  
  // Roster management
  togglePlayerActive: (playerId: string) => Promise<void>;
  toggleGoalieActive: (goalieId: string) => Promise<void>;
  addPlayer: (name: string, jerseyNumber: number, position: string, isGoalie?: boolean) => Promise<void>;
  
  // Stats
  getPlayerStats: (playerId: string) => any;
  getGoalieStats: (goalieId: string) => any;
  getActivePlayers: () => any[];
  getActiveGoalies: () => any[];
  
  // Loading state
  isLoading: boolean;
  refreshData: () => Promise<void>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [appState, setAppState] = useState<AppState>({
    currentGame: null,
    roster: { players: [], goalies: [] },
    gameActions: [],
    seasonStats: { playerTotals: {}, goalieTotals: {}, games: [] },
  });
  
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const data = await storage.loadAppState();
      setAppState(data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveData = useCallback(async (newState: AppState) => {
    setAppState(newState);
    await Promise.all([
      storage.saveCurrentGame(newState.currentGame),
      storage.saveRoster(newState.roster),
      storage.saveGameActions(newState.gameActions),
      storage.saveSeasonStats(newState.seasonStats),
    ]);
  }, []);

  const createNewGame = useCallback(async (opponent: string, location: string) => {
    const newGame: Game = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      opponent,
      location: location as any,
      ourScore: 0,
      opponentScore: 0,
      period: 1,
      isComplete: false,
    };

    const newState = { ...appState, currentGame: newGame, gameActions: [] };
    await saveData(newState);
  }, [appState, saveData]);

  const endCurrentGame = useCallback(async () => {
    if (!appState.currentGame) return;

    const completedGame = { 
      ...appState.currentGame, 
      isComplete: true,
      gameActions: [...appState.gameActions]
    };
    const newSeasonStats = {
      ...appState.seasonStats,
      games: [...appState.seasonStats.games, completedGame],
    };

    const newState = {
      ...appState,
      currentGame: null,
      gameActions: [],
      seasonStats: newSeasonStats,
    };

    await saveData(newState);
  }, [appState, saveData]);

  const recordPlayerAction = useCallback(async (playerId: string, action: any) => {
    if (!appState.currentGame) return;

    const newAction: GameAction = {
      id: Date.now().toString(),
      gameId: appState.currentGame.id,
      timestamp: Date.now(),
      type: 'player',
      playerId,
      action,
    };

    const newState = {
      ...appState,
      gameActions: [...appState.gameActions, newAction],
    };

    await saveData(newState);
  }, [appState, saveData]);

  const recordGoalieAction = useCallback(async (goalieId: string, action: any) => {
    if (!appState.currentGame) return;

    const newAction: GameAction = {
      id: Date.now().toString(),
      gameId: appState.currentGame.id,
      timestamp: Date.now(),
      type: 'goalie',
      goalieId,
      action,
    };

    const newState = {
      ...appState,
      gameActions: [...appState.gameActions, newAction],
    };

    await saveData(newState);
  }, [appState, saveData]);

  const undoLastAction = useCallback(async (playerId?: string, goalieId?: string) => {
    let lastActionIndex = -1;

    if (playerId) {
      lastActionIndex = appState.gameActions.findLastIndex(
        action => action.type === 'player' && action.playerId === playerId
      );
    } else if (goalieId) {
      lastActionIndex = appState.gameActions.findLastIndex(
        action => action.type === 'goalie' && action.goalieId === goalieId
      );
    } else {
      lastActionIndex = appState.gameActions.length - 1;
    }

    if (lastActionIndex >= 0) {
      const newActions = [...appState.gameActions];
      newActions.splice(lastActionIndex, 1);
      
      const newState = { ...appState, gameActions: newActions };
      await saveData(newState);
    }
  }, [appState, saveData]);

  const togglePlayerActive = useCallback(async (playerId: string) => {
    const newRoster = {
      ...appState.roster,
      players: appState.roster.players.map(player =>
        player.id === playerId ? { ...player, isActive: !player.isActive } : player
      ),
    };

    const newState = { ...appState, roster: newRoster };
    await saveData(newState);
  }, [appState, saveData]);

  const toggleGoalieActive = useCallback(async (goalieId: string) => {
    const newRoster = {
      ...appState.roster,
      goalies: appState.roster.goalies.map(goalie =>
        goalie.id === goalieId ? { ...goalie, isActive: !goalie.isActive } : goalie
      ),
    };

    const newState = { ...appState, roster: newRoster };
    await saveData(newState);
  }, [appState, saveData]);

  const addPlayer = useCallback(async (name: string, jerseyNumber: number, position: string, isGoalie = false) => {
    const newPlayer = {
      id: Date.now().toString(),
      name,
      jerseyNumber,
      position: position as any,
      isActive: true,
      isGoalie,
    };

    const newRoster = isGoalie
      ? {
          ...appState.roster,
          goalies: [...appState.roster.goalies, newPlayer],
        }
      : {
          ...appState.roster,
          players: [...appState.roster.players, newPlayer],
        };

    const newState = { ...appState, roster: newRoster };
    await saveData(newState);
  }, [appState, saveData]);

  const getPlayerStats = useCallback((playerId: string) => {
    return StatsCalculator.calculatePlayerStats(appState.gameActions, playerId, appState.seasonStats);
  }, [appState.gameActions, appState.seasonStats]);

  const getGoalieStats = useCallback((goalieId: string) => {
    return StatsCalculator.calculateGoalieStats(appState.gameActions, goalieId, appState.seasonStats);
  }, [appState.gameActions, appState.seasonStats]);

  const getActivePlayers = useCallback(() => {
    return StatsCalculator.getActivePlayers(appState.roster.players, appState.gameActions, appState.gameActions);
  }, [appState.roster.players, appState.gameActions]);

  const getActiveGoalies = useCallback(() => {
    return StatsCalculator.getActiveGoalies(appState.roster.goalies, appState.gameActions, appState.gameActions);
  }, [appState.roster.goalies, appState.gameActions]);

  const value: GameContextType = {
    currentGame: appState.currentGame,
    roster: appState.roster,
    gameActions: appState.gameActions,
    seasonStats: appState.seasonStats,
    createNewGame,
    endCurrentGame,
    recordPlayerAction,
    recordGoalieAction,
    undoLastAction,
    togglePlayerActive,
    toggleGoalieActive,
    addPlayer,
    getPlayerStats,
    getGoalieStats,
    getActivePlayers,
    getActiveGoalies,
    isLoading,
    refreshData: loadData,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};