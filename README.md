# Hockey Tracker Pro

A React Native iPad mini-optimized hockey statistics tracking app designed for rink-side use during live games. Features large buttons, high contrast display, and one-handed operation for quick stat recording.

## Features

### Core Functionality
- **Real-time stat tracking** for players and goalies during live games
- **Large, high-contrast buttons** optimized for iPad mini touch targets
- **One-handed operation** with minimal taps required
- **Instant stat updates** with visual feedback
- **Undo functionality** for correcting mistakes
- **Local storage** with no data loss on app restart
- **Portrait and landscape support** for flexible rink-side positioning

### Player Tracking
- Goals, assists, shots, hits, penalty minutes (PIM)
- Plus/minus tracking
- Power play goals (PPG) and short-handed goals (SHG)
- Real-time point calculation (goals + assists)

### Goalie Tracking
- Shots against, goals against, saves
- Save percentage calculation
- Minutes played tracking

### Game Management
- Quick game creation (under 15 seconds)
- Active roster management per game
- Scoreboard with period tracking
- Game completion and season summary

### Roster Management
- Add players and goalies on-the-fly
- Toggle active/inactive status per game
- Jersey number and position tracking
- Quick player identification

## Tech Stack

- **React Native** with TypeScript
- **Expo** for cross-platform development
- **React Navigation** for tab-based navigation
- **AsyncStorage** for local data persistence
- **Expo Haptics** for tactile feedback
- **Expo Screen Orientation** for flexible display

## Installation

1. **Prerequisites**
   - Node.js and npm installed
   - Expo CLI: `npm install -g expo-cli`

2. **Clone and Install**
   ```bash
   cd HockeyTrackerPro
   npm install
   ```

3. **Start Development Server**
   ```bash
   npm start
   ```

4. **Run on iPad mini**
   - Scan QR code with Expo Go app
   - Or use `expo run:ios` for iOS simulator

## Usage

### Starting a New Game
1. Tap "START NEW GAME" on main screen
2. Enter opponent name
3. Select location (home/away/tournament/exhibition)
4. Tap "START GAME" - ready to track in under 15 seconds

### Recording Player Stats
1. Find player by jersey number (sorted by number)
2. Tap large stat buttons (GOAL, ASSIST, SHOT, etc.)
3. Stats update immediately with visual feedback
4. Use UNDO button to correct mistakes

### Recording Goalie Stats
1. Find goalie by jersey number
2. Tap large buttons for shots against, goals against, or minutes
3. Save percentage calculates automatically

### Managing Roster
1. Switch to "MANAGE ROSTER" tab
2. Toggle player/goalie active status with switches
3. Add new players/goalies with "ADD" buttons
4. Changes apply immediately to current game

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── LargeButton.tsx     # High-contrast large buttons
│   ├── PlayerCard.tsx      # Player stat display and controls
│   ├── GoalieCard.tsx      # Goalie stat display and controls
│   ├── ScoreboardHeader.tsx # Game status and score
│   └── NewGameModal.tsx    # Quick game creation
├── screens/
│   ├── GameScreen.tsx      # Main tracking interface
│   └── RosterScreen.tsx    # Roster management
├── context/
│   └── GameContext.tsx     # Global state management
├── services/
│   ├── storage.ts        # AsyncStorage operations
│   └── stats.ts          # Stat calculation utilities
├── types/
│   └── index.ts          # TypeScript interfaces
└── navigation/
    └── AppNavigator.tsx  # Tab navigation setup
```

## Data Model

### Player
- id, name, jerseyNumber, position, isActive, isGoalie

### Game
- id, date, opponent, location, ourScore, opponentScore, period, isComplete

### Stats
- **PlayerStats**: goals, assists, shots, hits, pim, plusMinus, ppg, shg
- **GoalieStats**: shotsAgainst, goalsAgainst, minutesPlayed
- Derived fields: points (goals+assists), saves (shots-goals), save percentage

## Performance Features

- **Sub-second response** for all user interactions
- **Offline-first** with local storage
- **No data loss** on app restart or network issues
- **Efficient stat calculations** using memoization
- **Responsive design** for iPad mini screen sizes

## Accessibility

- **High contrast colors** for poor lighting conditions
- **Large font sizes** for rink-side viewing
- **Color-blind friendly** indicators
- **Haptic feedback** for successful actions
- **Clear visual feedback** on all interactions

## Development

### Available Scripts
- `npm start` - Start Expo development server
- `npm run ios` - Run on iOS simulator (macOS only)
- `npm run android` - Run on Android emulator/device
- `npm run web` - Run in web browser

### Testing
- Test on actual iPad mini for optimal UX
- Verify large button sizes work with gloves
- Test in various lighting conditions
- Ensure quick player identification under pressure

## Future Enhancements

- **Export functionality** for game and season data
- **Advanced analytics** and trend analysis
- **Team management** for multiple teams
- **Cloud sync** for multi-device access
- **Custom stat tracking** per team requirements
- **Voice commands** for hands-free operation

## License

This project is designed specifically for hockey teams and coaches for rink-side stat tracking.