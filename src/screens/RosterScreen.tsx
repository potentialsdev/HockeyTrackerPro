import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Text, TextInput, Switch } from 'react-native';
import { useGame } from '../context/GameContext';
import { LargeButton } from '../components/LargeButton';

export const RosterScreen: React.FC = () => {
  const {
    roster,
    togglePlayerActive,
    toggleGoalieActive,
    addPlayer,
  } = useGame();

  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [showAddGoalie, setShowAddGoalie] = useState(false);
  const [newName, setNewName] = useState('');
  const [newNumber, setNewNumber] = useState('');
  const [newPosition, setNewPosition] = useState('C');

  const handleAddPlayer = () => {
    if (newName.trim() && newNumber.trim()) {
      addPlayer(newName.trim(), parseInt(newNumber), newPosition, false);
      setNewName('');
      setNewNumber('');
      setShowAddPlayer(false);
    }
  };

  const handleAddGoalie = () => {
    if (newName.trim() && newNumber.trim()) {
      addPlayer(newName.trim(), parseInt(newNumber), 'G', true);
      setNewName('');
      setNewNumber('');
      setShowAddGoalie(false);
    }
  };

  const positions = ['C', 'LW', 'RW', 'LD', 'RD'];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>PLAYERS</Text>
        
        {roster.players.map((player) => (
          <View key={player.id} style={styles.rosterItem}>
            <View style={styles.playerInfo}>
              <Text style={styles.jerseyNumber}>#{player.jerseyNumber}</Text>
              <Text style={styles.playerName}>{player.name}</Text>
              <Text style={styles.position}>{player.position}</Text>
            </View>
            <Switch
              value={player.isActive}
              onValueChange={() => togglePlayerActive(player.id)}
              trackColor={{ false: '#767577', true: '#0066CC' }}
              thumbColor={player.isActive ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>
        ))}

        {showAddPlayer ? (
          <View style={styles.addForm}>
            <TextInput
              style={styles.input}
              placeholder="Player Name"
              value={newName}
              onChangeText={setNewName}
            />
            <TextInput
              style={styles.input}
              placeholder="Jersey Number"
              value={newNumber}
              onChangeText={setNewNumber}
              keyboardType="numeric"
            />
            <View style={styles.positionRow}>
              {positions.map((pos) => (
                <LargeButton
                  key={pos}
                  title={pos}
                  color={newPosition === pos ? 'primary' : 'secondary'}
                  size="small"
                  onPress={() => setNewPosition(pos)}
                />
              ))}
            </View>
            <View style={styles.buttonRow}>
              <LargeButton
                title="CANCEL"
                color="secondary"
                size="medium"
                onPress={() => setShowAddPlayer(false)}
              />
              <LargeButton
                title="ADD PLAYER"
                color="success"
                size="medium"
                onPress={handleAddPlayer}
                disabled={!newName.trim() || !newNumber.trim()}
              />
            </View>
          </View>
        ) : (
          <LargeButton
            title="ADD PLAYER"
            color="primary"
            size="medium"
            onPress={() => setShowAddPlayer(true)}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>GOALIES</Text>
        
        {roster.goalies.map((goalie) => (
          <View key={goalie.id} style={styles.rosterItem}>
            <View style={styles.playerInfo}>
              <Text style={styles.jerseyNumber}>#{goalie.jerseyNumber}</Text>
              <Text style={styles.playerName}>{goalie.name}</Text>
              <Text style={styles.position}>G</Text>
            </View>
            <Switch
              value={goalie.isActive}
              onValueChange={() => toggleGoalieActive(goalie.id)}
              trackColor={{ false: '#767577', true: '#0066CC' }}
              thumbColor={goalie.isActive ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>
        ))}

        {showAddGoalie ? (
          <View style={styles.addForm}>
            <TextInput
              style={styles.input}
              placeholder="Goalie Name"
              value={newName}
              onChangeText={setNewName}
            />
            <TextInput
              style={styles.input}
              placeholder="Jersey Number"
              value={newNumber}
              onChangeText={setNewNumber}
              keyboardType="numeric"
            />
            <View style={styles.buttonRow}>
              <LargeButton
                title="CANCEL"
                color="secondary"
                size="medium"
                onPress={() => setShowAddGoalie(false)}
              />
              <LargeButton
                title="ADD GOALIE"
                color="success"
                size="medium"
                onPress={handleAddGoalie}
                disabled={!newName.trim() || !newNumber.trim()}
              />
            </View>
          </View>
        ) : (
          <LargeButton
            title="ADD GOALIE"
            color="primary"
            size="medium"
            onPress={() => setShowAddGoalie(true)}
          />
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  rosterItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginVertical: 4,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  jerseyNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0066CC',
    minWidth: 40,
  },
  playerName: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 8,
  },
  position: {
    fontSize: 14,
    color: '#666',
    fontWeight: 'bold',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  addForm: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 8,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#F8F9FA',
  },
  positionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
});