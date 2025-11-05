import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  PanResponder,
  Animated,
} from 'react-native';
import Svg, { Line, Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

const SCREEN_WIDTH = Dimensions.get('window').width;
const PATTERN_SIZE = Math.min(SCREEN_WIDTH * 0.8, 400);
const DOT_RADIUS = 12;
const DOT_SPACING = PATTERN_SIZE / 4;
const GRID_SIZE = 3;

interface Dot {
  id: number;
  x: number;
  y: number;
}

interface PatternLockProps {
  targetPattern: number[];
  onPatternComplete: (pattern: number[]) => void;
  isShowingPattern: boolean;
  isCorrect?: boolean | null;
}

export const PatternLock: React.FC<PatternLockProps> = ({
  targetPattern,
  onPatternComplete,
  isShowingPattern,
  isCorrect,
}) => {
  const [selectedDots, setSelectedDots] = useState<number[]>([]);
  const [currentPosition, setCurrentPosition] = useState<{ x: number; y: number } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const dots = useRef<Dot[]>([]);
  const scaleAnims = useRef<{ [key: number]: Animated.Value }>({});

  // Initialize dots position
  useEffect(() => {
    const startOffset = DOT_SPACING;
    const tempDots: Dot[] = [];

    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        const id = row * GRID_SIZE + col;
        tempDots.push({
          id,
          x: startOffset + col * DOT_SPACING,
          y: startOffset + row * DOT_SPACING,
        });
        scaleAnims.current[id] = new Animated.Value(1);
      }
    }

    dots.current = tempDots;
  }, []);

  // Animate dots when showing target pattern
  useEffect(() => {
    if (isShowingPattern && targetPattern.length > 0) {
      setSelectedDots([]);
      targetPattern.forEach((dotId, index) => {
        setTimeout(() => {
          animateDot(dotId);
          setSelectedDots(prev => [...prev, dotId]);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }, index * 300);
      });
    } else if (!isShowingPattern) {
      setSelectedDots([]);
    }
  }, [isShowingPattern, targetPattern]);

  const animateDot = (dotId: number) => {
    const anim = scaleAnims.current[dotId];
    Animated.sequence([
      Animated.timing(anim, {
        toValue: 1.5,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(anim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const getDotAtPosition = (x: number, y: number): Dot | null => {
    const threshold = DOT_RADIUS * 3;
    return dots.current.find(dot => {
      const distance = Math.sqrt(
        Math.pow(dot.x - x, 2) + Math.pow(dot.y - y, 2)
      );
      return distance < threshold;
    }) || null;
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,

      onPanResponderGrant: (evt) => {
        if (isShowingPattern) return;

        const { locationX, locationY } = evt.nativeEvent;
        const dot = getDotAtPosition(locationX, locationY);

        if (dot) {
          setIsDrawing(true);
          setSelectedDots([dot.id]);
          setCurrentPosition({ x: locationX, y: locationY });
          animateDot(dot.id);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
      },

      onPanResponderMove: (evt) => {
        if (isShowingPattern) return;

        const { locationX, locationY } = evt.nativeEvent;

        if (isDrawing) {
          setCurrentPosition({ x: locationX, y: locationY });

          const dot = getDotAtPosition(locationX, locationY);

          if (dot && !selectedDots.includes(dot.id)) {
            setSelectedDots(prev => [...prev, dot.id]);
            animateDot(dot.id);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
        }
      },

      onPanResponderRelease: () => {
        if (isShowingPattern) return;

        setIsDrawing(false);
        setCurrentPosition(null);

        if (selectedDots.length >= 2) {
          onPatternComplete(selectedDots);
        } else {
          setSelectedDots([]);
        }
      },

      onPanResponderTerminate: () => {
        setIsDrawing(false);
        setCurrentPosition(null);
        setSelectedDots([]);
      },
    })
  ).current;

  const getLineColor = () => {
    if (isCorrect === true) return '#4CAF50';
    if (isCorrect === false) return '#F44336';
    if (isShowingPattern) return '#2196F3';
    return '#9C27B0';
  };

  const getDotColor = (dotId: number, isSelected: boolean) => {
    if (isCorrect === true && isSelected) return '#4CAF50';
    if (isCorrect === false && isSelected) return '#F44336';
    if (isShowingPattern && isSelected) return '#2196F3';
    if (isSelected) return '#9C27B0';
    return '#E0E0E0';
  };

  const renderLines = () => {
    const lines = [];
    const lineColor = getLineColor();

    for (let i = 0; i < selectedDots.length - 1; i++) {
      const startDot = dots.current.find(d => d.id === selectedDots[i]);
      const endDot = dots.current.find(d => d.id === selectedDots[i + 1]);

      if (startDot && endDot) {
        lines.push(
          <Line
            key={`line-${i}`}
            x1={startDot.x}
            y1={startDot.y}
            x2={endDot.x}
            y2={endDot.y}
            stroke={lineColor}
            strokeWidth="4"
            strokeLinecap="round"
          />
        );
      }
    }

    // Draw line from last selected dot to current finger position
    if (isDrawing && currentPosition && selectedDots.length > 0) {
      const lastDot = dots.current.find(d => d.id === selectedDots[selectedDots.length - 1]);
      if (lastDot) {
        lines.push(
          <Line
            key="current-line"
            x1={lastDot.x}
            y1={lastDot.y}
            x2={currentPosition.x}
            y2={currentPosition.y}
            stroke={lineColor}
            strokeWidth="4"
            strokeLinecap="round"
            opacity={0.6}
          />
        );
      }
    }

    return lines;
  };

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <Svg
        width={PATTERN_SIZE}
        height={PATTERN_SIZE}
        style={styles.svg}
      >
        {renderLines()}
      </Svg>

      <View style={styles.dotsContainer}>
        {dots.current.map((dot) => {
          const isSelected = selectedDots.includes(dot.id);
          return (
            <Animated.View
              key={dot.id}
              style={[
                styles.dotWrapper,
                {
                  left: dot.x - DOT_RADIUS,
                  top: dot.y - DOT_RADIUS,
                  transform: [{ scale: scaleAnims.current[dot.id] }],
                },
              ]}
            >
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: getDotColor(dot.id, isSelected),
                    width: DOT_RADIUS * 2,
                    height: DOT_RADIUS * 2,
                    borderRadius: DOT_RADIUS,
                  },
                ]}
              />
              {isSelected && (
                <View
                  style={[
                    styles.dotInner,
                    { backgroundColor: getDotColor(dot.id, isSelected) },
                  ]}
                />
              )}
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: PATTERN_SIZE,
    height: PATTERN_SIZE,
    position: 'relative',
    backgroundColor: 'transparent',
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
    pointerEvents: 'none',
  },
  dotsContainer: {
    width: PATTERN_SIZE,
    height: PATTERN_SIZE,
    position: 'relative',
    pointerEvents: 'none',
  },
  dotWrapper: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    width: DOT_RADIUS * 2,
    height: DOT_RADIUS * 2,
  },
  dot: {
    borderWidth: 2,
    borderColor: '#BDBDBD',
  },
  dotInner: {
    position: 'absolute',
    width: DOT_RADIUS,
    height: DOT_RADIUS,
    borderRadius: DOT_RADIUS / 2,
  },
});
