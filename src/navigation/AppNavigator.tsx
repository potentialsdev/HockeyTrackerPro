import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import { GameScreen } from '../screens/GameScreen';
import { RosterScreen } from '../screens/RosterScreen';
import { GameSetupScreen } from '../screens/GameSetupScreen';
import { GameSummaryScreen } from '../screens/GameSummaryScreen';
import { SeasonSummaryScreen } from '../screens/SeasonSummaryScreen';
import { GamesManagementScreen } from '../screens/GamesManagementScreen';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, StyleSheet } from 'react-native';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const GameStackNavigator: React.FC = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="GameSetup" 
        component={GameSetupScreen}
        options={{ title: 'New Game Setup' }}
      />
      <Stack.Screen 
        name="Game" 
        component={GameScreen}
        options={{ title: 'Track Game' }}
      />
      <Stack.Screen 
        name="GameSummary" 
        component={GameSummaryScreen}
        options={{ title: 'Game Summary' }}
      />
    </Stack.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: string;

            if (route.name === 'GameFlow') {
              iconName = focused ? 'game-controller' : 'game-controller-outline';
            } else if (route.name === 'Roster') {
              iconName = focused ? 'people' : 'people-outline';
            } else if (route.name === 'Season') {
              iconName = focused ? 'stats-chart' : 'stats-chart-outline';
            } else if (route.name === 'Games') {
              iconName = focused ? 'calendar' : 'calendar-outline';
            } else {
              iconName = 'help';
            }

            return <Ionicons name={iconName as any} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#0066CC',
          tabBarInactiveTintColor: 'gray',
          tabBarStyle: {
            height: 80,
            paddingBottom: 10,
            paddingTop: 10,
            backgroundColor: '#FFFFFF',
            borderTopWidth: 2,
            borderTopColor: '#E0E0E0',
          },
          tabBarLabelStyle: {
            fontSize: 14,
            fontWeight: 'bold',
          },
          headerShown: false,
        })}
      >
        <Tab.Screen 
          name="GameFlow" 
          component={GameStackNavigator}
          options={{
            tabBarLabel: 'TRACK GAME',
          }}
        />
        <Tab.Screen 
          name="Roster" 
          component={RosterScreen} 
          options={{
            tabBarLabel: 'MANAGE ROSTER',
          }}
        />
        <Tab.Screen 
          name="Season" 
          component={SeasonSummaryScreen} 
          options={{
            tabBarLabel: 'SEASON SUMMARY',
          }}
        />
        <Tab.Screen 
          name="Games" 
          component={GamesManagementScreen} 
          options={{
            tabBarLabel: 'GAMES',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};