import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useGame } from '../context/GameContext';
import { LargeButton } from './LargeButton';

interface ScoreboardHeaderProps {
  onEndGame?: () => void;
  onNewGame?: () => void;
}

export const ScoreboardHeader: React.FC<ScoreboardHeaderProps> = ({ 
  onEndGame,
  onNewGame 
}) => {
  const { currentGame } = useGame();

  if (!currentGame) {
    return (
      <View style={styles.noGameContainer}>
        <Text style={styles.noGameText}>No Active Game</Text>
        {onNewGame && (
          <LargeButton
            title="START NEW GAME"
            color="success"
            size="large"
            onPress={onNewGame}
          />
        )}
      </View>
    );
  }

  const periodText = currentGame.period === 4 ? 'OT' : `${currentGame.period}st`;

  return (
    <View style={styles.container}>
      <View style={styles.scoreSection}>
        <Text style={styles.teamName}>HOME</Text>
        <Text style={styles.score}>{currentGame.ourScore}</Text>
      </View>

      <View style={styles.gameInfo}>
        <Text style={styles.period}>PERIOD {currentGame.period}</Text>
        <Text style={styles.opponent}>vs {currentGame.opponent}</Text>
        <Text style={styles.location}>
          {currentGame.location.toUpperCase()}
        </Text>
      </View>

      <View style={styles.scoreSection}>
        <Text style={styles.teamName}>OPPONENT</Text>
        <Text style={styles.score}>{currentGame.opponentScore}</Text>
      </View>

      {onEndGame && (
        <LargeButton
          title="END GAME"
          color="danger"
          size="medium"
          onPress={onEndGame}
          style={styles.endGameButton}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1A1A1A',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: '#333',
  },
  scoreSection: {
    alignItems: 'center',
    minWidth: 80,
  },
  teamName: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  score: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  gameInfo: {
    alignItems: 'center',
    flex: 1,
  },
  period: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 4,
  },
  opponent: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  location: {
    fontSize: 14,
    color: '#CCCCCC',
  },
  endGameButton: {
    marginLeft: 16,
    minWidth: 100,
  },
  noGameContainer: {
    backgroundColor: '#1A1A1A',
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noGameText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 16,
  },
});