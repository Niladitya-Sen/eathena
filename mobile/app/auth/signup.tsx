import { Button } from "@/components/ui/Button";
import { Theme } from "@/constants/Theme";
import { useAuthContext } from "@/context/AuthContext";
import { EXPO_PUBLIC_API_URL } from "@/env";
import Feather from "@expo/vector-icons/Feather";
import { zodResolver } from "@hookform/resolvers/zod";
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from "expo-image-picker";
import { Link, useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import "react-native-get-random-values";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";

const SignupRequestSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  age: z.number().min(12, "Minimum age is 12"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  height: z.number().optional(),
  currentWeight: z.number().optional(),
  goalWeight: z.number().optional(),
  dietaryPreference: z.array(z.string()).optional(),
  allergies: z.array(z.string()).optional(),
});

type SignupFormData = z.infer<typeof SignupRequestSchema>;

type SignupAPIResponse = {
  user: {
    name: string;
    email: string;
    id: number;
    profile: {
      age: number;
      gender: string;
      height: number;
      currentWeight: number;
      goalWeight: number;
      dietaryPreference: string | null;
      allergies: string | null;
      id: number;
      imageURL: string | null;
      activityLevel: string | null;
    } | null;
  };
  message: string;
  token: string;
};

const DIETARY_OPTIONS = [
  "Vegetarian",
  "Vegan",
  "Keto",
  "Paleo",
  "Gluten-Free",
  "Dairy-Free",
] as const;

export default function SignupForm() {
  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
    watch,
  } = useForm<SignupFormData>({
    resolver: zodResolver(SignupRequestSchema),
    defaultValues: {
      dietaryPreference: [],
      gender: "MALE"
    },
  });

  const watchedDietaryPreference = watch("dietaryPreference");

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [allergiesText, setAllergiesText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { setUser } = useAuthContext();
  const router = useRouter();

  const pickImage = async () => {
    // No permissions request is necessary for launching the image library
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true);
    const allergies = allergiesText
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    const finalData = { ...data, allergies };

    const formData = new FormData();
    formData.append("name", finalData.name);
    formData.append("email", finalData.email);
    formData.append("password", finalData.password);
    formData.append("age", String(finalData.age));
    formData.append("gender", finalData.gender);
    if (finalData.height) {
      formData.append("height", String(finalData.height));
    }
    if (finalData.currentWeight) {
      formData.append("currentWeight", String(finalData.currentWeight));
    }
    if (finalData.goalWeight) {
      formData.append("goalWeight", String(finalData.goalWeight));
    }
    if (finalData.dietaryPreference && finalData.dietaryPreference.length > 0) {
      formData.append(
        "dietaryPreference",
        JSON.stringify(finalData.dietaryPreference)
      );
    }
    if (allergies.length > 0) {
      formData.append("allergies", JSON.stringify(allergies));
    }
    if (profileImage) {
      formData.append("image", {
        uri: profileImage,
        name: `${uuidv4()}.${profileImage.split(".").pop()}`,
        type: `image/${profileImage.split(".").pop()}`,
      } as any);
    }

    try {
      const response = await fetch(`${EXPO_PUBLIC_API_URL}/auth/signup`, {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.ok) {
        const data: SignupAPIResponse = await response.json();
        console.log(data);

        setUser({
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          imageURL: data.user.profile?.imageURL ?? undefined,
          age: data.user.profile?.age ?? 0,
          gender: data.user.profile?.gender ?? "Not specified",
          height: data.user.profile?.height ?? 0,
          activityLevel: data.user.profile?.activityLevel ?? undefined,
          currentWeight: data.user.profile?.currentWeight ?? 0,
          goalWeight: data.user.profile?.goalWeight ?? 0,
          dietaryPreference: data.user.profile?.dietaryPreference
            ? JSON.parse(data.user.profile.dietaryPreference)
            : [],
          allergies: data.user.profile?.allergies
            ? JSON.parse(data.user.profile.allergies)
            : [],
        });

        await SecureStore.setItemAsync("token", data.token);

        router.push("/(app)/(tabs)");
      } else {
        const errorData = await response.json();
        console.error("Signup error:", errorData);
        Alert.alert("Error", "Failed to create account. Please try again.");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Failed to create account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleDietaryPreference = (option: string) => {
    const current = getValues("dietaryPreference") || [];
    if (current.includes(option)) {
      setValue("dietaryPreference", [
        ...current.filter((item) => item !== option),
      ]);
    } else {
      setValue("dietaryPreference", [...current, option]);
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
          <Text style={styles.title}>Create an Account</Text>

          <TouchableOpacity
            style={styles.profileImageContainer}
            onPress={pickImage}
          >
            <Image
              source={
                profileImage
                  ? {
                    uri: profileImage,
                  }
                  : require("@/assets/images/default-profile.png")
              }
              style={styles.profileImage}
            />
            <View style={styles.editButton}>
              <Feather name="edit" size={18} color={Theme.colors.white} />
            </View>
          </TouchableOpacity>

          <FormField
            label="Name"
            name="name"
            control={control}
            errors={errors}
          />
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
          <FormField
            label="Age"
            name="age"
            control={control}
            errors={errors}
            keyboardType="numeric"
          />
          <View style={styles.field}>
            <Text style={styles.label}>
              Gender
            </Text>
            <Controller
              control={control}
              name="gender"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={{
                  borderWidth: 1,
                  borderColor: "#ccc",
                  borderRadius: 8,
                }}>
                  <Picker
                    mode="dropdown"
                    onBlur={onBlur}
                    selectedValue={value}
                    onValueChange={(itemValue) => onChange(itemValue)}
                    style={{ color: Theme.colors.black }}
                    dropdownIconColor={Theme.colors.black}
                  >
                    <Picker.Item label="Male" value="MALE" />
                    <Picker.Item label="Female" value="FEMALE" />
                    <Picker.Item label="Other" value="OTHER" />
                  </Picker>
                </View>
              )}
            />
            {errors.gender && (
              <Text style={styles.errorText}>{errors.gender?.message}</Text>
            )}
          </View>
          <FormField
            label="Height (cm)"
            name="height"
            control={control}
            errors={errors}
            keyboardType="numeric"
            optional
          />
          <FormField
            label="Current Weight (kg)"
            name="currentWeight"
            control={control}
            errors={errors}
            keyboardType="numeric"
            optional
          />
          <FormField
            label="Goal Weight (kg)"
            name="goalWeight"
            control={control}
            errors={errors}
            keyboardType="numeric"
            optional
          />

          {/* Dietary Preference */}
          <View style={styles.section}>
            <Text style={styles.label}>Dietary Preferences (optional)</Text>
            {DIETARY_OPTIONS.map((option) => (
              <View key={option} style={styles.checkboxContainer}>
                <Text style={styles.checkboxLabel}>{option}</Text>
                <Switch
                  value={watchedDietaryPreference?.includes(option)}
                  onValueChange={() => toggleDietaryPreference(option)}
                  thumbColor={Theme.colors.primary}
                />
              </View>
            ))}
          </View>

          {/* Allergies */}
          <View style={styles.section}>
            <Text style={styles.label}>
              Allergies (optional, comma-separated)
            </Text>
            <TextInput
              style={styles.input}
              value={allergiesText}
              onChangeText={setAllergiesText}
              placeholder="e.g. peanuts, shellfish, dairy"
            />
          </View>

          <View style={styles.buttonContainer}>
            <Button
              isLoading={isLoading}
              title="Sign Up"
              onPress={handleSubmit(onSubmit)}
            />
          </View>

          <Link href={"/auth/login"} style={{ textAlign: "center" }}>
            <Text>Already have an account?</Text>
            <Text
              style={{
                fontSize: 14,
                textAlign: "center",
                color: Theme.colors.primary,
                fontFamily: "Inter-Medium",
              }}
            >
              {" "}
              Log in
            </Text>
          </Link>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

type FormFieldProps = {
  label: string;
  name: keyof SignupFormData;
  control: any;
  errors: any;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "numeric" | "email-address";
  optional?: boolean;
};

function FormField({
  label,
  name,
  control,
  errors,
  secureTextEntry = false,
  keyboardType = "default",
  optional = false,
}: Readonly<FormFieldProps>) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label} {optional ? "(optional)" : ""}
      </Text>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            style={styles.input}
            onBlur={onBlur}
            onChangeText={(text) => {
              const typed = keyboardType === "numeric" ? Number(text) : text;
              onChange(text === "" && optional ? undefined : typed);
            }}
            value={value ? String(value) : ""}
            secureTextEntry={secureTextEntry}
            keyboardType={keyboardType}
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
  container: {
    padding: 20,
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  field: {
    gap: 4,
    marginBottom: 10,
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
  },
  section: {
    marginBottom: 16,
  },
  checkboxContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 4,
  },
  checkboxLabel: {
    fontSize: 16,
  },
  buttonContainer: {
    marginTop: 16,
    marginBottom: 16,
  },
  profileImageContainer: {
    position: "relative",
    marginBottom: Theme.spacing.md,
    alignItems: "center",
  },
  profileImage: {
    width: 150,
    height: 150,
    borderRadius: 9999,
    borderWidth: 4,
    borderColor: Theme.colors.primary,
  },
  editButton: {
    position: "absolute",
    bottom: 0,
    left: "50%",
    transform: [{ translateX: "50%" }],
    backgroundColor: Theme.colors.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: Theme.colors.white,
  },
});
