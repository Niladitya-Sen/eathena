import { Button } from "@/components/ui/Button";
import { Theme } from "@/constants/Theme";
import { useAuthContext } from "@/context/AuthContext";
import { fetchWithToken } from "@/utils/fetch-with-token";
import { zodResolver } from "@hookform/resolvers/zod";
import { Picker } from '@react-native-picker/picker';
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
    Alert,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableWithoutFeedback,
    View
} from "react-native";
import "react-native-get-random-values";
import { z } from "zod";

const UpdateRequestSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email address"),
    age: z.number().min(12, "Minimum age is 12"),
    gender: z.enum(["MALE", "FEMALE", "OTHER"]),
    height: z.number().optional(),
    currentWeight: z.number().optional(),
    goalWeight: z.number().optional(),
    dietaryPreference: z.array(z.string()).optional(),
    allergies: z.array(z.string()).optional(),
});

type SignupFormData = z.infer<typeof UpdateRequestSchema>;

type UpdateAPIResponse = {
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

const DIETARY_OPTIONS = [
    "Vegetarian",
    "Vegan",
    "Keto",
    "Paleo",
    "Gluten-Free",
    "Dairy-Free",
] as const;

export default function UpdateProfile() {
    const { user } = useAuthContext();
    const {
        control,
        handleSubmit,
        setValue,
        getValues,
        formState: { errors },
        watch,
    } = useForm<SignupFormData>({
        resolver: zodResolver(UpdateRequestSchema),
        defaultValues: {
            name: user?.name ?? "",
            email: user?.email ?? "",
            age: user?.age ?? 0,
            gender: user?.gender as any,
            height: user?.height ?? 0,
            currentWeight: user?.currentWeight ?? 0,
            goalWeight: user?.goalWeight ?? 0,
            dietaryPreference: user?.dietaryPreference ?? [],
            allergies: user?.allergies,
        },
    });

    const watchedDietaryPreference = watch("dietaryPreference");

    const [allergiesText, setAllergiesText] = useState(user?.allergies?.join(", ") ?? "");
    const [isLoading, setIsLoading] = useState(false);
    const { setUser } = useAuthContext();
    const router = useRouter();

    const onSubmit = async (data: SignupFormData) => {
        setIsLoading(true);
        const allergies = allergiesText
            .split(",")
            .map((item) => item.trim())
            .filter((item) => item.length > 0);

        const finalData = { ...data, allergies };

        try {
            const response = await fetchWithToken(`profile`, {
                method: "PUT",
                body: JSON.stringify({
                    ...finalData,
                    dietaryPreference: JSON.stringify(finalData.dietaryPreference),
                    allergies: JSON.stringify(finalData.allergies),
                }),
                headers: {
                    "Content-Type": "application/json",
                },
            });

            if (response.ok) {
                const data: UpdateAPIResponse = await response.json();
                console.log(data);

                setUser({
                    id: data.id,
                    name: data.name,
                    email: data.email,
                    imageURL: data.profile?.imageURL ?? undefined,
                    age: data.profile?.age ?? 0,
                    gender: data.profile?.gender ?? "Not specified",
                    height: data.profile?.height ?? 0,
                    activityLevel: data.profile?.activityLevel ?? undefined,
                    currentWeight: data.profile?.currentWeight ?? 0,
                    goalWeight: data.profile?.goalWeight ?? 0,
                    dietaryPreference: data.profile?.dietaryPreference
                        ? JSON.parse(data.profile.dietaryPreference)
                        : [],
                    allergies: data.profile?.allergies
                        ? JSON.parse(data.profile.allergies)
                        : [],
                });

                Alert.alert("Success", "Account updated successfully!");
                router.push("/(app)/(tabs)/profile");
            } else {
                const errorData = await response.json();
                console.error("Update error:", errorData);
                Alert.alert("Error", "Failed to update account. Please try again.");
            }
        } catch (error) {
            console.log(error);
            Alert.alert("Error", "Failed to update account. Please try again.");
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
            keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 30}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <ScrollView
                    contentContainerStyle={styles.container}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text style={styles.title}>Update Account</Text>

                    <FormField
                        label="Name"
                        name="name"
                        control={control}
                        errors={errors}
                        secureTextEntry={false}
                    />
                    <FormField
                        label="Email"
                        name="email"
                        control={control}
                        errors={errors}
                        secureTextEntry={false}
                        keyboardType="email-address"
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
                </ScrollView>
            </TouchableWithoutFeedback>
            <View style={styles.buttonContainer}>
                <Button
                    isLoading={isLoading}
                    title="Save Changes"
                    onPress={handleSubmit(onSubmit)}
                />
            </View>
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
        marginBottom: 16,
        textAlign: "center",
        fontFamily: "Poppins-Bold",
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
        margin: 15,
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
