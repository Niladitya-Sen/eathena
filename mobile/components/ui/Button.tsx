import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
} from "react-native";
import { Theme } from "@/constants/Theme";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({
  title,
  variant = "primary",
  size = "md",
  isLoading = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  ...props
}: ButtonProps) {
  const buttonStyles = getButtonStyles(variant);
  const sizeStyles = getSizeStyles(size);

  return (
    <TouchableOpacity
      style={[
        styles.button,
        buttonStyles.container,
        sizeStyles.container,
        style,
        {
          gap: 12,
          opacity: props.disabled || isLoading ? 0.75 : 1,
        },
      ]}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading && (
        <ActivityIndicator
          color={
            variant === "outline" || variant === "ghost"
              ? Theme.colors.primary
              : Theme.colors.white
          }
          size="small"
        />
      )}
      {leftIcon && <span style={styles.iconLeft}>{leftIcon}</span>}
      <Text
        style={[styles.text, buttonStyles.text, sizeStyles.text, textStyle]}
      >
        {title}
      </Text>
      {rightIcon && <span style={styles.iconRight}>{rightIcon}</span>}
    </TouchableOpacity>
  );
}

const getButtonStyles = (variant: ButtonVariant) => {
  switch (variant) {
    case "primary":
      return {
        container: {
          backgroundColor: Theme.colors.primary,
          borderWidth: 0,
        },
        text: {
          color: Theme.colors.white,
        },
      };
    case "secondary":
      return {
        container: {
          backgroundColor: Theme.colors.secondary,
          borderWidth: 0,
        },
        text: {
          color: Theme.colors.white,
        },
      };
    case "outline":
      return {
        container: {
          backgroundColor: "transparent",
          borderWidth: 1,
          borderColor: Theme.colors.primary,
        },
        text: {
          color: Theme.colors.primary,
        },
      };
    case "ghost":
      return {
        container: {
          backgroundColor: "transparent",
          borderWidth: 0,
        },
        text: {
          color: Theme.colors.primary,
        },
      };
    default:
      return {
        container: {},
        text: {},
      };
  }
};

const getSizeStyles = (size: ButtonSize) => {
  switch (size) {
    case "sm":
      return {
        container: {
          paddingVertical: 8,
          paddingHorizontal: 16,
          borderRadius: Theme.borderRadius.md,
        },
        text: {
          fontSize: Theme.fontSizes.xs,
        },
      };
    case "md":
      return {
        container: {
          paddingVertical: 12,
          paddingHorizontal: 24,
          borderRadius: Theme.borderRadius.md,
        },
        text: {
          fontSize: Theme.fontSizes.sm,
        },
      };
    case "lg":
      return {
        container: {
          paddingVertical: 16,
          paddingHorizontal: 32,
          borderRadius: Theme.borderRadius.lg,
        },
        text: {
          fontSize: Theme.fontSizes.md,
        },
      };
    default:
      return {
        container: {},
        text: {},
      };
  }
};

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    ...Theme.shadows.sm,
  },
  text: {
    fontFamily: "Inter-SemiBold",
    textAlign: "center",
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
