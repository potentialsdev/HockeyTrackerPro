import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Goalie, GoalieStats } from '../types';
import { LargeButton } from './LargeButton';
import { useGame } from '../context/GameContext';
import { StatsCalculator } from '../services/stats';

interface GoalieCardProps {
  goalie: Goalie;
  stats: GoalieStats;
}

export const GoalieCard: React.FC<GoalieCardProps> = ({ goalie, stats }) => {
  const { recordGoalieAction, undoLastAction } = useGame();

  const handleGoalieAction = (actionType: string) => {
    const action = { type: actionType };
    recordGoalieAction(goalie.id, action);
  };

  const handleUndo = () => {
    undoLastAction(undefined, goalie.id);
  };

  const savePercentage = StatsCalculator.calculateSavePercentage(stats);
  const saves = stats.shotsAgainst - stats.goalsAgainst;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.jerseyNumber}>#{goalie.jerseyNumber}</Text>
        <Text style={styles.goalieName}>{goalie.name}</Text>
        <Text style={styles.goalieLabel}>GOALIE</Text>
      </View>

      <View style={styles.statsRow}>
        <Text style={styles.statLabel}>SA: {stats.shotsAgainst}</Text>
        <Text style={styles.statLabel}>GA: {stats.goalsAgainst}</Text>
        <Text style={styles.statLabel}>SSGA: {stats.shortHandedGoalsAgainst}</Text>
        <Text style={styles.statLabel}>PPGA: {stats.powerPlayGoalsAgainst}</Text>
        <Text style={styles.statLabel}>SV: {saves}</Text>
        <Text style={styles.statLabel}>SV%: {savePercentage}%</Text>
      </View>

      <View style={styles.buttonGrid}>
        <LargeButton
          title="SHOT AGAINST"
          color="primary"
          size="large"
          count={stats.shotsAgainst}
          onPress={() => handleGoalieAction('shotAgainst')}
        />
        <LargeButton
          title="GOAL AGAINST"
          color="primary"
          size="large"
          count={stats.goalsAgainst}
          onPress={() => handleGoalieAction('goalAgainst')}
        />
        <LargeButton
          title="SH GOAL AGAINST"
          color="primary"
          size="large"
          count={stats.shortHandedGoalsAgainst}
          onPress={() => handleGoalieAction('shortHandedGoalAgainst')}
        />
        <LargeButton
          title="PP GOAL AGAINST"
          color="primary"
          size="large"
          count={stats.powerPlayGoalsAgainst}
          onPress={() => handleGoalieAction('powerPlayGoalAgainst')}
        />
        <LargeButton
          title="MINUTE"
          color="secondary"
          size="large"
          count={stats.minutesPlayed}
          onPress={() => handleGoalieAction('minutePlayed')}
        />
        <LargeButton
          title="UNDO"
          color="secondary"
          size="large"
          onPress={handleUndo}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  jerseyNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0066CC',
    minWidth: 40,
  },
  goalieName: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 8,
  },
  goalieLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: 'bold',
    backgroundColor: '#FFE4B5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    paddingVertical: 8,
    backgroundColor: '#FFF5EE',
    borderRadius: 8,
  },
  statLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});