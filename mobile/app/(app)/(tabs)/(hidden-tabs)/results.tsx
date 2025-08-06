import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Theme } from "@/constants/Theme";
import { useScanContext } from "@/context/ScanContext";
import { fetchWithToken } from "@/utils/fetch-with-token";
import { getRatingColour } from "@/utils/get-rating-color";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Results() {
  const { nutritionInfo } = useScanContext();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogFood() {
    try {
      setIsLoading(true);

      if (!nutritionInfo) {
        console.error("No nutrition info available to log.");
        return;
      }
      console.log(nutritionInfo)
      const response = await fetchWithToken("meals", {
        method: "POST",
        body: JSON.stringify({
          name: nutritionInfo.name,
          brand: nutritionInfo.brand,
          calories: nutritionInfo.calories,
          protein: nutritionInfo.protein,
          carbs: nutritionInfo.carbs,
          fats: nutritionInfo.fat,
          healthRating: nutritionInfo.healthRating,
          imageURL: nutritionInfo.image,
          allergens: nutritionInfo.allergens,
          traces: nutritionInfo.traces,
          ingredients: nutritionInfo.ingredients,
          cholesterol: nutritionInfo.cholesterol,
          sodium: nutritionInfo.sodium,
          saturatedFat: nutritionInfo.saturatedFat,
          sugars: nutritionInfo.sugars,
          salt: nutritionInfo.salt,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        Alert.alert("Food Logged", "Your food has been logged successfully!");
      } else {
        const errorData = await response.json();
        console.log(errorData)
        Alert.alert("Error", errorData.message ?? "Failed to log food.");
      }
    } catch (error) {
      console.error("Error logging food:", error);
      Alert.alert("Error", "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  }

  if (!nutritionInfo) {
    return (
      <View
        style={{
          ...styles.webPlaceholder,
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: Theme.spacing.xl,
          backgroundColor: Theme.colors.gray[100],
        }}
      >
        <Text style={styles.webPlaceholderTitle}>No Scan Results</Text>
        <Text style={styles.webPlaceholderText}>
          Please scan a food item to see the results.
        </Text>
        <Button
          title="Start Scanning"
          onPress={() => {
            router.push("/(app)/(tabs)/scan");
          }}
          style={styles.webDemoButton}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.resultsContainer}>
      <Card style={styles.resultCard}>
        <View style={styles.resultHeader}>
          <Text style={styles.resultTitle}>Scan Results</Text>
          <TouchableOpacity onPress={() => {
            router.push("/(app)/(tabs)/scan");
          }}>
            <Text style={styles.newScanButton}>New Scan</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.foodImageContainer}>
          <Image
            source={{ uri: nutritionInfo.image }}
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
            <Text style={styles.foodName}>{nutritionInfo.name}</Text>
            {!!nutritionInfo.brand && (
              <Text style={styles.foodBrand}>{nutritionInfo.brand}</Text>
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
              borderRadius: 16,
              backgroundColor: getRatingColour(
                nutritionInfo.healthRating as any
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
              {nutritionInfo.healthRating}
            </Text>
          </View>
        </View>

        <View style={styles.nutritionContainer}>
          <View style={styles.nutritionItem}>
            <Text style={styles.nutritionValue}>{nutritionInfo.calories?.toLocaleString('en-IN', { maximumFractionDigits: 1 })}</Text>
            <Text style={styles.nutritionLabel}>Calories</Text>
          </View>

          <View style={styles.nutritionDivider} />

          <View style={styles.nutritionItem}>
            <Text style={styles.nutritionValue}>{nutritionInfo.protein?.toLocaleString('en-IN', { maximumFractionDigits: 1 })}g</Text>
            <Text style={styles.nutritionLabel}>Protein</Text>
          </View>

          <View style={styles.nutritionDivider} />

          <View style={styles.nutritionItem}>
            <Text style={styles.nutritionValue}>{nutritionInfo.carbs?.toLocaleString('en-IN', { maximumFractionDigits: 1 })}g</Text>
            <Text style={styles.nutritionLabel}>Carbs</Text>
          </View>

          <View style={styles.nutritionDivider} />

          <View style={styles.nutritionItem}>
            <Text style={styles.nutritionValue}>{nutritionInfo.fat?.toLocaleString('en-IN', { maximumFractionDigits: 1 })}g</Text>
            <Text style={styles.nutritionLabel}>Fat</Text>
          </View>
        </View>

        <View style={styles.newFieldsContainer}>
          <View style={styles.newFieldItem}>
            <Text style={styles.newFieldLabel}>Sodium</Text>
            <Text style={styles.newFieldValue}>{nutritionInfo.sodium}mg</Text>
          </View>

          <View style={styles.newFieldItem}>
            <Text style={styles.newFieldLabel}>Cholesterol</Text>
            <Text style={styles.newFieldValue}>{nutritionInfo.cholesterol}mg</Text>
          </View>

          <View style={styles.newFieldItem}>
            <Text style={styles.newFieldLabel}>Saturated Fat</Text>
            <Text style={styles.newFieldValue}>{nutritionInfo.saturatedFat}g</Text>
          </View>

          <View style={styles.newFieldItem}>
            <Text style={styles.newFieldLabel}>Sugars</Text>
            <Text style={styles.newFieldValue}>{nutritionInfo.sugars}g</Text>
          </View>

          <View style={styles.newFieldItem}>
            <Text style={styles.newFieldLabel}>Salt</Text>
            <Text style={styles.newFieldValue}>{nutritionInfo.salt}g</Text>
          </View>
        </View>

        <View style={styles.newFieldsContainer}>
          <Text style={styles.newFieldLabel}>Ingredients</Text>
          <Text style={{
            marginTop: Theme.spacing.sm,
            lineHeight: Theme.fontSizes.sm * 1.5,
            fontFamily: "Inter-Regular",
            fontSize: Theme.fontSizes.sm,
            color: Theme.colors.gray[800],
          }}>
            {nutritionInfo.ingredients?.split("Allergen")[0] || "No ingredients listed."}
          </Text>
        </View>

        <View style={styles.newFieldsContainer}>
          <Text style={styles.newFieldLabel}>Allergy Information</Text>

          <Text style={[styles.newFieldValue, {
            marginTop: Theme.spacing.sm,
            fontFamily: "Inter-SemiBold",
            fontSize: Theme.fontSizes.sm,
            color: Theme.colors.gray[800],
          }]}>Contains</Text>
          {
            nutritionInfo.allergens.length > 0 ? (
              <View style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: Theme.spacing.sm,
                marginTop: Theme.spacing.sm,
              }}>
                {nutritionInfo.allergens.map((allergen, index) => (
                  <Text key={index} style={{
                    fontFamily: "Inter-Regular",
                    fontSize: Theme.fontSizes.sm,
                    color: Theme.colors.white,
                    backgroundColor: Theme.colors.accent,
                    borderRadius: Theme.borderRadius.sm,
                    paddingVertical: Theme.spacing.xs,
                    paddingHorizontal: Theme.spacing.sm,
                  }}>
                    {(allergen.charAt(0).toUpperCase() + allergen.slice(1)).replaceAll("-", " ")}
                  </Text>
                ))}
              </View>
            ) : (
              <Text style={{
                marginTop: Theme.spacing.sm,
                lineHeight: Theme.fontSizes.sm * 1.5,
                fontFamily: "Inter-Regular",
                fontSize: Theme.fontSizes.sm,
                color: Theme.colors.gray[800],
              }}>
                No allergens listed.
              </Text>
            )
          }
          <Text style={[styles.newFieldValue, {
            marginTop: Theme.spacing.md,
            fontFamily: "Inter-SemiBold",
            fontSize: Theme.fontSizes.sm,
            color: Theme.colors.gray[800],
          }]}>May Contain</Text>
          {
            nutritionInfo.traces.length > 0 ? (
              <View style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: Theme.spacing.sm,
                marginTop: Theme.spacing.sm,
              }}>
                {nutritionInfo.traces.map((trace, index) => (
                  <Text key={index} style={{
                    fontFamily: "Inter-Regular",
                    fontSize: Theme.fontSizes.sm,
                    color: Theme.colors.white,
                    backgroundColor: Theme.colors.secondary,
                    borderRadius: Theme.borderRadius.sm,
                    paddingVertical: Theme.spacing.xs,
                    paddingHorizontal: Theme.spacing.sm,
                  }}>
                    {(trace.charAt(0).toUpperCase() + trace.slice(1)).replaceAll("-", " ")}
                  </Text>
                ))}
              </View>
            ) : (
              <Text style={{
                marginTop: Theme.spacing.sm,
                lineHeight: Theme.fontSizes.sm * 1.5,
                fontFamily: "Inter-Regular",
                fontSize: Theme.fontSizes.sm,
                color: Theme.colors.gray[800],
              }}>
                No allergens listed.
              </Text>
            )
          }
        </View>

        <View style={styles.buttonGroup}>
          <Button title="Log This Food" style={styles.logButton} onPress={handleLogFood} isLoading={isLoading} />
        </View>
      </Card>

      <View style={styles.spacing} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Theme.spacing.xl,
  },
  permissionText: {
    fontFamily: "Inter-Medium",
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.gray[700],
    textAlign: "center",
    marginBottom: Theme.spacing.xl,
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "space-between",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: Theme.spacing.md,
    paddingTop: Platform.OS === "android" ? Theme.spacing.xl : Theme.spacing.md,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  scanArea: {
    alignItems: "center",
  },
  scanFrame: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: Theme.colors.white,
    borderRadius: 20,
    marginBottom: Theme.spacing.md,
  },
  barcodeFrame: {
    width: 280,
    height: 100,
    borderWidth: 2,
    borderColor: Theme.colors.white,
    borderRadius: 8,
    marginBottom: Theme.spacing.md,
  },
  scanText: {
    fontFamily: "Inter-SemiBold",
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.white,
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  cameraControls: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: Platform.OS === "ios" ? 40 : 20,
    paddingHorizontal: Theme.spacing.md,
  },
  modeButton: {
    alignItems: "center",
  },
  modeButtonText: {
    fontFamily: "Inter-Medium",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.white,
    marginTop: 4,
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255,255,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  captureButtonInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Theme.colors.white,
  },
  placeholder: {
    width: 70,
  },
  resultsContainer: {
    flex: 1,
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
    marginBottom: Theme.spacing.md,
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
    marginVertical: Theme.spacing.md,
    paddingVertical: Theme.spacing.md,
    backgroundColor: Theme.colors.gray[100],
    borderRadius: Theme.borderRadius.lg,
    borderColor: Theme.colors.gray[200],
    borderWidth: 1,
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
  servingInfo: {
    alignItems: "center",
    marginBottom: Theme.spacing.md,
  },
  servingText: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[600],
  },
  buttonGroup: {
    marginTop: Theme.spacing.md,
  },
  logButton: {
    width: "100%",
  },
  alternativesSection: {
    padding: Theme.spacing.md,
  },
  sectionTitle: {
    fontFamily: "Poppins-SemiBold",
    fontSize: Theme.fontSizes.lg,
    color: Theme.colors.gray[800],
    marginBottom: Theme.spacing.md,
  },
  spacing: {
    height: 100,
  },
  webPlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Theme.spacing.xl,
    backgroundColor: Theme.colors.gray[100],
  },
  webPlaceholderTitle: {
    fontFamily: "Poppins-SemiBold",
    fontSize: Theme.fontSizes.xl,
    color: Theme.colors.gray[800],
    marginBottom: Theme.spacing.md,
  },
  webPlaceholderText: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.gray[700],
    textAlign: "center",
    marginBottom: Theme.spacing.xl,
    maxWidth: 500,
  },
  webDemoButton: {
    minWidth: 250,
  },
  newFieldsContainer: {
    backgroundColor: Theme.colors.gray[100],
    borderRadius: Theme.borderRadius.lg,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
    marginTop: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Theme.colors.gray[200],
  },
  newFieldItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.gray[200],
  },
  newFieldLabel: {
    fontFamily: "Inter-SemiBold",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[700],
  },
  newFieldValue: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[900],
  },
});
