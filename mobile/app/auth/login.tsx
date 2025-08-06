import { Button } from "@/components/ui/Button";
import { Theme } from "@/constants/Theme";
import { useAuthContext } from "@/context/AuthContext";
import { EXPO_PUBLIC_API_URL } from "@/env";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { z } from "zod";

const LoginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof LoginSchema>;

type LoginAPIResponse = {
  token: string;
  user: {
    email: string;
    password: string;
    id: number;
    name: string;
    profile: {
      id: number;
      imageURL: string | null;
      age: number;
      gender: string;
      height: number | null;
      currentWeight: number | null;
      goalWeight: number | null;
      activityLevel: string | null;
      dietaryPreference: string | null;
      allergies: string | null;
    } | null;
  }
}

export default function LoginForm() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(LoginSchema),
  });

  const { setUser } = useAuthContext();

  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const onSubmit = async (data: LoginFormData) => {
    try {
      setIsLoading(true);
      const response = await fetch(`${EXPO_PUBLIC_API_URL}/auth/login`, {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        Alert.alert("Login Failed", "Invalid email or password.");
        return;
      }

      const result: LoginAPIResponse = await response.json();

      setUser({
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        imageURL: result.user.profile?.imageURL ?? undefined,
        age: result.user.profile?.age ?? 0,
        gender: result.user.profile?.gender ?? "Not specified",
        height: result.user.profile?.height ?? 0,
        activityLevel: result.user.profile?.activityLevel ?? undefined,
        currentWeight: result.user.profile?.currentWeight ?? 0,
        goalWeight: result.user.profile?.goalWeight ?? 0,
        dietaryPreference: result.user.profile?.dietaryPreference
          ? JSON.parse(result.user.profile.dietaryPreference)
          : [],
        allergies: result.user.profile?.allergies
          ? JSON.parse(result.user.profile.allergies)
          : [],
      });

      await SecureStore.setItemAsync("token", result.token);
      router.push("/(app)/(tabs)");
    } catch (error) {
      console.error("Login error:", error);
      Alert.alert("Login Error", "An error occurred during login. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Login</Text>

          <FormField
            label="Email"
            name="email"
            control={control}
            errors={errors}
            keyboardType="email-address"
          />
          <FormField
            label="Password"
            name="password"
            control={control}
            errors={errors}
            secureTextEntry
          />

          <View style={styles.buttonContainer}>
            <Button isLoading={isLoading} title="Login" onPress={handleSubmit(onSubmit)} />
          </View>
          <Link href={"/auth/signup"}>
            <Text style={styles.linkText}>Don't have an account?</Text>
            <Text
              style={{
                fontSize: 14,
                textAlign: "center",
                color: Theme.colors.primary,
                fontFamily: "Inter-Medium",
              }}
            >
              {" "}
              Sign up
            </Text>
          </Link>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

type FormFieldProps = {
  label: string;
  name: keyof LoginFormData;
  control: any;
  errors: any;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "numeric" | "email-address";
};

function FormField({
  label,
  name,
  control,
  errors,
  secureTextEntry = false,
  keyboardType = "default",
}: Readonly<FormFieldProps>) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            secureTextEntry={secureTextEntry}
            keyboardType={keyboardType}
            autoCapitalize="none"
          />
        )}
      />
      {errors[name] && (
        <Text style={styles.errorText}>{errors[name]?.message}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  linkText: {
    fontSize: 14,
    textAlign: "center",
  },
  container: {
    padding: 20,
    flexGrow: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 30,
    marginBottom: 24,
    textAlign: "center",
    fontFamily: "Inter-Bold",
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
    fontFamily: "Inter-Medium",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 2,
  },
  buttonContainer: {
    marginTop: 24,
    marginBottom: 16,
  },
});
