import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Theme } from '@/constants/Theme';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';

interface DailyGoalCardProps {
  caloriesConsumed: number;
  caloriesGoal: number;
  protein: { consumed: number; goal: number };
  carbs: { consumed: number; goal: number };
  fat: { consumed: number; goal: number };
}

export function DailyGoalCard({
  caloriesConsumed,
  caloriesGoal,
  protein,
  carbs,
  fat,
}: Readonly<DailyGoalCardProps>) {
  // Calculate remaining calories
  const caloriesRemaining = Math.max(0, caloriesGoal - caloriesConsumed);
  const calorieProgress = (caloriesConsumed / caloriesGoal) * 100;
  
  return (
    <Card>
      <Text style={styles.title}>Today's Progress</Text>
      
      <View style={styles.calorieContainer}>
        <View style={styles.calorieInfo}>
          <Text style={styles.calorieValue}>
            {caloriesConsumed.toFixed(0)}
          </Text>
          <Text style={styles.calorieLabel}>consumed</Text>
        </View>
        
        <View style={styles.caloireRemainder}>
          <Text style={styles.remainingValue}>
            {caloriesRemaining.toFixed(0)}
          </Text>
          <Text style={styles.remainingLabel}>
            calories remaining
          </Text>
        </View>
        
        <View style={styles.calorieInfo}>
          <Text style={styles.calorieValue}>
            {caloriesGoal.toFixed(0)}
          </Text>
          <Text style={styles.calorieLabel}>goal</Text>
        </View>
      </View>
      
      <ProgressBar
        value={caloriesConsumed}
        max={caloriesGoal}
        color={
          calorieProgress < 80
            ? Theme.colors.primary
            : calorieProgress < 100
            ? Theme.colors.warning
            : Theme.colors.error
        }
        height={8}
        style={styles.progressBar}
      />
      
      <View style={styles.macroContainer}>
        <View style={styles.macroItem}>
          <Text style={styles.macroLabel}>Protein</Text>
          <Text style={styles.macroValues}>
            <Text style={styles.macroConsumed}>{protein.consumed.toFixed(0)}g</Text>
            <Text style={styles.macroGoal}> / {protein.goal}g</Text>
          </Text>
          <ProgressBar
            value={protein.consumed}
            max={protein.goal}
            height={6}
            color={Theme.colors.primary}
          />
        </View>
        
        <View style={styles.macroItem}>
          <Text style={styles.macroLabel}>Carbs</Text>
          <Text style={styles.macroValues}>
            <Text style={styles.macroConsumed}>{carbs.consumed.toFixed(0)}g</Text>
            <Text style={styles.macroGoal}> / {carbs.goal}g</Text>
          </Text>
          <ProgressBar
            value={carbs.consumed}
            max={carbs.goal}
            height={6}
            color={Theme.colors.secondary}
          />
        </View>
        
        <View style={styles.macroItem}>
          <Text style={styles.macroLabel}>Fat</Text>
          <Text style={styles.macroValues}>
            <Text style={styles.macroConsumed}>{fat.consumed.toFixed(0)}g</Text>
            <Text style={styles.macroGoal}> / {fat.goal}g</Text>
          </Text>
          <ProgressBar
            value={fat.consumed}
            max={fat.goal}
            height={6}
            color={Theme.colors.accent}
          />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: Theme.fontSizes.lg,
    color: Theme.colors.gray[800],
    marginBottom: Theme.spacing.md,
  },
  calorieContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Theme.spacing.sm,
  },
  calorieInfo: {
    alignItems: 'center',
  },
  calorieValue: {
    fontFamily: 'Poppins-Bold',
    fontSize: Theme.fontSizes.xl,
    color: Theme.colors.gray[900],
  },
  calorieLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: Theme.fontSizes.xs,
    color: Theme.colors.gray[500],
  },
  caloireRemainder: {
    alignItems: 'center',
  },
  remainingValue: {
    fontFamily: 'Poppins-Bold',
    fontSize: Theme.fontSizes.lg,
    color: Theme.colors.primary,
  },
  remainingLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: Theme.fontSizes.xs,
    color: Theme.colors.gray[500],
  },
  progressBar: {
    marginBottom: Theme.spacing.md,
  },
  macroContainer: {
    marginTop: Theme.spacing.md,
  },
  macroItem: {
    marginBottom: Theme.spacing.sm,
  },
  macroLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[700],
  },
  macroValues: {
    fontFamily: 'Inter-Regular',
    fontSize: Theme.fontSizes.sm,
    marginVertical: 2,
  },
  macroConsumed: {
    fontFamily: 'Inter-SemiBold',
    color: Theme.colors.gray[900],
  },
  macroGoal: {
    color: Theme.colors.gray[500],
  },
});