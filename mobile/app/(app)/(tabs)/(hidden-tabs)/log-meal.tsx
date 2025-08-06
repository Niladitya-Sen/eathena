import { Collapsible } from '@/components/Collapsible'
import { Card } from '@/components/ui/Card'
import { Theme } from '@/constants/Theme'
import { useScanContext } from '@/context/ScanContext'
import { fetchWithToken } from '@/utils/fetch-with-token'
import { getRatingColour } from '@/utils/get-rating-color'
import dayjs from 'dayjs'
import { useFocusEffect, useRouter } from 'expo-router'
import React, { useCallback, useState } from 'react'
import { Alert, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

type MealType = {
    date: Date;
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    healthRating: string;
    imageURL: string | null;
    brand: string | null;
    id: number;
    cholesterol?: number | null;
    sodium: number | null;
    saturatedFat: number | null;
    sugars: number | null;
    salt: number | null;
    allergens: string;
    traces: string;
    ingredients: string;
}

export default function LogMeals() {
    const [meals, setMeals] = useState<MealType[]>([])
    const { setNutritionInfo } = useScanContext();
    const router = useRouter();

    const groupedMeals = meals.reduce((acc: Record<string, MealType[]>, meal) => {
        const dateKey = dayjs(meal.date).format("DD-MM-YYYY");
        if (!acc[dateKey]) {
            acc[dateKey] = [];
        }
        acc[dateKey].push(meal);
        return acc;
    }, {} as Record<string, MealType[]>);

    useFocusEffect(
        useCallback(() => {
            (async () => {
                try {
                    const response = await fetchWithToken("meals");
                    if (!response.ok) {
                        throw new Error("Failed to fetch meals");
                    }
                    const data = await response.json();
                    console.log(data)
                    setMeals(data);
                } catch (error) {
                    Alert.alert("Error", "Failed to load meals. Please try again later.")
                    console.error("Error loading meals:", error);
                }
            })()
        }, [])
    )
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Meals</Text>
            </View>
            <ScrollView style={{
                flex: 1,
                paddingHorizontal: Theme.spacing.md,
            }}>
                {
                    Object.entries(groupedMeals).map(([dateKey, meals]) => (
                        <Collapsible key={dateKey} title={dateKey}>
                            {meals.map((meal) => (
                                <TouchableOpacity activeOpacity={1} key={meal.id} onPress={async () => {
                                    setNutritionInfo({
                                        name: meal.name,
                                        brand: meal.brand ?? "",
                                        image: meal.imageURL ?? "",
                                        servingSize: "",
                                        calories: meal.calories,
                                        protein: meal.protein,
                                        carbs: meal.carbs,
                                        fat: meal.fats,
                                        healthRating: meal.healthRating,
                                        cholesterol: meal.cholesterol ?? null,
                                        sodium: meal.sodium ?? null,
                                        saturatedFat: meal.saturatedFat ?? null,
                                        sugars: meal.sugars ?? null,
                                        salt: meal.salt ?? null,
                                        allergens: JSON.parse(meal.allergens ?? "[]"),
                                        traces: JSON.parse(meal.traces ?? "[]"),
                                        ingredients: meal.ingredients ?? "",
                                    });
                                    router.push("/(app)/(tabs)/(hidden-tabs)/results");
                                }}>
                                    <Card style={styles.resultCard}>
                                        <View style={styles.foodImageContainer}>
                                            <Image
                                                source={{ uri: meal.imageURL! }}
                                                style={styles.foodImage}
                                            />
                                        </View>

                                        <View
                                            style={{
                                                display: "flex",
                                                flexDirection: "row",
                                                justifyContent: "space-between",
                                                alignItems: "flex-start",
                                            }}
                                        >
                                            <View
                                                style={{
                                                    flex: 1,
                                                }}
                                            >
                                                <Text style={styles.foodName}>{meal.name}</Text>
                                                {!!meal.brand && (
                                                    <Text style={styles.foodBrand}>{meal.brand}</Text>
                                                )}
                                            </View>
                                            <View
                                                style={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    justifyContent: "center",
                                                    alignItems: "center",
                                                    width: 60,
                                                    height: 60,
                                                    borderRadius: 18,
                                                    backgroundColor: getRatingColour(
                                                        meal.healthRating as any
                                                    ),
                                                }}
                                            >
                                                <Text
                                                    style={{
                                                        fontFamily: "Inter-Bold",
                                                        color: "white",
                                                        fontSize: Theme.fontSizes.lg,
                                                    }}
                                                >
                                                    {meal.healthRating}
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.nutritionContainer}>
                                            <View style={styles.nutritionItem}>
                                                <Text style={styles.nutritionValue}>{meal.calories.toLocaleString('en-IN', { maximumFractionDigits: 1 })}</Text>
                                                <Text style={styles.nutritionLabel}>Calories</Text>
                                            </View>

                                            <View style={styles.nutritionDivider} />

                                            <View style={styles.nutritionItem}>
                                                <Text style={styles.nutritionValue}>{meal.protein.toLocaleString('en-IN', { maximumFractionDigits: 1 })}g</Text>
                                                <Text style={styles.nutritionLabel}>Protein</Text>
                                            </View>

                                            <View style={styles.nutritionDivider} />

                                            <View style={styles.nutritionItem}>
                                                <Text style={styles.nutritionValue}>{meal.carbs.toLocaleString('en-IN', { maximumFractionDigits: 1 })}g</Text>
                                                <Text style={styles.nutritionLabel}>Carbs</Text>
                                            </View>

                                            <View style={styles.nutritionDivider} />

                                            <View style={styles.nutritionItem}>
                                                <Text style={styles.nutritionValue}>{meal.fats.toLocaleString('en-IN', { maximumFractionDigits: 1 })}g</Text>
                                                <Text style={styles.nutritionLabel}>Fat</Text>
                                            </View>
                                        </View>
                                    </Card>
                                </TouchableOpacity>
                            ))}
                        </Collapsible>
                    ))
                }
            </ScrollView>
        </SafeAreaView>
    )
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
    headerTitle: {
        fontFamily: "Poppins-Bold",
        fontSize: Theme.fontSizes.xxl,
        color: Theme.colors.gray[900],
    },
    resultCard: {
        margin: Theme.spacing.md,
        padding: Theme.spacing.md,
    },
    resultHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: Theme.spacing.md,
    },
    resultTitle: {
        fontFamily: "Poppins-SemiBold",
        fontSize: Theme.fontSizes.xl,
        color: Theme.colors.gray[800],
    },
    newScanButton: {
        fontFamily: "Inter-SemiBold",
        fontSize: Theme.fontSizes.sm,
        color: Theme.colors.primary,
    },
    foodImageContainer: {
        width: "100%",
        height: 200,
        borderRadius: Theme.borderRadius.lg,
        overflow: "hidden",
        marginBottom: 20,
    },
    foodImage: {
        width: "100%",
        height: "100%",
        resizeMode: "contain",
    },
    foodName: {
        fontFamily: "Poppins-SemiBold",
        fontSize: Theme.fontSizes.lg,
        color: Theme.colors.gray[900],
    },
    foodBrand: {
        fontFamily: "Inter-Regular",
        fontSize: Theme.fontSizes.sm,
        color: Theme.colors.gray[600],
        marginBottom: Theme.spacing.md,
    },
    nutritionContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginVertical: Theme.spacing.sm,
        paddingVertical: Theme.spacing.md,
        backgroundColor: Theme.colors.gray[100],
        borderRadius: Theme.borderRadius.lg,
    },
    nutritionItem: {
        flex: 1,
        alignItems: "center",
    },
    nutritionDivider: {
        width: 1,
        height: "80%",
        backgroundColor: Theme.colors.gray[300],
    },
    nutritionValue: {
        fontFamily: "Poppins-Bold",
        fontSize: Theme.fontSizes.lg,
        color: Theme.colors.gray[900],
    },
    nutritionLabel: {
        fontFamily: "Inter-Regular",
        fontSize: Theme.fontSizes.xs,
        color: Theme.colors.gray[600],
    },
})