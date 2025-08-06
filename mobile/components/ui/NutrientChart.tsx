import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { Theme } from '@/constants/Theme';

interface NutrientChartProps {
  protein: number;
  carbs: number;
  fat: number;
  title?: string;
}

export function NutrientChart({ protein, carbs, fat, title }: Readonly<NutrientChartProps>) {
  // Calculate total for percentages
  const total = protein + carbs + fat;
  
  // Data for pie chart
  const data = [
    {
      name: 'Protein',
      value: protein,
      color: Theme.colors.primary,
      legendFontColor: Theme.colors.gray[700],
      legendFontFamily: 'Inter-Medium',
      legendFontSize: 12,
    },
    {
      name: 'Carbs',
      value: carbs,
      color: Theme.colors.secondary,
      legendFontColor: Theme.colors.gray[700],
      legendFontFamily: 'Inter-Medium',
      legendFontSize: 12,
    },
    {
      name: 'Fat',
      value: fat,
      color: Theme.colors.accent,
      legendFontColor: Theme.colors.gray[700],
      legendFontFamily: 'Inter-Medium',
      legendFontSize: 12,
    },
  ];

  const screenWidth = Dimensions.get('window').width - 32;

  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      <PieChart
        data={data}
        width={screenWidth}
        height={220}
        chartConfig={{
          backgroundColor: Theme.colors.white,
          backgroundGradientFrom: Theme.colors.white,
          backgroundGradientTo: Theme.colors.white,
          color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
        }}
        accessor="value"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute
      />
      <View style={styles.percentageContainer}>
        <View style={styles.nutrientItem}>
          <View style={[styles.colorIndicator, { backgroundColor: Theme.colors.primary }]} />
          <Text style={styles.nutrientName}>Protein</Text>
          <Text style={styles.nutrientPercentage}>{total > 0 ? Math.round((protein / total) * 100) : 0}%</Text>
        </View>
        <View style={styles.nutrientItem}>
          <View style={[styles.colorIndicator, { backgroundColor: Theme.colors.secondary }]} />
          <Text style={styles.nutrientName}>Carbs</Text>
          <Text style={styles.nutrientPercentage}>{total > 0 ? Math.round((carbs / total) * 100) : 0}%</Text>
        </View>
        <View style={styles.nutrientItem}>
          <View style={[styles.colorIndicator, { backgroundColor: Theme.colors.accent }]} />
          <Text style={styles.nutrientName}>Fat</Text>
          <Text style={styles.nutrientPercentage}>{total > 0 ? Math.round((fat / total) * 100) : 0}%</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Theme.colors.white,
    padding: Theme.spacing.md,
    borderRadius: Theme.borderRadius.lg,
    alignItems: 'center',
    marginVertical: Theme.spacing.md,
  },
  title: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: Theme.fontSizes.lg,
    color: Theme.colors.gray[800],
    marginBottom: Theme.spacing.md,
  },
  percentageContainer: {
    width: '100%',
    marginTop: Theme.spacing.md,
  },
  nutrientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.spacing.sm,
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: Theme.spacing.sm,
  },
  nutrientName: {
    fontFamily: 'Inter-Medium',
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[700],
    flex: 1,
  },
  nutrientPercentage: {
    fontFamily: 'Inter-Bold',
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[800],
  },
});