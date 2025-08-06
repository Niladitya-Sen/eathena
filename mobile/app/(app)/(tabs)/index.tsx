import React, { use, useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { Theme } from "@/constants/Theme";
import { DailyGoalCard } from "@/components/home/DailyGoalCard";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { FoodCard } from "@/components/food/FoodCard";
import Feather from "@expo/vector-icons/Feather";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useAuthContext } from "@/context/AuthContext";
import { EXPO_PUBLIC_API_URL } from "@/env";
import { Link, useFocusEffect, useRouter } from "expo-router";
import { fetchWithToken } from "@/utils/fetch-with-token";
import { Food } from "@/types";


const MOCK_RECENT_FOODS = [
  {
    id: "1",
    name: "Greek Yogurt with Berries",
    servingSize: 200,
    servingUnit: "g",
    calories: 150,
    protein: 15,
    carbs: 20,
    fat: 2,
    imageUrl:
      "https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
  },
  {
    id: "2",
    name: "Grilled Chicken Salad",
    brand: "Healthy Choice",
    servingSize: 250,
    servingUnit: "g",
    calories: 320,
    protein: 28,
    carbs: 12,
    fat: 18,
    imageUrl:
      "https://images.pexels.com/photos/1211887/pexels-photo-1211887.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
  },
];

export default function HomeScreen() {
  const { user } = useAuthContext();
  const router = useRouter();
  const [metrics, setMetrics] = useState({
    caloriesConsumed: 0,
    caloriesGoal: 0,
    protein: { consumed: 0, goal: 0 },
    carbs: { consumed: 0, goal: 0 },
    fat: { consumed: 0, goal: 0 },
  });
  const [foods, setFoods] = useState<Food[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          const response = await fetchWithToken("meals/todays-progress");
          const data: {
            calories: number | null;
            protein: number | null;
            carbs: number | null;
            fats: number | null;
          } = await response.json();
          if (response.ok) {
            setMetrics({
              caloriesConsumed: data.calories ?? 0,
              caloriesGoal: 2000, // This could be dynamic based on user settings
              protein: {
                consumed: data.protein ?? 0,
                goal: 140, // Example goal
              },
              carbs: {
                consumed: data.carbs ?? 0,
                goal: 200, // Example goal
              },
              fat: {
                consumed: data.fats ?? 0,
                goal: 65, // Example goal
              },
            });
          } else {
            Alert.alert("Error", "Failed to fetch daily progress data.");
          }
        } catch (error) {
          console.error("Error fetching daily progress:", error);
          Alert.alert("Error", "An unexpected error occurred.");
        }
      })();
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          const response = await fetchWithToken("meals?today=true");
          if (!response.ok) {
            throw new Error("Failed to fetch today's meals");
          }
          const data = await response.json();
          console.log(data);
          setFoods(data);
        } catch (error) {
          console.error("Error fetching daily progress:", error);
          Alert.alert("Error", "An unexpected error occurred.");
        }
      })();
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.name ?? "User"}!</Text>
            <Text style={styles.subGreeting}>
              Ready to track your nutrition today?
            </Text>
          </View>
          <TouchableOpacity>
            <Image
              source={user?.imageURL ? { uri: `${EXPO_PUBLIC_API_URL}/media/${user.imageURL}` } : require("@/assets/images/default-profile.png")}
              style={styles.avatar}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <TouchableOpacity style={styles.searchBar}>
            <Feather name="search" size={20} color={Theme.colors.gray[400]} />
            <Text style={styles.searchPlaceholder}>
              Search foods, recipes...
            </Text>
          </TouchableOpacity>
        </View>

        {/* Daily Goal Card */}
        <DailyGoalCard
          caloriesConsumed={metrics.caloriesConsumed}
          caloriesGoal={metrics.caloriesGoal}
          protein={metrics.protein}
          carbs={metrics.carbs}
          fat={metrics.fat}
        />

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <Link asChild href="/(app)/(tabs)/(hidden-tabs)/log-meal">
            <TouchableOpacity style={styles.actionButton}>
              <View
                style={[
                  styles.actionIcon,
                  { backgroundColor: Theme.colors.primaryLight },
                ]}
              >
                <FontAwesome6
                  name="utensils"
                  size={24}
                  color={Theme.colors.primary}
                />
              </View>
              <Text style={styles.actionText}>Log Meal</Text>
            </TouchableOpacity>
          </Link>

          <Link asChild href="/(app)/(tabs)/chat">
            <TouchableOpacity style={styles.actionButton}>
              <View
                style={[
                  styles.actionIcon,
                  { backgroundColor: Theme.colors.secondaryLight },
                ]}
              >
                <Feather
                  name="message-square"
                  size={24}
                  color={Theme.colors.secondary}
                />
              </View>
              <Text style={styles.actionText}>Ask Nutri</Text>
            </TouchableOpacity>
          </Link>

          <Link asChild href="/(app)/(tabs)/progress">
            <TouchableOpacity style={styles.actionButton}>
              <View
                style={[
                  styles.actionIcon,
                  { backgroundColor: Theme.colors.accentLight },
                ]}
              >
                <Feather
                  name="trending-up"
                  size={24}
                  color={Theme.colors.accent}
                />
              </View>
              <Text style={styles.actionText}>Progress</Text>
            </TouchableOpacity>
          </Link>
        </View>

        {/* Today's Meals */}
        <View style={styles.mealSection}>
          <Text style={styles.sectionTitle}>Today's Meals</Text>
          {
            foods.length === 0 && (
              <Text style={{ color: Theme.colors.gray[600], fontFamily: "Inter-Regular", marginLeft: Theme.spacing.md, marginBottom: Theme.spacing.md }}>
                No meals logged for today. Start adding your meals!
              </Text>
            )
          }
          <View style={styles.mealCard}>
            {foods.map((food) => (
              <FoodCard key={food.id} food={food} />
            ))}

            <TouchableOpacity style={styles.addMealButton} onPress={() => { router.push("/(app)/(tabs)/scan") }}>
              <Feather name="plus" size={20} color={Theme.colors.primary} />
              <Text style={styles.addMealText}>Add Food</Text>
            </TouchableOpacity>
          </View>

          <Button
            title="View All Meals"
            variant="secondary"
            style={styles.viewAllButton}
            onPress={() => router.push("/(app)/(tabs)/(hidden-tabs)/log-meal")}
          />
        </View>

        {/* Personalized Tip */}
        <Card style={styles.tipCard}>
          <Text style={styles.tipTitle}>Nutrition Tip</Text>
          <Text style={styles.tipText}>
            Try adding more protein to your breakfast to keep you fuller longer
            and reduce cravings throughout the day.
          </Text>
          <View style={styles.mascotContainer}>
            <Image
              source={{
                uri: "https://images.pexels.com/photos/5926389/pexels-photo-5926389.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
              }}
              style={styles.mascotImage}
            />
          </View>
        </Card>

        <View style={styles.spacing} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.xl,
    paddingBottom: Theme.spacing.md,
  },
  greeting: {
    fontFamily: "Poppins-Bold",
    fontSize: Theme.fontSizes.xl,
    color: Theme.colors.gray[900],
  },
  subGreeting: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[600],
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Theme.colors.primary,
  },
  searchContainer: {
    paddingHorizontal: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.borderRadius.lg,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    ...Theme.shadows.sm,
  },
  searchPlaceholder: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.gray[400],
    marginLeft: Theme.spacing.sm,
  },
  sectionTitle: {
    fontFamily: "Poppins-SemiBold",
    fontSize: Theme.fontSizes.lg,
    color: Theme.colors.gray[800],
    marginHorizontal: Theme.spacing.md,
    marginTop: Theme.spacing.lg,
    marginBottom: Theme.spacing.sm,
  },
  quickActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: Theme.spacing.md,
  },
  actionButton: {
    alignItems: "center",
    width: "30%",
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: Theme.borderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Theme.spacing.xs,
    ...Theme.shadows.sm,
  },
  actionText: {
    fontFamily: "Inter-Medium",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[700],
  },
  mealSection: {
    marginTop: Theme.spacing.lg,
  },
  mealCard: {
    marginHorizontal: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  mealHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Theme.spacing.sm,
  },
  mealTitle: {
    fontFamily: "Poppins-SemiBold",
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.gray[800],
  },
  mealCalories: {
    fontFamily: "Inter-SemiBold",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.primary,
  },
  addMealButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Theme.spacing.sm,
    marginTop: Theme.spacing.xs,
    borderWidth: 1,
    borderColor: Theme.colors.primary,
    borderRadius: Theme.borderRadius.lg,
    borderStyle: "dashed",
  },
  addMealText: {
    fontFamily: "Inter-Medium",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.primary,
    marginLeft: Theme.spacing.xs,
  },
  viewAllButton: {
    marginHorizontal: Theme.spacing.md,
  },
  tipCard: {
    marginHorizontal: Theme.spacing.md,
    marginTop: Theme.spacing.lg,
    position: "relative",
    overflow: "hidden",
    paddingBottom: 60,
  },
  tipTitle: {
    fontFamily: "Poppins-SemiBold",
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.gray[800],
    marginBottom: Theme.spacing.xs,
  },
  tipText: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[700],
    lineHeight: 20,
    marginRight: 60,
  },
  mascotContainer: {
    position: "absolute",
    bottom: -10,
    right: 10,
  },
  mascotImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  spacing: {
    height: 100,
  },
});
