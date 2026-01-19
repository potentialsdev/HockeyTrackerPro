import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import { GameSetup } from '../types';
import { useGame } from '../context/GameContext';

export const GameSetupScreen: React.FC = ({ navigation }: any) => {
  const [gameSetup, setGameSetup] = useState<GameSetup>({
    opponent: '',
    date: new Date().toISOString().split('T')[0],
    gameType: 'league',
    gameNumber: 1,
    location: 'home',
  });

  const { createNewGame } = useGame();

  const handleCreateGame = async () => {
    if (!gameSetup.opponent.trim()) {
      alert('Please enter opponent team name');
      return;
    }

    await createNewGame(gameSetup.opponent, gameSetup.location);
    navigation.navigate('Game');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>Create New Game</Text>
        
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Opponent Team *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter opponent team name"
            value={gameSetup.opponent}
            onChangeText={(text) => setGameSetup({ ...gameSetup, opponent: text })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Date</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={gameSetup.date}
            onChangeText={(text) => setGameSetup({ ...gameSetup, date: text })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Game Type</Text>
          <View style={styles.buttonGroup}>
            {(['league', 'tournament', 'exhibition', 'playoff'] as const).map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.optionButton,
                  gameSetup.gameType === type && styles.selectedOption,
                ]}
                onPress={() => setGameSetup({ ...gameSetup, gameType: type })}
              >
                <Text
                  style={[
                    styles.optionText,
                    gameSetup.gameType === type && styles.selectedOptionText,
                  ]}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Game Number</Text>
          <View style={styles.numberInputContainer}>
            <TouchableOpacity
              style={styles.numberButton}
              onPress={() => setGameSetup({ ...gameSetup, gameNumber: Math.max(1, gameSetup.gameNumber - 1) })}
            >
              <Text style={styles.numberButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.numberText}>{gameSetup.gameNumber}</Text>
            <TouchableOpacity
              style={styles.numberButton}
              onPress={() => setGameSetup({ ...gameSetup, gameNumber: gameSetup.gameNumber + 1 })}
            >
              <Text style={styles.numberButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Location</Text>
          <View style={styles.buttonGroup}>
            {(['home', 'away', 'tournament', 'exhibition'] as const).map((location) => (
              <TouchableOpacity
                key={location}
                style={[
                  styles.optionButton,
                  gameSetup.location === location && styles.selectedOption,
                ]}
                onPress={() => setGameSetup({ ...gameSetup, location })}
              >
                <Text
                  style={[
                    styles.optionText,
                    gameSetup.location === location && styles.selectedOptionText,
                  ]}
                >
                  {location.charAt(0).toUpperCase() + location.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.createButton} onPress={handleCreateGame}>
          <Text style={styles.createButtonText}>Start Game</Text>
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
  formContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  buttonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    minWidth: 80,
    alignItems: 'center',
  },
  selectedOption: {
    backgroundColor: '#007bff',
    borderColor: '#007bff',
  },
  optionText: {
    fontSize: 14,
    color: '#333',
  },
  selectedOptionText: {
    color: '#fff',
    fontWeight: '600',
  },
  numberInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  numberButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007bff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberButtonText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  numberText: {
    fontSize: 20,
    fontWeight: 'bold',
    minWidth: 40,
    textAlign: 'center',
  },
  createButton: {
    backgroundColor: '#28a745',
    paddingVertical: 16,
    borderRadius: 8,
    marginTop: 20,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default GameSetupScreen;