import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { Theme } from "@/constants/Theme";
import { Food } from "@/types";
import Feather from "@expo/vector-icons/Feather";

interface FoodCardProps {
  food: Food;
  onPress?: () => void;
  onAdd?: () => void;
}

export function FoodCard({ food, onPress, onAdd }: Readonly<FoodCardProps>) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.imageContainer}>
        {food.imageURL ? (
          <Image source={{ uri: food.imageURL }} style={styles.image} />
        ) : (
          <View style={styles.placeholderImage} />
        )}
      </View>
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {food.name}
        </Text>
        {food.brand && (
          <Text style={styles.brand} numberOfLines={1}>
            {food.brand}
          </Text>
        )}
        <View style={styles.nutritionRow}>
          <Text style={styles.calories}>{food.calories.toLocaleString('en-IN', {
            maximumFractionDigits: 1,
          })} kcal</Text>
          <View style={styles.macros}>
            <Text style={styles.macroText}>P: {food.protein.toLocaleString('en-IN', {
              maximumFractionDigits: 1,
            })}g</Text>
            <Text style={styles.macroText}>C: {food.carbs.toLocaleString('en-IN', {
              maximumFractionDigits: 1,
            })}g</Text>
            <Text style={styles.macroText}>F: {food.fats.toLocaleString('en-IN', {
              maximumFractionDigits: 1,
            })}g</Text>
          </View>
        </View>
      </View>
      {onAdd && (
        <TouchableOpacity
          style={styles.addButton}
          onPress={(e) => {
            e.stopPropagation();
            onAdd();
          }}
        >
          <Feather name="plus" size={20} color={Theme.colors.white} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.borderRadius.lg,
    marginBottom: Theme.spacing.md,
    padding: Theme.spacing.sm,
    ...Theme.shadows.sm,
    position: "relative",
  },
  imageContainer: {
    width: 70,
    height: 70,
    borderRadius: Theme.borderRadius.md,
    overflow: "hidden",
    marginRight: Theme.spacing.md,
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  placeholderImage: {
    width: "100%",
    height: "100%",
    backgroundColor: Theme.colors.gray[200],
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
  },
  name: {
    fontFamily: "Inter-SemiBold",
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.gray[900],
    marginBottom: 2,
  },
  brand: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.xs,
    color: Theme.colors.gray[500],
    marginBottom: Theme.spacing.xs,
  },
  nutritionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  calories: {
    fontFamily: "Inter-Bold",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[800],
  },
  macros: {
    flexDirection: "row",
    gap: 8,
  },
  macroText: {
    fontFamily: "Inter-Medium",
    fontSize: Theme.fontSizes.xs,
    color: Theme.colors.gray[600],
  },
  addButton: {
    position: "absolute",
    right: 12,
    top: 12,
    backgroundColor: Theme.colors.primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
});
