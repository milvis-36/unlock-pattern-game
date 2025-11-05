# Pattern Lock Game

A fun and challenging pattern lock game inspired by Android lock screens. Test your memory by drawing increasingly complex patterns!

## Features

- 3x3 grid pattern lock interface
- Progressive difficulty with increasing pattern lengths
- Smooth touch-based drawing mechanism
- Haptic feedback for enhanced user experience
- Score tracking and level progression
- Beautiful animations and visual feedback
- Color-coded feedback (success/failure)

## How to Play

1. Tap "Start Game" to begin
2. Watch and memorize the pattern shown
3. Draw the same pattern by connecting the dots
4. Get it right to advance to the next level!
5. Patterns get longer and more challenging as you level up

## Installation

```bash
# Install dependencies
npm install

# Start the development server
npm start

# Run on specific platform
npm run android
npm run ios
npm run web
```

## Technologies Used

- Expo SDK 54
- React Native
- TypeScript
- react-native-svg for drawing lines
- expo-haptics for tactile feedback
- React Native Animated API for smooth animations

## Game Mechanics

- Starting pattern length: 4 dots
- Pattern length increases every 3 levels
- Maximum pattern length: 7 dots
- Score: Level × 10 points per successful pattern
- Immediate retry on incorrect patterns

## UX Features

- Clean, modern Material Design-inspired interface
- Real-time visual feedback while drawing
- Haptic feedback on dot selection
- Animated level transitions
- Color-coded states:
  - Purple: Default/Drawing
  - Blue: Showing pattern
  - Green: Correct
  - Red: Incorrect

Enjoy the game!
