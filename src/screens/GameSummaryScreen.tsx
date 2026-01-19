import React from 'react';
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

export const GameSummaryScreen: React.FC = () => {
  const { currentGame, roster, gameActions } = useGame();

  if (!currentGame) {
    return (
      <View style={styles.container}>
        <Text style={styles.noGameText}>No active game</Text>
      </View>
    );
  }

  // Calculate player stats
  const playerStats = roster.players
    .filter(player => player.isActive)
    .map(player => ({
      player,
      stats: StatsCalculator.calculatePlayerStats(gameActions, player.id),
    }));

  // Calculate goalie stats
  const goalieStats = roster.goalies
    .filter(goalie => goalie.isActive)
    .map(goalie => ({
      goalie,
      stats: StatsCalculator.calculateGoalieStats(gameActions, goalie.id),
      savePercentage: StatsCalculator.calculateSavePercentage(
        StatsCalculator.calculateGoalieStats(gameActions, goalie.id)
      ),
    }));

  // Calculate team totals
  const teamTotals = {
    goals: playerStats.reduce((sum, { stats }) => sum + stats.goals, 0),
    shots: playerStats.reduce((sum, { stats }) => sum + stats.shots, 0),
    hitsFor: playerStats.reduce((sum, { stats }) => sum + stats.hitsFor, 0),
    hitsAgainst: playerStats.reduce((sum, { stats }) => sum + stats.hitsAgainst, 0),
    faceoffsWon: playerStats.reduce((sum, { stats }) => sum + stats.faceoffsWon, 0),
    faceoffsLost: playerStats.reduce((sum, { stats }) => sum + stats.faceoffsLost, 0),
    pim: playerStats.reduce((sum, { stats }) => sum + stats.pim, 0),
  };

  const exportToCSV = async () => {
    try {
      // Game info header
      let csvContent = "Game Summary\n";
      csvContent += `Game: ${currentGame.opponent} - ${currentGame.location}\n`;
      csvContent += `Date: ${currentGame.date}\n`;
      csvContent += `Final Score: ${teamTotals.goals} - ${currentGame.opponentScore}\n\n`;

      // Player stats
      csvContent += "PLAYER STATISTICS\n";
      csvContent += "Player,G,A,S,HF,HA,PIM,FW,FL,PPG,SHG,PPGA,+/-\n";
      
      playerStats.forEach(({ player, stats }) => {
        csvContent += `"#${player.jerseyNumber} ${player.name}",${stats.goals},${stats.assists},${stats.shots},${stats.hitsFor},${stats.hitsAgainst},${stats.pim},${stats.faceoffsWon},${stats.faceoffsLost},${stats.ppg},${stats.shg},${stats.ppga},${stats.plusMinus}\n`;
      });

      csvContent += `"TOTALS",${teamTotals.goals},${playerStats.reduce((sum, { stats }) => sum + stats.assists, 0)},${teamTotals.shots},${teamTotals.hitsFor},${teamTotals.hitsAgainst},${teamTotals.pim},${teamTotals.faceoffsWon},${teamTotals.faceoffsLost},${playerStats.reduce((sum, { stats }) => sum + stats.plusMinus, 0)}\n\n`;

      // Goalie stats
      csvContent += "GOALIE STATISTICS\n";
      csvContent += "Goalie,SA,GA,SSGA,PPGA,SV,SV%\n";
      
      goalieStats.forEach(({ goalie, stats, savePercentage }) => {
        const saves = stats.shotsAgainst - stats.goalsAgainst;
        csvContent += `"#${goalie.jerseyNumber} ${goalie.name}",${stats.shotsAgainst},${stats.goalsAgainst},${stats.shortHandedGoalsAgainst},${stats.powerPlayGoalsAgainst},${saves},"${savePercentage}%"\n`;
      });

      if (Platform.OS === 'web') {
        // Web download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `GameSummary_${currentGame.opponent}_${currentGame.date.replace(/\//g, '-')}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // Mobile sharing
        const fileName = `GameSummary_${currentGame.opponent}_${currentGame.date.replace(/\//g, '-')}.csv`;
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

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Game Summary</Text>
        <TouchableOpacity style={styles.exportButton} onPress={exportToCSV}>
          <Text style={styles.exportButtonText}>Export to CSV</Text>
        </TouchableOpacity>
        
        <View style={styles.gameInfo}>
          <Text style={styles.gameTitle}>
            {currentGame.opponent} - {currentGame.location}
          </Text>
          <Text style={styles.gameDate}>{currentGame.date}</Text>
          <Text style={styles.score}>
            Final Score: {teamTotals.goals} - {currentGame.opponentScore}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Player Statistics</Text>
          <ScrollView horizontal>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.cell, styles.headerCell, { width: 100 }]}>Player</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 40 }]}>G</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 40 }]}>A</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 40 }]}>S</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 40 }]}>HF</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 40 }]}>HA</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 40 }]}>PIM</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 40 }]}>FW</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 40 }]}>FL</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 40 }]}>PPG</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 40 }]}>SHG</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 40 }]}>PPGA</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 50 }]}>+/-</Text>
              </View>
              
              {playerStats.map(({ player, stats }) => (
                <View key={player.id} style={styles.tableRow}>
                  <Text style={[styles.cell, { width: 100 }]}>
                    #{player.jerseyNumber} {player.name}
                  </Text>
                  <Text style={[styles.cell, { width: 40 }]}>{stats.goals}</Text>
                  <Text style={[styles.cell, { width: 40 }]}>{stats.assists}</Text>
                  <Text style={[styles.cell, { width: 40 }]}>{stats.shots}</Text>
                  <Text style={[styles.cell, { width: 40 }]}>{stats.hitsFor}</Text>
                  <Text style={[styles.cell, { width: 40 }]}>{stats.hitsAgainst}</Text>
                  <Text style={[styles.cell, { width: 40 }]}>{stats.pim}</Text>
                  <Text style={[styles.cell, { width: 40 }]}>{stats.faceoffsWon}</Text>
                  <Text style={[styles.cell, { width: 40 }]}>{stats.faceoffsLost}</Text>
                  <Text style={[styles.cell, { width: 40 }]}>{stats.ppg}</Text>
                  <Text style={[styles.cell, { width: 40 }]}>{stats.shg}</Text>
                  <Text style={[styles.cell, { width: 40 }]}>{stats.ppga}</Text>
                  <Text style={[styles.cell, { width: 50 }]}>{stats.plusMinus}</Text>
                </View>
              ))}
              
              <View style={styles.tableRow}>
                <Text style={[styles.cell, styles.totalCell, { width: 100 }]}>TOTALS</Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>{teamTotals.goals}</Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {playerStats.reduce((sum, { stats }) => sum + stats.assists, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>{teamTotals.shots}</Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>{teamTotals.hitsFor}</Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>{teamTotals.hitsAgainst}</Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>{teamTotals.pim}</Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>{teamTotals.faceoffsWon}</Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>{teamTotals.faceoffsLost}</Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {playerStats.reduce((sum, { stats }) => sum + stats.ppg, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {playerStats.reduce((sum, { stats }) => sum + stats.shg, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {playerStats.reduce((sum, { stats }) => sum + stats.ppga, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 50 }]}>
                  {playerStats.reduce((sum, { stats }) => sum + stats.plusMinus, 0)}
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Goalie Statistics</Text>
          <ScrollView horizontal>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.cell, styles.headerCell, { width: 100 }]}>Goalie</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 60 }]}>SA</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 60 }]}>GA</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 60 }]}>SSGA</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 60 }]}>PPGA</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 60 }]}>SV</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 60 }]}>SV%</Text>
              </View>
              
              {goalieStats.map(({ goalie, stats, savePercentage }) => (
                <View key={goalie.id} style={styles.tableRow}>
                  <Text style={[styles.cell, { width: 100 }]}>
                    #{goalie.jerseyNumber} {goalie.name}
                  </Text>
                  <Text style={[styles.cell, { width: 60 }]}>{stats.shotsAgainst}</Text>
                  <Text style={[styles.cell, { width: 60 }]}>{stats.goalsAgainst}</Text>
                  <Text style={[styles.cell, { width: 60 }]}>{stats.shortHandedGoalsAgainst}</Text>
                  <Text style={[styles.cell, { width: 60 }]}>{stats.powerPlayGoalsAgainst}</Text>
                  <Text style={[styles.cell, { width: 60 }]}>
                    {stats.shotsAgainst - stats.goalsAgainst}
                  </Text>
                  <Text style={[styles.cell, { width: 60 }]}>{savePercentage}%</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Team Totals</Text>
          <View style={styles.teamTotals}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Goals Scored:</Text>
              <Text style={styles.totalValue}>{teamTotals.goals}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Shots Taken:</Text>
              <Text style={styles.totalValue}>{teamTotals.shots}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Goals Against:</Text>
              <Text style={styles.totalValue}>{currentGame.opponentScore}</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  gameInfo: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 2,
  },
  gameTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  gameDate: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 8,
  },
  score: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#007bff',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  table: {
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 1,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#007bff',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  cell: {
    padding: 10,
    textAlign: 'center',
    fontSize: 14,
  },
  headerCell: {
    color: '#fff',
    fontWeight: 'bold',
  },
  totalCell: {
    fontWeight: 'bold',
    backgroundColor: '#f0f0f0',
  },
  teamTotals: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    elevation: 1,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007bff',
  },
  exportButton: {
    backgroundColor: '#28a745',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  exportButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default GameSummaryScreen;