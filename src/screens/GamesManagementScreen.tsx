import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  Share,
} from 'react-native';
import { useGame } from '../context/GameContext';
import { StatsCalculator } from '../services/stats';
import { Ionicons } from '@expo/vector-icons';

export const GamesManagementScreen: React.FC = () => {
  const { seasonStats, roster, gameActions } = useGame();
  const [games, setGames] = useState(seasonStats.games || []);

  useEffect(() => {
    setGames(seasonStats.games || []);
  }, [seasonStats.games]);

  const calculateGameStats = (game: any) => {
    const gameActions = game.gameActions || [];

    // Calculate player stats for this game
    const playerStats = roster.players
      .filter(player => player.isActive)
      .map(player => ({
        player,
        stats: StatsCalculator.calculatePlayerStatsForGame(gameActions, player.id),
      }));

    // Calculate goalie stats for this game
    const goalieStats = roster.goalies
      .filter(goalie => goalie.isActive)
      .map(goalie => ({
        goalie,
        stats: StatsCalculator.calculateGoalieStatsForGame(gameActions, goalie.id),
      }));

    // Calculate team totals from actual goals scored
    const teamGoals = gameActions.filter(
      action => action.type === 'player' && action.action.type === 'goal'
    ).length;

    const teamTotals = {
      goals: teamGoals,
      shots: playerStats.reduce((sum, { stats }) => sum + (stats?.shots || 0), 0),
      assists: playerStats.reduce((sum, { stats }) => sum + (stats?.assists || 0), 0),
    };

    return {
      playerStats,
      goalieStats,
      teamTotals,
    };
  };

  const exportGameToCSV = async (game: any) => {
    try {
      const { playerStats, goalieStats, teamTotals } = calculateGameStats(game);

      // Game info header
      let csvContent = "Game Summary\n";
      csvContent += `Game: ${game.opponent} - ${game.location}\n`;
      csvContent += `Date: ${game.date}\n`;
      csvContent += `Final Score: ${teamTotals.goals} - ${game.opponentScore}\n\n`;

      // Player stats
      csvContent += "PLAYER STATISTICS\n";
      csvContent += "Player,G,A,S,HF,HA,PIM,FW,FL,PPG,SHG,PPGA,+/-\n";
      
      playerStats.forEach(({ player, stats }) => {
        csvContent += `"#${player.jerseyNumber} ${player.name}",${stats?.goals || 0},${stats?.assists || 0},${stats?.shots || 0},${stats?.hitsFor || 0},${stats?.hitsAgainst || 0},${stats?.pim || 0},${stats?.faceoffsWon || 0},${stats?.faceoffsLost || 0},${stats?.ppg || 0},${stats?.shg || 0},${stats?.ppga || 0},${stats?.plusMinus || 0}\n`;
      });

      csvContent += `"TOTALS",${teamTotals.goals},${teamTotals.assists},${teamTotals.shots},${playerStats.reduce((sum, { stats }) => sum + (stats?.hitsFor || 0), 0)},${playerStats.reduce((sum, { stats }) => sum + (stats?.hitsAgainst || 0), 0)},${playerStats.reduce((sum, { stats }) => sum + (stats?.pim || 0), 0)},${playerStats.reduce((sum, { stats }) => sum + (stats?.faceoffsWon || 0), 0)},${playerStats.reduce((sum, { stats }) => sum + (stats?.faceoffsLost || 0), 0)},${playerStats.reduce((sum, { stats }) => sum + (stats?.ppg || 0), 0)},${playerStats.reduce((sum, { stats }) => sum + (stats?.shg || 0), 0)},${playerStats.reduce((sum, { stats }) => sum + (stats?.ppga || 0), 0)},${playerStats.reduce((sum, { stats }) => sum + (stats?.plusMinus || 0), 0)}\n\n`;

      // Goalie stats
      csvContent += "GOALIE STATISTICS\n";
      csvContent += "Goalie,SA,GA,SSGA,PPGA,SV,SV%\n";
      
      goalieStats.forEach(({ goalie, stats }) => {
        const saves = (stats?.shotsAgainst || 0) - (stats?.goalsAgainst || 0);
        const savePercentage = stats?.shotsAgainst > 0 
          ? (((stats.shotsAgainst - stats.goalsAgainst) / stats.shotsAgainst) * 100).toFixed(1)
          : "0.0";
        csvContent += `"#${goalie.jerseyNumber} ${goalie.name}",${stats?.shotsAgainst || 0},${stats?.goalsAgainst || 0},${stats?.shortHandedGoalsAgainst || 0},${stats?.powerPlayGoalsAgainst || 0},${saves},"${savePercentage}%"\n`;
      });

      if (Platform.OS === 'web') {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `GameSummary_${game.opponent}_${game.date.replace(/\//g, '-')}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const fileName = `GameSummary_${game.opponent}_${game.date.replace(/\//g, '-')}.csv`;
        await Share.share({
          message: csvContent,
          title: fileName,
          url: `data:text/csv;charset=utf-8,${encodeURIComponent(csvContent)}`,
        });
      }
      
    } catch (error) {
      Alert.alert('Export Failed', error.message);
    }
  };

  const deleteGame = (game: any) => {
    Alert.alert(
      'Delete Game',
      `Are you sure you want to delete the game against ${game.opponent} on ${game.date}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // This would need to be implemented in the context
            Alert.alert('Delete Game', 'Game deletion functionality to be implemented');
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (games.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={64} color="#ccc" />
          <Text style={styles.emptyTitle}>No Games Created</Text>
          <Text style={styles.emptyText}>Start tracking your first game to see it here</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Games Management</Text>
        <Text style={styles.subtitle}>{games.length} games tracked</Text>
      </View>

      <View style={styles.gamesList}>
        {games.map((game, index) => (
          <View key={game.id} style={styles.gameCard}>
            <View style={styles.gameHeader}>
              <View style={styles.gameInfo}>
                <Text style={styles.gameTitle}>Game #{games.length - index}</Text>
                <Text style={styles.opponent}>{game.opponent}</Text>
                <Text style={styles.date}>{formatDate(game.date)}</Text>
                <Text style={styles.location}>{game.location}</Text>
              </View>
              <View style={styles.scoreContainer}>
                <Text style={styles.score}>
                  Hawks {game.ourScore || 0} - {game.opponentScore || 0} {game.opponent}
                </Text>
                <Text style={[styles.status, game.isComplete ? styles.completed : styles.inProgress]}>
                  {game.isComplete ? 'Completed' : 'In Progress'}
                </Text>
              </View>
            </View>

            <View style={styles.gameActions}>
              <TouchableOpacity 
                style={[styles.actionButton, !game.gameActions && styles.disabledButton]}
                onPress={() => game.gameActions && exportGameToCSV(game)}
                disabled={!game.gameActions}
              >
                <Ionicons name="download-outline" size={16} color={game.gameActions ? "#0066CC" : "#ccc"} />
                <Text style={[styles.actionButtonText, !game.gameActions && styles.disabledButtonText]}>
                  {game.gameActions ? 'Export' : 'No Data'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => deleteGame(game)}
              >
                <Ionicons name="trash-outline" size={16} color="#FF3B30" />
                <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  gamesList: {
    padding: 16,
  },
  gameCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  gameInfo: {
    flex: 1,
  },
  gameTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  opponent: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 2,
  },
  date: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  location: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  scoreContainer: {
    alignItems: 'flex-end',
  },
  score: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  status: {
    fontSize: 12,
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  completed: {
    backgroundColor: '#34C759',
    color: '#fff',
  },
  inProgress: {
    backgroundColor: '#FF9500',
    color: '#fff',
  },
  gameActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  actionButtonText: {
    fontSize: 12,
    color: '#0066CC',
    marginLeft: 4,
  },
  deleteButton: {
    borderColor: '#FF3B30',
  },
  deleteButtonText: {
    color: '#FF3B30',
  },
  disabledButton: {
    borderColor: '#e0e0e0',
    backgroundColor: '#f5f5f5',
  },
  disabledButtonText: {
    color: '#ccc',
  },
});