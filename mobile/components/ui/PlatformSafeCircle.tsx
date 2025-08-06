import Feather from "@expo/vector-icons/Feather";
import React from "react";
import { Platform, View, StyleSheet } from "react-native";

interface PlatformSafeCircleProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

/**
 * A platform-safe wrapper for the Circle component from lucide-react-native
 * Uses different implementations for web vs native to avoid onResponderTerminate warnings
 */
export function PlatformSafeCircle({
  size = 24,
  color = "currentColor",
  strokeWidth = 2,
}: PlatformSafeCircleProps) {
  // On web, we'll use a custom circle implementation to avoid the ResponderTerminate warning
  if (Platform.OS === "web") {
    return (
      <View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: color,
          },
        ]}
      />
    );
  }

  // On native platforms, we can use the original component
  return (
    <Feather
      name="circle"
      size={size}
      color={color}
      strokeWidth={strokeWidth}
    />
  );
}

const styles = StyleSheet.create({
  circle: {
    backgroundColor: "transparent",
  },
});
