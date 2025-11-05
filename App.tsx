import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Animated,
  SafeAreaView,
} from 'react-native';
import { PatternLock } from './components/PatternLock';
import * as Haptics from 'expo-haptics';

type GameState = 'start' | 'showing' | 'drawing' | 'correct' | 'incorrect';

const generateRandomPattern = (length: number): number[] => {
  const pattern: number[] = [];
  const available = Array.from({ length: 9 }, (_, i) => i);

  while (pattern.length < length) {
    const randomIndex = Math.floor(Math.random() * available.length);
    pattern.push(available[randomIndex]);
    available.splice(randomIndex, 1);
  }

  return pattern;
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [targetPattern, setTargetPattern] = useState<number[]>([]);
  const [userPattern, setUserPattern] = useState<number[]>([]);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const scaleAnim = useState(new Animated.Value(1))[0];

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const startGame = () => {
    const patternLength = Math.min(4 + Math.floor(level / 3), 7);
    const pattern = generateRandomPattern(patternLength);
    setTargetPattern(pattern);
    setGameState('showing');
    setUserPattern([]);

    // Show pattern for a while, then hide it
    const showDuration = 2000 + pattern.length * 300;
    setTimeout(() => {
      setGameState('drawing');
    }, showDuration);
  };

  const handlePatternComplete = (pattern: number[]) => {
    setUserPattern(pattern);

    const isCorrect =
      pattern.length === targetPattern.length &&
      pattern.every((dot, index) => dot === targetPattern[index]);

    if (isCorrect) {
      setGameState('correct');
      setScore(score + level * 10);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Celebrate animation
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      setTimeout(() => {
        setLevel(level + 1);
        startGame();
      }, 1500);
    } else {
      setGameState('incorrect');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

      setTimeout(() => {
        setGameState('drawing');
        setUserPattern([]);
      }, 1500);
    }
  };

  const resetGame = () => {
    setLevel(1);
    setScore(0);
    setGameState('start');
    setTargetPattern([]);
    setUserPattern([]);
  };

  const getStateMessage = () => {
    switch (gameState) {
      case 'start':
        return 'Ready to start?';
      case 'showing':
        return 'Memorize the pattern!';
      case 'drawing':
        return 'Draw the pattern';
      case 'correct':
        return 'Correct! 🎉';
      case 'incorrect':
        return 'Try again!';
      default:
        return '';
    }
  };

  const getStateColor = () => {
    switch (gameState) {
      case 'correct':
        return '#4CAF50';
      case 'incorrect':
        return '#F44336';
      case 'showing':
        return '#2196F3';
      default:
        return '#9C27B0';
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <View style={styles.header}>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreLabel}>Score</Text>
            <Text style={styles.scoreValue}>{score}</Text>
          </View>
          <View style={styles.levelContainer}>
            <Text style={styles.levelLabel}>Level</Text>
            <Animated.Text style={[styles.levelValue, { transform: [{ scale: scaleAnim }] }]}>
              {level}
            </Animated.Text>
          </View>
        </View>

        <View style={styles.messageContainer}>
          <Text style={[styles.message, { color: getStateColor() }]}>
            {getStateMessage()}
          </Text>
          {gameState === 'showing' && (
            <Text style={styles.subMessage}>
              Pattern length: {targetPattern.length}
            </Text>
          )}
        </View>

        <View style={styles.patternContainer}>
          {gameState !== 'start' && (
            <PatternLock
              targetPattern={targetPattern}
              onPatternComplete={handlePatternComplete}
              isShowingPattern={gameState === 'showing'}
              isCorrect={
                gameState === 'correct'
                  ? true
                  : gameState === 'incorrect'
                  ? false
                  : null
              }
            />
          )}
        </View>

        <View style={styles.buttonContainer}>
          {gameState === 'start' && (
            <TouchableOpacity
              style={[styles.button, { backgroundColor: '#9C27B0' }]}
              onPress={startGame}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>Start Game</Text>
            </TouchableOpacity>
          )}

          {gameState !== 'start' && (
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={resetGame}
              activeOpacity={0.8}
            >
              <Text style={[styles.buttonText, styles.secondaryButtonText]}>
                Restart
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Draw the pattern by connecting the dots
          </Text>
          <Text style={styles.footerTextSmall}>
            Patterns get longer as you level up!
          </Text>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 40,
    marginTop: 20,
  },
  scoreContainer: {
    alignItems: 'center',
    backgroundColor: 'white',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    minWidth: 100,
  },
  scoreLabel: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#9C27B0',
  },
  levelContainer: {
    alignItems: 'center',
    backgroundColor: 'white',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    minWidth: 100,
  },
  levelLabel: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 4,
  },
  levelValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  messageContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  message: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subMessage: {
    fontSize: 16,
    color: '#757575',
  },
  patternContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: 40,
    marginTop: 20,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#9C27B0',
  },
  secondaryButtonText: {
    color: '#9C27B0',
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 40,
  },
  footerText: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
    marginBottom: 4,
  },
  footerTextSmall: {
    fontSize: 12,
    color: '#BDBDBD',
    textAlign: 'center',
  },
});
