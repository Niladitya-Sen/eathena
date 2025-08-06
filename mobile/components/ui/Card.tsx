import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Theme } from '@/constants/Theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'outlined' | 'elevated';
}

export function Card({ children, style, variant = 'default' }: Readonly<CardProps>) {
  return (
    <View style={[styles.card, getVariantStyles(variant), style]}>
      {children}
    </View>
  );
}

const getVariantStyles = (variant: string): ViewStyle => {
  switch (variant) {
    case 'outlined':
      return {
        borderWidth: 1,
        borderColor: Theme.colors.gray[200],
        shadowOpacity: 0,
        elevation: 0,
      };
    case 'elevated':
      return {
        ...Theme.shadows.lg,
      };
    default:
      return styles.defaultCard;
  }
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    margin: Theme.spacing.sm,
    ...Theme.shadows.md,
  },
  defaultCard: {
    ...Theme.shadows.sm,
  },
});