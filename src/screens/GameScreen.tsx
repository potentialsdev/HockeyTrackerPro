import React, { useState, useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, View, Text, RefreshControl, TextInput, TouchableOpacity } from 'react-native';
import { useGame } from '../context/GameContext';
import { ScoreboardHeader } from '../components/ScoreboardHeader';
import { PlayerCard } from '../components/PlayerCard';
import { GoalieCard } from '../components/GoalieCard';
import { NewGameModal } from '../components/NewGameModal';
import { LargeButton } from '../components/LargeButton';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useNavigation } from '@react-navigation/native';

export const GameScreen: React.FC = ({ navigation }: any) => {
  const {
    currentGame,
    getActivePlayers,
    getActiveGoalies,
    createNewGame,
    endCurrentGame,
    refreshData,
    isLoading,
  } = useGame();

  const [showNewGameModal, setShowNewGameModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'players' | 'goalies' | 'summary'>('players');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    ScreenOrientation.unlockAsync();
  }, []);

  const activePlayers = getActivePlayers();
  const activeGoalies = getActiveGoalies();

  const filteredPlayers = useMemo(() => {
    if (!searchQuery) return activePlayers;
    return activePlayers.filter(({ player }) => 
      player.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      player.jerseyNumber.toString().includes(searchQuery)
    );
  }, [activePlayers, searchQuery]);

  const filteredGoalies = useMemo(() => {
    if (!searchQuery) return activeGoalies;
    return activeGoalies.filter(({ goalie }) => 
      goalie.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      goalie.jerseyNumber.toString().includes(searchQuery)
    );
  }, [activeGoalies, searchQuery]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const handleStartNewGame = async (opponent: string, location: string) => {
    await createNewGame(opponent, location);
    setShowNewGameModal(false);
  };

  const handleEndGame = async () => {
    await endCurrentGame();
    navigation.navigate('GameSummary');
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const renderTopBar = () => {
    if (!currentGame) return null;
    
    return (
      <View style={styles.topBar}>
        <View style={styles.matchInfo}>
          <Text style={styles.matchText}>
            Game #{currentGame.id.slice(-4)} vs {currentGame.opponent}
          </Text>
          <Text style={styles.scoreText}>
            Hawks {currentGame.ourScore} - {currentGame.opponentScore} {currentGame.opponent}
          </Text>
        </View>
        <View style={styles.topBarActions}>
          <TouchableOpacity style={styles.actionButton} onPress={() => { /* TODO: Implement undo */ }}>
            <Text style={styles.actionButtonText}>Undo Last</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, {backgroundColor: '#EF4444'}]} onPress={handleEndGame}>
            <Text style={styles.actionButtonText}>End Game</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => setShowNewGameModal(true)}>
            <Text style={styles.actionButtonText}>New Game</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.periodBadge}>
          <Text style={styles.periodText}>{currentGame.period} Period</Text>
        </View>
      </View>
    );
  };

  const renderTabs = () => (
    <View style={styles.tabContainer}>
      <TouchableOpacity 
        style={[styles.tab, activeTab === 'players' && styles.activeTab]}
        onPress={() => setActiveTab('players')}
      >
        <Text style={[styles.tabText, activeTab === 'players' && styles.activeTabText]}>Players</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={[styles.tab, activeTab === 'goalies' && styles.activeTab]}
        onPress={() => setActiveTab('goalies')}
      >
        <Text style={[styles.tabText, activeTab === 'goalies' && styles.activeTabText]}>Goalies</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={[styles.tab, activeTab === 'summary' && styles.activeTab]}
        onPress={() => setActiveTab('summary')}
      >
        <Text style={[styles.tabText, activeTab === 'summary' && styles.activeTabText]}>Game Summary</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search by name or jersey number..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />
    </View>
  );

  const renderPlayerCard = ({ player, stats }: any) => {
    const totalPoints = (stats.goals || 0) + (stats.assists || 0);
    
    return (
      <View style={styles.playerCard}>
        <View style={styles.playerHeader}>
          <View style={styles.jerseyCircle}>
            <Text style={styles.jerseyNumber}>{player.jerseyNumber}</Text>
          </View>
          <View style={styles.playerInfo}>
            <Text style={styles.playerName}>{player.name}</Text>
            <Text style={styles.playerPosition}>{player.position}</Text>
            <Text style={styles.gameStats}>G{stats.goals || 0} A{stats.assists || 0} S{stats.shots || 0}</Text>
            <Text style={styles.seasonStats}>HF{stats.hitsFor || 0} HA{stats.hitsAgainst || 0} PIM{stats.pim || 0}</Text>
          </View>
          <View style={styles.totalPoints}>
            <Text style={styles.totalPointsText}>{totalPoints}</Text>
            <Text style={styles.totalPointsLabel}>PTS</Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={[styles.statBox, styles.goalsBox]}>
            <Text style={styles.statValue}>{stats.goals || 0}</Text>
            <Text style={styles.statLabel}>G</Text>
          </View>
          <View style={[styles.statBox, styles.assistsBox]}>
            <Text style={styles.statValue}>{stats.assists || 0}</Text>
            <Text style={styles.statLabel}>A</Text>
          </View>
          <View style={[styles.statBox, styles.shotsBox]}>
            <Text style={styles.statValue}>{stats.shots || 0}</Text>
            <Text style={styles.statLabel}>S</Text>
          </View>
          <View style={[styles.statBox, styles.hitsBox]}>
            <Text style={styles.statValue}>{stats.hitsFor || 0}</Text>
            <Text style={styles.statLabel}>HF</Text>
          </View>
          <View style={[styles.statBox, styles.hitsBox]}>
            <Text style={styles.statValue}>{stats.hitsAgainst || 0}</Text>
            <Text style={styles.statLabel}>HA</Text>
          </View>
          <View style={[styles.statBox, styles.pimBox]}>
            <Text style={styles.statValue}>{stats.pim || 0}</Text>
            <Text style={styles.statLabel}>PIM</Text>
          </View>
          <View style={[styles.statBox, styles.faceoffBox]}>
            <Text style={styles.statValue}>{stats.faceoffsWon || 0}</Text>
            <Text style={styles.statLabel}>FW</Text>
          </View>
          <View style={[styles.statBox, styles.faceoffBox]}>
            <Text style={styles.statValue}>{stats.faceoffsLost || 0}</Text>
            <Text style={styles.statLabel}>FL</Text>
          </View>
          <View style={[styles.statBox, styles.powerPlayBox]}>
            <Text style={styles.statValue}>{stats.ppg || 0}</Text>
            <Text style={styles.statLabel}>PPG</Text>
          </View>
          <View style={[styles.statBox, styles.shortHandedBox]}>
            <Text style={styles.statValue}>{stats.shg || 0}</Text>
            <Text style={styles.statLabel}>SHG</Text>
          </View>
          <View style={[styles.statBox, styles.plusMinusBox]}>
            <Text style={styles.statValue}>{stats.plusMinus || 0}</Text>
            <Text style={styles.statLabel}>+/-</Text>
          </View>
          <View style={[styles.statBox, styles.powerPlayBox]}>
            <Text style={styles.statValue}>{stats.ppga || 0}</Text>
            <Text style={styles.statLabel}>PPGA</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderGoalieCard = ({ goalie, stats }: any) => {
    const savePercentage = stats.shotsAgainst > 0 
      ? ((stats.shotsAgainst - stats.goalsAgainst) / stats.shotsAgainst * 100).toFixed(1)
      : '100.0';
    
    return (
      <View style={styles.playerCard}>
        <View style={styles.playerHeader}>
          <View style={styles.jerseyCircle}>
            <Text style={styles.jerseyNumber}>{goalie.jerseyNumber}</Text>
          </View>
          <View style={styles.playerInfo}>
            <Text style={styles.playerName}>{goalie.name}</Text>
            <Text style={styles.playerPosition}>Goalie</Text>
            <Text style={styles.gameStats}>SA{stats.shotsAgainst || 0} GA{stats.goalsAgainst || 0}</Text>
            <Text style={styles.seasonStats}>SSGA{stats.shortHandedGoalsAgainst || 0} PPGA{stats.powerPlayGoalsAgainst || 0}</Text>
          </View>
          <View style={styles.totalPoints}>
            <Text style={styles.totalPointsText}>{savePercentage}%</Text>
            <Text style={styles.totalPointsLabel}>SV%</Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={[styles.statBox, styles.shotsBox]}>
            <Text style={styles.statValue}>{stats.shotsAgainst || 0}</Text>
            <Text style={styles.statLabel}>SA</Text>
          </View>
          <View style={[styles.statBox, styles.goalsBox]}>
            <Text style={styles.statValue}>{stats.goalsAgainst || 0}</Text>
            <Text style={styles.statLabel}>GA</Text>
          </View>
          <View style={[styles.statBox, styles.assistsBox]}>
            <Text style={styles.statValue}>{(stats.shotsAgainst || 0) - (stats.goalsAgainst || 0)}</Text>
            <Text style={styles.statLabel}>SV</Text>
          </View>
          <View style={[styles.statBox, styles.shortHandedBox]}>
            <Text style={styles.statValue}>{stats.shortHandedGoalsAgainst || 0}</Text>
            <Text style={styles.statLabel}>SSGA</Text>
          </View>
          <View style={[styles.statBox, styles.powerPlayBox]}>
            <Text style={styles.statValue}>{stats.powerPlayGoalsAgainst || 0}</Text>
            <Text style={styles.statLabel}>PPGA</Text>
          </View>
          <View style={[styles.statBox, styles.pimBox]}>
            <Text style={styles.statValue}>{stats.minutesPlayed || 0}</Text>
            <Text style={styles.statLabel}>MIN</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderGameSummary = () => {
    const totalGoals = activePlayers.reduce((sum, { stats }) => sum + (stats.goals || 0), 0);
    const totalAssists = activePlayers.reduce((sum, { stats }) => sum + (stats.assists || 0), 0);
    const totalShots = activePlayers.reduce((sum, { stats }) => sum + (stats.shots || 0), 0);
    
    return (
      <View style={styles.summaryContainer}>
        <Text style={styles.summaryTitle}>Game Statistics</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Goals:</Text>
          <Text style={styles.summaryValue}>{totalGoals}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Assists:</Text>
          <Text style={styles.summaryValue}>{totalAssists}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Shots:</Text>
          <Text style={styles.summaryValue}>{totalShots}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Points:</Text>
          <Text style={styles.summaryValue}>{totalGoals + totalAssists}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {renderTopBar()}
      
      {currentGame ? (
        <>
          {renderTabs()}
          {renderSearchBar()}
          
          <ScrollView
            style={styles.content}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
            }
          >
            {activeTab === 'players' && (
              filteredPlayers.map(({ player, stats }) => (
                <View key={player.id}>
                  {renderPlayerCard({ player, stats })}
                </View>
              ))
            )}
            
            {activeTab === 'goalies' && (
              filteredGoalies.map(({ goalie, stats }) => (
                <View key={goalie.id}>
                  {renderGoalieCard({ goalie, stats })}
                </View>
              ))
            )}
            
            {activeTab === 'summary' && renderGameSummary()}
          </ScrollView>
        </>
      ) : (
        <View style={styles.noGameContainer}>
          <Text style={styles.noGameTitle}>Ready to track stats?</Text>
          <Text style={styles.noGameText}>
            Start a new game to begin tracking player and goalie statistics
          </Text>
          <LargeButton
            title="START NEW GAME"
            color="success"
            size="large"
            onPress={() => setShowNewGameModal(true)}
          />
        </View>
      )}

      <NewGameModal
        visible={showNewGameModal}
        onClose={() => setShowNewGameModal(false)}
        onStartGame={handleStartNewGame}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  topBar: {
    backgroundColor: '#1E293B',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  matchInfo: {
    marginBottom: 8,
  },
  matchText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  scoreText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 2,
  },
  topBarActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  actionButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  periodBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  periodText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#3B82F6',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  activeTabText: {
    color: '#3B82F6',
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  content: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  playerCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  playerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  jerseyCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  jerseyNumber: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  playerPosition: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  gameStats: {
    fontSize: 12,
    color: '#6B7280',
  },
  seasonStats: {
    fontSize: 12,
    color: '#6B7280',
  },
  totalPoints: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 50,
  },
  totalPointsText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  totalPointsLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  statBox: {
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    minWidth: 50,
    alignItems: 'center',
    marginVertical: 2,
  },
  goalsBox: {
    backgroundColor: '#10B981',
  },
  assistsBox: {
    backgroundColor: '#3B82F6',
  },
  shotsBox: {
    backgroundColor: '#F59E0B',
  },
  hitsBox: {
    backgroundColor: '#EF4444',
  },
  pimBox: {
    backgroundColor: '#8B5CF6',
  },
  plusMinusBox: {
    backgroundColor: '#6B7280',
  },
  powerPlayBox: {
    backgroundColor: '#FFD700',
  },
  shortHandedBox: {
    backgroundColor: '#FF4500',
  },
  faceoffBox: {
    backgroundColor: '#32CD32',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    marginTop: 2,
  },
  summaryContainer: {
    padding: 16,
  },
  summaryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  summaryLabel: {
    fontSize: 16,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    fontSize: 18,
    color: '#6B7280',
  },
  noGameContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 32,
  },
  noGameTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  noGameText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
});