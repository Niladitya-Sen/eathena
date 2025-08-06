import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming,
  Easing
} from 'react-native-reanimated';
import { Theme } from '@/constants/Theme';

interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  showPercentage?: boolean;
  color?: string;
  height?: number;
  style?: ViewStyle;
}

export function ProgressBar({
  value,
  max,
  label,
  showPercentage = false,
  color = Theme.colors.primary,
  height = 12,
  style,
}: ProgressBarProps) {
  // Calculate percentage
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  
  // Animation
  const progress = useSharedValue(0);
  
  // Update animation value when percentage changes
  useEffect(() => {
    progress.value = withTiming(percentage / 100, {
      duration: 600,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });
  }, [percentage, progress]);
  
  // Animated styles
  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: `${progress.value * 100}%`,
    };
  });

  return (
    <View style={[styles.container, style]}>
      {label && (
        <View style={styles.labelContainer}>
          <Text style={styles.label}>{label}</Text>
          {showPercentage && (
            <Text style={styles.percentage}>{Math.round(percentage)}%</Text>
          )}
        </View>
      )}
      <View style={[styles.track, { height }]}>
        <Animated.View
          style={[
            styles.progress,
            { backgroundColor: color },
            { height },
            animatedStyle,
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: Theme.spacing.sm,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  label: {
    fontFamily: 'Inter-Medium',
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[700],
  },
  percentage: {
    fontFamily: 'Inter-SemiBold',
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[900],
  },
  track: {
    width: '100%',
    backgroundColor: Theme.colors.gray[200],
    borderRadius: Theme.borderRadius.full,
    overflow: 'hidden',
  },
  progress: {
    borderRadius: Theme.borderRadius.full,
  },
});