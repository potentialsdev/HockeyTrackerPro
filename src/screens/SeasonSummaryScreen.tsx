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

export const SeasonSummaryScreen: React.FC = () => {
  const { roster, gameActions, seasonStats } = useGame();

  // Calculate season totals for all players
  const seasonPlayerStats = roster.players.map(player => ({
    player,
    stats: StatsCalculator.calculateSeasonPlayerStats(gameActions, player.id),
  }));

  // Calculate season totals for all goalies
  const seasonGoalieStats = roster.goalies.map(goalie => ({
    goalie,
    stats: StatsCalculator.calculateSeasonGoalieStats(gameActions, goalie.id),
    savePercentage: StatsCalculator.calculateSavePercentage(
      StatsCalculator.calculateSeasonGoalieStats(gameActions, goalie.id)
    ),
  }));

  // Calculate season totals
  const seasonTotals = {
    totalGames: seasonStats.games.length,
    totalWins: seasonStats.games.filter(game => game.ourScore > game.opponentScore).length,
    totalLosses: seasonStats.games.filter(game => game.ourScore < game.opponentScore).length,
    totalTies: seasonStats.games.filter(game => game.ourScore === game.opponentScore).length,
    totalGoalsFor: seasonPlayerStats.reduce((sum, { stats }) => sum + stats.goals, 0),
    totalGoalsAgainst: seasonStats.games.reduce((sum, game) => sum + game.opponentScore, 0),
    totalShotsFor: seasonPlayerStats.reduce((sum, { stats }) => sum + stats.shots, 0),
    totalShotsAgainst: seasonGoalieStats.reduce((sum, { stats }) => sum + stats.shotsAgainst, 0),
  };

  const exportToCSV = async () => {
    try {
      let csvContent = 'SEASON SUMMARY\n';
      csvContent += `Total Games,${seasonTotals.totalGames}\n`;
      csvContent += `Wins,${seasonTotals.totalWins}\n`;
      csvContent += `Losses,${seasonTotals.totalLosses}\n`;
      csvContent += `Ties,${seasonTotals.totalTies}\n`;
      csvContent += `Record,${seasonTotals.totalWins}-${seasonTotals.totalLosses}-${seasonTotals.totalTies}\n`;
      csvContent += `Goals For,${seasonTotals.totalGoalsFor}\n`;
      csvContent += `Goals Against,${seasonTotals.totalGoalsAgainst}\n`;
      csvContent += `Shots For,${seasonTotals.totalShotsFor}\n`;
      csvContent += `Shots Against,${seasonTotals.totalShotsAgainst}\n\n`;

      // Player statistics
      csvContent += 'PLAYER STATISTICS\n';
      csvContent += 'Player,G,A,S,HF,HA,PIM,FW,FL,+/-\n';
      
      seasonPlayerStats.forEach(({ player, stats }) => {
        csvContent += `"#${player.jerseyNumber} ${player.name}",${stats.goals},${stats.assists},${stats.shots},${stats.hitsFor},${stats.hitsAgainst},${stats.pim},${stats.faceoffsWon},${stats.faceoffsLost},${stats.plusMinus}\n`;
      });

      csvContent += `"TOTALS",${seasonPlayerStats.reduce((sum, { stats }) => sum + stats.goals, 0)},${seasonPlayerStats.reduce((sum, { stats }) => sum + stats.assists, 0)},${seasonPlayerStats.reduce((sum, { stats }) => sum + stats.shots, 0)},${seasonPlayerStats.reduce((sum, { stats }) => sum + stats.hitsFor, 0)},${seasonPlayerStats.reduce((sum, { stats }) => sum + stats.hitsAgainst, 0)},${seasonPlayerStats.reduce((sum, { stats }) => sum + stats.pim, 0)},${seasonPlayerStats.reduce((sum, { stats }) => sum + stats.faceoffsWon, 0)},${seasonPlayerStats.reduce((sum, { stats }) => sum + stats.faceoffsLost, 0)},${seasonPlayerStats.reduce((sum, { stats }) => sum + stats.plusMinus, 0)}\n\n`;

      // Goalie statistics
      csvContent += 'GOALIE STATISTICS\n';
      csvContent += 'Goalie,SA,GA,SSGA,PPGA,SV,SV%\n';
      
      seasonGoalieStats.forEach(({ goalie, stats, savePercentage }) => {
        const saves = stats.shotsAgainst - stats.goalsAgainst;
        csvContent += `"#${goalie.jerseyNumber} ${goalie.name}",${stats.shotsAgainst},${stats.goalsAgainst},${stats.shortHandedGoalsAgainst},${stats.powerPlayGoalsAgainst},${saves},"${savePercentage}%"\n`;
      });

      if (Platform.OS === 'web') {
        // Web download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `SeasonSummary_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // Mobile sharing
        const fileName = `SeasonSummary_${new Date().toISOString().split('T')[0]}.csv`;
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
        <Text style={styles.title}>Season Summary</Text>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Season Totals</Text>
          <View style={styles.statsCard}>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Total Games:</Text>
              <Text style={styles.statValue}>{seasonTotals.totalGames}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Record:</Text>
              <Text style={styles.statValue}>
                {seasonTotals.totalWins}-{seasonTotals.totalLosses}-{seasonTotals.totalTies}
              </Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Goals For:</Text>
              <Text style={styles.statValue}>{seasonTotals.totalGoalsFor}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Goals Against:</Text>
              <Text style={styles.statValue}>{seasonTotals.totalGoalsAgainst}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Shots For:</Text>
              <Text style={styles.statValue}>{seasonTotals.totalShotsFor}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Shots Against:</Text>
              <Text style={styles.statValue}>{seasonTotals.totalShotsAgainst}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Player Statistics</Text>
          <ScrollView horizontal>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.cell, styles.headerCell, { width: 120 }]}>Player</Text>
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
              
              {seasonPlayerStats.map(({ player, stats }) => (
                <View key={player.id} style={styles.tableRow}>
                  <Text style={[styles.cell, { width: 120 }]}>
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
                <Text style={[styles.cell, styles.totalCell, { width: 120 }]}>TOTALS</Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {seasonPlayerStats.reduce((sum, { stats }) => sum + stats.goals, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {seasonPlayerStats.reduce((sum, { stats }) => sum + stats.assists, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {seasonPlayerStats.reduce((sum, { stats }) => sum + stats.shots, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {seasonPlayerStats.reduce((sum, { stats }) => sum + stats.hitsFor, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {seasonPlayerStats.reduce((sum, { stats }) => sum + stats.hitsAgainst, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {seasonPlayerStats.reduce((sum, { stats }) => sum + stats.pim, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {seasonPlayerStats.reduce((sum, { stats }) => sum + stats.faceoffsWon, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {seasonPlayerStats.reduce((sum, { stats }) => sum + stats.faceoffsLost, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {seasonPlayerStats.reduce((sum, { stats }) => sum + stats.ppg, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {seasonPlayerStats.reduce((sum, { stats }) => sum + stats.shg, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 40 }]}>
                  {seasonPlayerStats.reduce((sum, { stats }) => sum + stats.ppga, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 50 }]}>
                  {seasonPlayerStats.reduce((sum, { stats }) => sum + stats.plusMinus, 0)}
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
                <Text style={[styles.cell, styles.headerCell, { width: 120 }]}>Goalie</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 60 }]}>SA</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 60 }]}>GA</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 60 }]}>SSGA</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 60 }]}>PPGA</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 60 }]}>SV</Text>
                <Text style={[styles.cell, styles.headerCell, { width: 60 }]}>SV%</Text>
              </View>
              
              {seasonGoalieStats.map(({ goalie, stats, savePercentage }) => (
                <View key={goalie.id} style={styles.tableRow}>
                  <Text style={[styles.cell, { width: 120 }]}>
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
              
              <View style={styles.tableRow}>
                <Text style={[styles.cell, styles.totalCell, { width: 120 }]}>TOTALS</Text>
                <Text style={[styles.cell, styles.totalCell, { width: 60 }]}>
                  {seasonGoalieStats.reduce((sum, { stats }) => sum + stats.shotsAgainst, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 60 }]}>
                  {seasonGoalieStats.reduce((sum, { stats }) => sum + stats.goalsAgainst, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 60 }]}>
                  {seasonGoalieStats.reduce((sum, { stats }) => sum + stats.shortHandedGoalsAgainst, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 60 }]}>
                  {seasonGoalieStats.reduce((sum, { stats }) => sum + stats.powerPlayGoalsAgainst, 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 60 }]}>
                  {seasonGoalieStats.reduce((sum, { stats }) => sum + (stats.shotsAgainst - stats.goalsAgainst), 0)}
                </Text>
                <Text style={[styles.cell, styles.totalCell, { width: 60 }]}>
                  {seasonGoalieStats.length > 0 
                    ? Math.round(
                        (seasonGoalieStats.reduce((sum, { stats }) => sum + (stats.shotsAgainst - stats.goalsAgainst), 0) /
                        seasonGoalieStats.reduce((sum, { stats }) => sum + stats.shotsAgainst, 0)) * 1000
                      ) / 10
                    : 0}%
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>

        <TouchableOpacity style={styles.exportButton} onPress={exportToCSV}>
          <Text style={styles.exportButtonText}>Export to CSV</Text>
        </TouchableOpacity>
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
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  statsCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    elevation: 1,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007bff',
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
  exportButton: {
    backgroundColor: '#28a745',
    paddingVertical: 16,
    borderRadius: 8,
    marginTop: 20,
  },
  exportButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default SeasonSummaryScreen;