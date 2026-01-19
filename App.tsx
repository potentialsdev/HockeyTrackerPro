import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GameProvider } from './src/context/GameContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { storage } from './src/services/storage';
import { initialRoster } from './src/data/roster';

export default function App() {
  useEffect(() => {
    // Initialize with provided roster if no roster exists
    const initializeRoster = async () => {
      const roster = await storage.loadRoster();
      if (roster.players.length === 0 && roster.goalies.length === 0) {
        await storage.saveRoster(initialRoster);
      }
    };

    initializeRoster();
  }, []);

  return (
    <GameProvider>
      <StatusBar style="dark" />
      <AppNavigator />
    </GameProvider>
  );
}
