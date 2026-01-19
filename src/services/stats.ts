import { GameAction, PlayerStats, GoalieStats, Player, Goalie } from '../types';

export class StatsCalculator {
  static calculatePlayerStats(actions: GameAction[], playerId: string): PlayerStats {
    const playerActions = actions.filter(
      action => action.type === 'player' && action.playerId === playerId
    );

    const stats: PlayerStats = {
      playerId,
      goals: 0,
      assists: 0,
      shots: 0,
      hitsFor: 0,
      hitsAgainst: 0,
      pim: 0,
      faceoffsWon: 0,
      faceoffsLost: 0,
      plusMinus: 0,
      ppg: 0,
      shg: 0,
      ppga: 0,
    };

    playerActions.forEach(action => {
      if (action.type === 'player' && action.action) {
        switch (action.action.type) {
          case 'goal':
            stats.goals++;
            if (action.action.isPowerPlay) stats.ppg++;
            if (action.action.isShortHanded) stats.shg++;
            break;
          case 'assist':
            stats.assists++;
            break;
          case 'shot':
            stats.shots++;
            break;
          case 'hitFor':
            stats.hitsFor++;
            break;
          case 'hitAgainst':
            stats.hitsAgainst++;
            break;
          case 'faceoffWon':
            stats.faceoffsWon++;
            break;
          case 'faceoffLost':
            stats.faceoffsLost++;
            break;
          case 'pim':
            stats.pim += action.action.minutes;
            break;
          case 'plus':
            stats.plusPlus++;
            break;
          case 'minus':
            stats.plusMinus--;
            break;
        }
      }
    });

    return stats;
  }

  static calculateGoalieStats(actions: GameAction[], goalieId: string): GoalieStats {
    const goalieActions = actions.filter(
      action => action.type === 'goalie' && action.goalieId === goalieId
    );

    const stats: GoalieStats = {
      goalieId,
      shotsAgainst: 0,
      goalsAgainst: 0,
      shortHandedGoalsAgainst: 0,
      powerPlayGoalsAgainst: 0,
      minutesPlayed: 0,
    };

    goalieActions.forEach(action => {
      if (action.type === 'goalie' && action.action) {
        switch (action.action.type) {
          case 'shotAgainst':
            stats.shotsAgainst++;
            break;
          case 'goalAgainst':
            stats.goalsAgainst++;
            break;
          case 'shortHandedGoalAgainst':
            stats.shortHandedGoalsAgainst++;
            break;
          case 'powerPlayGoalAgainst':
            stats.powerPlayGoalsAgainst++;
            break;
          case 'shortHandedGoalAgainst':
            stats.shortHandedGoalsAgainst++;
            break;
          case 'powerPlayGoalAgainst':
            stats.powerPlayGoalsAgainst++;
            break;
          case 'minutePlayed':
            stats.minutesPlayed++;
            break;
        }
      }
    });

    return stats;
  }

  static calculateSavePercentage(goalieStats: GoalieStats): number {
    if (goalieStats.shotsAgainst === 0) return 0;
    const saves = goalieStats.shotsAgainst - goalieStats.goalsAgainst;
    return Math.round((saves / goalieStats.shotsAgainst) * 1000) / 10;
  }

  static calculatePoints(playerStats: PlayerStats): number {
    return playerStats.goals + playerStats.assists;
  }

  static getLastAction(actions: GameAction[]): GameAction | null {
    if (actions.length === 0) return null;
    return actions[actions.length - 1];
  }

  static canUndoLastAction(actions: GameAction[], playerId?: string, goalieId?: string): boolean {
    const lastAction = this.getLastAction(actions);
    if (!lastAction) return false;

    if (playerId && lastAction.type === 'player' && lastAction.playerId === playerId) {
      return true;
    }

    if (goalieId && lastAction.type === 'goalie' && lastAction.goalieId === goalieId) {
      return true;
    }

    return false;
  }

  static formatMinutes(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}`;
    }
    return `${mins}m`;
  }

  static calculatePlayerStatsForGame(gameActions: GameAction[], playerId: string): PlayerStats {
    return this.calculatePlayerStats(gameActions, playerId);
  }

  static calculateGoalieStatsForGame(gameActions: GameAction[], goalieId: string): GoalieStats {
    return this.calculateGoalieStats(gameActions, goalieId);
  }

  static calculateSeasonPlayerStats(allActions: GameAction[], playerId: string): PlayerStats {
    const playerActions = allActions.filter(
      action => action.type === 'player' && action.playerId === playerId
    );

    const stats: PlayerStats = {
      playerId,
      goals: 0,
      assists: 0,
      shots: 0,
      hitsFor: 0,
      hitsAgainst: 0,
      pim: 0,
      faceoffsWon: 0,
      faceoffsLost: 0,
      plusMinus: 0,
      ppg: 0,
      shg: 0,
      ppga: 0,
    };

    playerActions.forEach(action => {
      if (action.type === 'player' && action.action) {
        switch (action.action.type) {
          case 'goal':
            stats.goals++;
            if (action.action.isPowerPlay) stats.ppg++;
            if (action.action.isShortHanded) stats.shg++;
            break;
          case 'assist':
            stats.assists++;
            break;
          case 'shot':
            stats.shots++;
            break;
          case 'hitFor':
            stats.hitsFor++;
            break;
          case 'hitAgainst':
            stats.hitsAgainst++;
            break;
          case 'faceoffWon':
            stats.faceoffsWon++;
            break;
          case 'faceoffLost':
            stats.faceoffsLost++;
            break;
          case 'pim':
            stats.pim += action.action.minutes;
            break;
          case 'plus':
            stats.plusPlus++;
            break;
          case 'minus':
            stats.plusMinus--;
            break;
        }
      }
    });

    return stats;
  }

  static calculateSeasonGoalieStats(allActions: GameAction[], goalieId: string): GoalieStats {
    const goalieActions = allActions.filter(
      action => action.type === 'goalie' && action.goalieId === goalieId
    );

    const stats: GoalieStats = {
      goalieId,
      shotsAgainst: 0,
      goalsAgainst: 0,
      shortHandedGoalsAgainst: 0,
      powerPlayGoalsAgainst: 0,
      minutesPlayed: 0,
    };

    goalieActions.forEach(action => {
      if (action.type === 'goalie' && action.action) {
        switch (action.action.type) {
          case 'shotAgainst':
            stats.shotsAgainst++;
            break;
          case 'goalAgainst':
            stats.goalsAgainst++;
            break;
          case 'minutePlayed':
            stats.minutesPlayed++;
            break;
        }
      }
    });

    return stats;
  }

  static getActivePlayers(players: Player[], gameActions: GameAction[], allActions: GameAction[] = []): { player: Player; stats: PlayerStats; seasonStats: PlayerStats }[] {
    return players
      .filter(player => player.isActive)
      .map(player => ({
        player,
        stats: this.calculatePlayerStats(gameActions, player.id),
        seasonStats: this.calculateSeasonPlayerStats(allActions, player.id)
      }))
      .sort((a, b) => a.player.jerseyNumber - b.player.jerseyNumber);
  }

  static getActiveGoalies(goalies: Goalie[], gameActions: GameAction[], allActions: GameAction[] = []): { goalie: Goalie; stats: GoalieStats; seasonStats: GoalieStats }[] {
    return goalies
      .filter(goalie => goalie.isActive)
      .map(goalie => ({
        goalie,
        stats: this.calculateGoalieStats(gameActions, goalie.id),
        seasonStats: this.calculateSeasonGoalieStats(allActions, goalie.id)
      }))
      .sort((a, b) => a.goalie.jerseyNumber - b.goalie.jerseyNumber);
  }
}