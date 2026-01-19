import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet, TextInput } from 'react-native';
import { LargeButton } from './LargeButton';

interface NewGameModalProps {
  visible: boolean;
  onClose: () => void;
  onStartGame: (opponent: string, location: string) => void;
}

export const NewGameModal: React.FC<NewGameModalProps> = ({
  visible,
  onClose,
  onStartGame,
}) => {
  const [opponent, setOpponent] = useState('');
  const [location, setLocation] = useState('home');

  const handleStartGame = () => {
    if (opponent.trim()) {
      onStartGame(opponent.trim(), location);
      setOpponent('');
      setLocation('home');
    }
  };

  const locations = [
    { key: 'home', label: 'HOME' },
    { key: 'away', label: 'AWAY' },
    { key: 'tournament', label: 'TOURNAMENT' },
    { key: 'exhibition', label: 'EXHIBITION' },
  ];

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>START NEW GAME</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Enter opponent name"
            placeholderTextColor="#999"
            value={opponent}
            onChangeText={setOpponent}
            autoFocus={true}
            returnKeyType="done"
          />

          <Text style={styles.label}>SELECT LOCATION:</Text>
          <View style={styles.locationGrid}>
            {locations.map((loc) => (
              <LargeButton
                key={loc.key}
                title={loc.label}
                color={location === loc.key ? 'primary' : 'secondary'}
                size="medium"
                onPress={() => setLocation(loc.key)}
              />
            ))}
          </View>

          <View style={styles.buttonRow}>
            <LargeButton
              title="CANCEL"
              color="secondary"
              size="medium"
              onPress={onClose}
            />
            <LargeButton
              title="START GAME"
              color="success"
              size="medium"
              onPress={handleStartGame}
              disabled={!opponent.trim()}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    width: '80%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  input: {
    borderWidth: 2,
    borderColor: '#0066CC',
    borderRadius: 8,
    padding: 16,
    fontSize: 18,
    marginBottom: 20,
    backgroundColor: '#F8F9FA',
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  locationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
});