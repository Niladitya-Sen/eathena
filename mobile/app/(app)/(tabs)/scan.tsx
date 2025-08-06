import { Button } from "@/components/ui/Button";
import { PlatformSafeCircle } from "@/components/ui/PlatformSafeCircle";
import { Theme } from "@/constants/Theme";
import { NutritionInfo, useScanContext } from "@/context/ScanContext";
import { EXPO_PUBLIC_API_URL } from "@/env";
import { fetchWithToken } from "@/utils/fetch-with-token";
import AntDesign from "@expo/vector-icons/AntDesign";
import Feather from "@expo/vector-icons/Feather";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import {
  CameraCapturedPicture,
  CameraType,
  CameraView,
  Camera as ExpoCamera,
} from "expo-camera";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type ScanMode = "camera" | "barcode" | "results" | "web-placeholder";

const AnimatedAntDesign = Animated.createAnimatedComponent(AntDesign);

export default function ScanScreen() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanType, setScanType] = useState<"camera" | "barcode">("camera");
  const [mode, setMode] = useState<ScanMode>(
    Platform.OS === "web" ? "web-placeholder" : "camera"
  );
  const [cameraType, setCameraType] = useState<CameraType>("back");
  const cameraViewRef = useRef<CameraView>(null);
  const { setNutritionInfo } = useScanContext();
  const router = useRouter();
  const [overlayVisible, setOverlayVisible] = useState(false);
  const [cameraKey, setCameraKey] = useState(0);
  const [barcodeScanned, setBarcodeScanned] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setCameraKey((prevKey) => prevKey + 1);
    }, [])
  );

  useEffect(() => {
    // Only request camera permissions on native platforms
    if (Platform.OS !== "web" && ExpoCamera) {
      (async () => {
        const { status } = await ExpoCamera.requestCameraPermissionsAsync();
        setHasPermission(status === "granted");
      })();
    } else {
      // On web, we'll use a placeholder
      setHasPermission(false);
    }
  }, [cameraKey]);

  async function takePicture(): Promise<CameraCapturedPicture | undefined> {
    if (cameraViewRef.current) {
      const photo = await cameraViewRef.current?.takePictureAsync({
        quality: 0.5,
        skipProcessing: true,
        base64: true,
      });

      return photo;
    }
  }

  async function analyzePhoto() {
    try {
      setOverlayVisible(true);

      const photo = await takePicture();

      if (!photo) {
        Alert.alert("Error", "Failed to take picture");
        return;
      }

      const base64 = photo.base64;
      const extension = photo.uri.split(".").pop();

      const response = await fetchWithToken(`vision`, {
        method: "POST",
        body: JSON.stringify({
          image: `data:image/${extension};base64,${base64}`,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        Alert.alert("Error", "Failed to analyze photo");
        return;
      }
      const data = await response.json();
      console.log(data);
      setNutritionInfo(data);
      router.push("/(app)/(tabs)/(hidden-tabs)/results");
    } catch (error) {
      console.error("Error analyzing photo:", error);
      Alert.alert("Error", "Failed to analyze photo");
    } finally {
      setOverlayVisible(false);
    }
  }

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (barcodeScanned) return;

    try {
      setOverlayVisible(true);
      const response = await fetch(
        `https://world.openfoodfacts.org/api/v0/product/${data}.json`
      );

      console.log(`https://world.openfoodfacts.org/api/v2/product/${data}.json`);
      const data_ = await response.json();

      if (data_.status !== 1) {
        console.error("Product not found");
        return;
      }

      const product = data_.product;
      const nutriments = product.nutriments ?? {};

      const getNutrient = (key: string): number | null => {
        const val = nutriments[`${key}_100g`] ?? nutriments[key];
        return val !== undefined ? Number(val) : null;
      };

      const info: NutritionInfo = {
        brand: (product.brands ?? "").split(",")[0].trim(),
        name: product.product_name ?? "Unknown Product",
        image: product.image_url ?? "",
        servingSize: product.serving_size ?? "Unknown",
        calories: getNutrient("energy-kcal") ?? 0,
        protein: getNutrient("proteins") ?? 0,
        carbs: getNutrient("carbohydrates") ?? 0,
        fat: getNutrient("fat") ?? 0,
        sodium: getNutrient("sodium") ?? 0,
        sugars: getNutrient("sugars") ?? 0,
        cholesterol: getNutrient("cholesterol") ?? 0,
        saturatedFat: getNutrient("saturated-fat") ?? 0,
        salt: getNutrient("salt") ?? 0,
        healthRating: (product.nutriscore_grade ?? "N/A").toUpperCase(),
        allergens: Array.isArray(product.allergens_tags) ? product.allergens_tags.map((a: string) => a.replace(/^en:/, "")) : [],
        traces: Array.isArray(product.traces_tags) ? product.traces_tags.map((t: string) => t.replace(/^en:/, "")) : [],
        ingredients: product.ingredients_text ?? "",
      };

      setNutritionInfo(info);
      router.push("/(app)/(tabs)/(hidden-tabs)/results");
    } catch (error) {
      console.log(error);
    } finally {
      setOverlayVisible(false);
      setBarcodeScanned(false);
    }
  };


  const handlePhotoAnalysis = async () => {
    if (scanType === "camera") {
      await analyzePhoto();
    }
  };

  if (Platform.OS !== "web" && hasPermission === null) {
    return <Text>Requesting camera permission...</Text>;
  }

  if (Platform.OS !== "web" && hasPermission === false) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          Camera access is required to use the food scanner.
        </Text>
        <Button
          title="Request Permission"
          onPress={async () => {
            if (ExpoCamera) {
              const { status } =
                await ExpoCamera.requestCameraPermissionsAsync();
              setHasPermission(status === "granted");
            }
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {overlayVisible && (
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              zIndex: 9999,
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              display: "flex",
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              gap: Theme.spacing.md,
            },
          ]}
        >
          <ActivityIndicator size="large" color="#fff" />
          <Text
            style={{ color: "#fff", fontSize: 18, fontFamily: "Inter-Medium" }}
          >
            Analyzing food...
          </Text>
        </View>
      )}

      {Platform.OS !== "web" &&
        (mode === "camera" || mode === "barcode") &&
        ExpoCamera && (
          <View style={styles.cameraContainer}>
            <CameraView
              key={cameraKey}
              ref={cameraViewRef}
              style={styles.camera}
              facing={cameraType}
              onBarcodeScanned={(e) => {
                setBarcodeScanned(true);
                if (mode === "barcode" && !barcodeScanned) {
                  handleBarCodeScanned(e);
                }
              }}
            ></CameraView>
            <View
              style={[
                styles.overlay,
                StyleSheet.absoluteFill,
                {
                  flex: 1,
                },
              ]}
            >
              <View style={styles.topBar}>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setMode("camera")}
                >
                  <PlatformSafeCircle size={28} color="#fff" />
                </TouchableOpacity>
              </View>

              <View style={styles.scanArea}>
                {/* Visual guide for scanning */}
                {mode === "camera" ? (
                  <View style={styles.scanFrame} />
                ) : (
                  <View style={styles.barcodeFrame} />
                )}
                <Text style={styles.scanText}>
                  {mode === "camera"
                    ? "Point camera at food to analyze"
                    : "Scan product barcode"}
                </Text>
              </View>

              <View style={[styles.cameraControls]}>
                <TouchableOpacity
                  style={[
                    styles.modeButton,
                    mode === "camera" && styles.activeModeButton,
                  ]}
                  onPress={() => setMode("camera")}
                >
                  <Feather name="camera" size={24} color="#fff" />
                  <Text style={styles.modeButtonText}>Photo</Text>
                </TouchableOpacity>

                {mode === "camera" ? (
                  <TouchableOpacity
                    style={styles.captureButton}
                    onPress={handlePhotoAnalysis}
                  >
                    <View style={styles.captureButtonInner} />
                  </TouchableOpacity>
                ) : (
                  <View style={styles.placeholder} />
                )}

                <TouchableOpacity
                  style={[
                    styles.modeButton,
                    mode === "barcode" && styles.activeModeButton,
                  ]}
                  onPress={() => setMode("barcode")}
                >
                  <FontAwesome6 name="barcode" size={24} color="#fff" />
                  <Text style={styles.modeButtonText}>Barcode</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
    </SafeAreaView>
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
  activeModeButton: {
    // Styling for active mode button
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
    fontSize: Theme.fontSizes.xl,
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
});
