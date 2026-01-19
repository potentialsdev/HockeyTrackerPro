import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Player, PlayerStats } from '../types';
import { LargeButton } from './LargeButton';
import { useGame } from '../context/GameContext';

interface PlayerCardProps {
  player: Player;
  stats: PlayerStats;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({ player, stats }) => {
  const { recordPlayerAction, undoLastAction } = useGame();

  const handlePlayerAction = (actionType: string, additionalData?: any) => {
    const action = {
      type: actionType,
      ...additionalData,
    };
    recordPlayerAction(player.id, action);
  };

  const handleUndo = () => {
    undoLastAction(player.id);
  };

  const points = stats.goals + stats.assists;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.jerseyNumber}>#{player.jerseyNumber}</Text>
        <Text style={styles.playerName}>{player.name}</Text>
        <Text style={styles.position}>{player.position}</Text>
      </View>

      <View style={styles.statsRow}>
        <Text style={styles.statLabel}>G: {stats.goals}</Text>
        <Text style={styles.statLabel}>A: {stats.assists}</Text>
        <Text style={styles.statLabel}>S: {stats.shots}</Text>
        <Text style={styles.statLabel}>HF: {stats.hitsFor}</Text>
        <Text style={styles.statLabel}>HA: {stats.hitsAgainst}</Text>
        <Text style={styles.statLabel}>FW: {stats.faceoffsWon}</Text>
        <Text style={styles.statLabel}>FL: {stats.faceoffsLost}</Text>
        <Text style={styles.statLabel}>PIM: {stats.pim}</Text>
        <Text style={styles.statLabel}>+/-: {stats.plusMinus}</Text>
      </View>

      <View style={styles.buttonGrid}>
        <LargeButton
          title="GOAL"
          color="primary"
          size="large"
          count={stats.goals}
          onPress={() => handlePlayerAction('goal')}
        />
        <LargeButton
          title="ASSIST"
          color="primary"
          size="large"
          count={stats.assists}
          onPress={() => handlePlayerAction('assist')}
        />
        <LargeButton
          title="SHOT"
          color="primary"
          size="large"
          count={stats.shots}
          onPress={() => handlePlayerAction('shot')}
        />
        <LargeButton
          title="FACEOFF WIN"
          color="primary"
          size="large"
          count={stats.faceoffsWon}
          onPress={() => handlePlayerAction('faceoffWon')}
        />
        <LargeButton
          title="FACEOFF LOST"
          color="primary"
          size="large"
          count={stats.faceoffsLost}
          onPress={() => handlePlayerAction('faceoffLost')}
        />
        <LargeButton
          title="HIT FOR"
          color="primary"
          size="large"
          count={stats.hitsFor}
          onPress={() => handlePlayerAction('hitFor')}
        />
        <LargeButton
          title="HIT AGAINST"
          color="primary"
          size="large"
          count={stats.hitsAgainst}
          onPress={() => handlePlayerAction('hitAgainst')}
        />
        <LargeButton
          title="+"
          color="success"
          size="large"
          onPress={() => handlePlayerAction('plus')}
        />
        <LargeButton
          title="-"
          color="success"
          size="large"
          onPress={() => handlePlayerAction('minus')}
        />
        <LargeButton
          title="PIM"
          color="warning"
          size="large"
          count={stats.pim}
          onPress={() => handlePlayerAction('pim', { minutes: 2 })}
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
  playerName: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 8,
  },
  position: {
    fontSize: 16,
    color: '#666',
    fontWeight: 'bold',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    paddingVertical: 8,
    backgroundColor: '#F5F5F5',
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