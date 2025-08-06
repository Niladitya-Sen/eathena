import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Theme } from "@/constants/Theme";
import { useAuthContext } from "@/context/AuthContext";
import { EXPO_PUBLIC_API_URL } from "@/env";
import { fetchWithToken } from "@/utils/fetch-with-token";
import Feather from "@expo/vector-icons/Feather";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProfileScreen() {
  const [notifications, setNotifications] = useState(true);
  const { user, setUser, logout } = useAuthContext();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const pickImage = async () => {
    // No permissions request is necessary for launching the image library
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      await updateProfileImage(result.assets[0].uri);
    }
  };

  async function updateProfileImage(uri: string) {
    if (!uri) return;

    setIsLoading(true);

    const formData = new FormData();
    formData.append("image", {
      uri: uri,
      name: `profile.${uri.split('.').pop()}`,
      type: `image/${uri.split('.').pop()}`,
    } as any);

    try {
      const response = await fetchWithToken(`profile/update-image`, {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }, true);

      if (response.ok) {
        const data = await response.json();
        setUser((prev) => prev ? { ...prev, imageURL: data.imageURL } : undefined);
        Alert.alert("Success", "Profile image updated successfully!");
      } else {
        const errorData = await response.json();
        console.error("Update error:", errorData);
        Alert.alert("Error", "Failed to update profile image. Please try again.");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Failed to update profile image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity>
          <Feather name="settings" size={24} color={Theme.colors.gray[700]} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.profileSection}>
          <TouchableOpacity disabled={isLoading} style={[styles.profileImageContainer]} onPress={pickImage}>
            {isLoading && (
              <View style={{ position: "absolute", inset: 0, zIndex: 1, alignItems: "center", justifyContent: "center", backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 9999 }}>
                <ActivityIndicator size={40} />
              </View>
            )}
            <Image
              source={user?.imageURL ? { uri: `${EXPO_PUBLIC_API_URL}/media/${user.imageURL}` } : require("@/assets/images/default-profile.png")}
              style={styles.profileImage}
            />
            <View style={styles.editButton}>
              <Feather name="edit" size={18} color={Theme.colors.white} />
            </View>
          </TouchableOpacity>

          <Text style={styles.profileName}>{user?.name}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
        </View>

        <Card style={styles.infoCard}>
          <Text style={styles.cardTitle}>Personal Information</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Age</Text>
            <Text style={styles.infoValue}>{user?.age}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Gender</Text>
            <Text style={styles.infoValue}>{`${user?.gender.charAt(0)}${user?.gender.slice(1).toLowerCase()}`}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Height</Text>
            <Text style={styles.infoValue}>{user?.height} cm</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Current Weight</Text>
            <Text style={styles.infoValue}>{user?.currentWeight} kg</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Goal Weight</Text>
            <Text style={styles.infoValue}>{user?.goalWeight} kg</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Activity Level</Text>
            <Text style={styles.infoValue}>{user?.activityLevel ?? "Not specified"}</Text>
          </View>

          <Button
            title="Edit Profile"
            variant="secondary"
            style={styles.editProfileButton}
            onPress={() => { router.push("/(app)/(tabs)/(hidden-tabs)/update-profile") }}
          />
        </Card>

        <Card style={styles.infoCard}>
          <Text style={styles.cardTitle}>Dietary Preferences</Text>

          <View style={styles.dietaryTags}>
            {user?.dietaryPreference?.length === 0 ? (
              <Text style={styles.tagText}>No preferences set</Text>
            ) : (
              <FlatList
                data={user?.dietaryPreference || []}
                renderItem={({ item }) => (
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>{item}</Text>
                  </View>
                )}
                keyExtractor={(item) => item}
                horizontal
                showsHorizontalScrollIndicator={false}
              />
            )}
          </View>

          <Text style={styles.dietaryTitle}>Allergies & Intolerances</Text>

          <View style={styles.dietaryTags}>
            {user?.allergies?.length === 0 ? (
              <Text style={styles.tagText}>No allergies set</Text>
            ) : (
              <FlatList
                data={user?.allergies || []}
                renderItem={({ item }) => (
                  <View style={[styles.tag, styles.allergyTag]}>
                    <Text style={styles.tagText}>{item}</Text>
                  </View>
                )}
                keyExtractor={(item) => item}
                horizontal
                showsHorizontalScrollIndicator={false}
              />)}
          </View>

          <Button
            title="Edit Preferences"
            variant="secondary"
            style={styles.editProfileButton}
            onPress={() => { router.push("/(app)/(tabs)/(hidden-tabs)/update-profile") }}
          />
        </Card>

        <View style={styles.menuSection}>
          <TouchableOpacity style={styles.menuItem}>
            <View
              style={[
                styles.menuIcon,
                { backgroundColor: Theme.colors.primaryLight },
              ]}
            >
              <Feather name="user" size={20} color={Theme.colors.primary} />
            </View>
            <Text style={styles.menuText}>Account Settings</Text>
            <Feather
              name="chevron-right"
              size={20}
              color={Theme.colors.gray[400]}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View
              style={[
                styles.menuIcon,
                { backgroundColor: Theme.colors.secondaryLight },
              ]}
            >
              <Feather
                name="message-square"
                size={20}
                color={Theme.colors.secondary}
              />
            </View>
            <Text style={styles.menuText}>Support & Feedback</Text>
            <Feather
              name="chevron-right"
              size={20}
              color={Theme.colors.gray[400]}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View
              style={[
                styles.menuIcon,
                { backgroundColor: Theme.colors.accentLight },
              ]}
            >
              <Feather name="book-open" size={20} color={Theme.colors.accent} />
            </View>
            <Text style={styles.menuText}>Terms & Privacy</Text>
            <Feather
              name="chevron-right"
              size={20}
              color={Theme.colors.gray[400]}
            />
          </TouchableOpacity>

          <View style={styles.menuItem}>
            <View
              style={[
                styles.menuIcon,
                { backgroundColor: Theme.colors.primaryLight },
              ]}
            >
              <Feather name="bell" size={20} color={Theme.colors.primary} />
            </View>
            <Text style={styles.menuText}>Notifications</Text>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{
                false: Theme.colors.gray[300],
                true: Theme.colors.primaryLight,
              }}
              thumbColor={
                notifications ? Theme.colors.primary : Theme.colors.gray[100]
              }
            />
          </View>

          <TouchableOpacity style={styles.menuItem}>
            <View
              style={[
                styles.menuIcon,
                { backgroundColor: Theme.colors.secondaryLight },
              ]}
            >
              <Feather name="shield" size={20} color={Theme.colors.secondary} />
            </View>
            <Text style={styles.menuText}>Data & Privacy</Text>
            <Feather
              name="chevron-right"
              size={20}
              color={Theme.colors.gray[400]}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Feather name="log-out" size={20} color={Theme.colors.error} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <View style={styles.versionInfo}>
          <Text style={styles.versionText}>Eathena v1.0.0</Text>
        </View>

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
  headerTitle: {
    fontFamily: "Poppins-Bold",
    fontSize: Theme.fontSizes.xxl,
    color: Theme.colors.gray[900],
  },
  profileSection: {
    alignItems: "center",
    paddingVertical: Theme.spacing.md,
  },
  profileImageContainer: {
    position: "relative",
    marginBottom: Theme.spacing.md,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: Theme.colors.primary,
  },
  editButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: Theme.colors.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: Theme.colors.white,
    zIndex: 2,
  },
  profileName: {
    fontFamily: "Poppins-Bold",
    fontSize: Theme.fontSizes.xl,
    color: Theme.colors.gray[900],
    marginBottom: 4,
  },
  profileEmail: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[600],
    marginBottom: Theme.spacing.md,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    paddingHorizontal: Theme.spacing.md,
    marginTop: Theme.spacing.sm,
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontFamily: "Poppins-Bold",
    fontSize: Theme.fontSizes.lg,
    color: Theme.colors.gray[900],
  },
  statLabel: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.xs,
    color: Theme.colors.gray[600],
  },
  statDivider: {
    width: 1,
    height: "80%",
    backgroundColor: Theme.colors.gray[300],
    alignSelf: "center",
  },
  infoCard: {
    marginHorizontal: Theme.spacing.md,
    marginTop: Theme.spacing.lg,
  },
  cardTitle: {
    fontFamily: "Poppins-SemiBold",
    fontSize: Theme.fontSizes.lg,
    color: Theme.colors.gray[800],
    marginBottom: Theme.spacing.md,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.gray[200],
  },
  infoLabel: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.gray[600],
  },
  infoValue: {
    fontFamily: "Inter-SemiBold",
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.gray[800],
  },
  editProfileButton: {
    marginTop: Theme.spacing.md,
  },
  dietaryTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: Theme.spacing.md,
  },
  tag: {
    backgroundColor: Theme.colors.primaryLight,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.xs,
    borderRadius: Theme.borderRadius.full,
    marginRight: Theme.spacing.sm,
    marginBottom: Theme.spacing.sm,
  },
  allergyTag: {
    backgroundColor: Theme.colors.accentLight,
  },
  tagText: {
    fontFamily: "Inter-Medium",
    fontSize: Theme.fontSizes.xs,
    color: Theme.colors.gray[800],
  },
  dietaryTitle: {
    fontFamily: "Inter-SemiBold",
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.gray[800],
    marginTop: Theme.spacing.md,
    marginBottom: Theme.spacing.sm,
  },
  menuSection: {
    marginHorizontal: Theme.spacing.md,
    marginTop: Theme.spacing.xl,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.gray[200],
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Theme.spacing.md,
  },
  menuText: {
    fontFamily: "Inter-Medium",
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.gray[800],
    flex: 1,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: Theme.spacing.md,
    marginTop: Theme.spacing.xl,
    paddingVertical: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Theme.colors.error,
    borderRadius: Theme.borderRadius.lg,
  },
  logoutText: {
    fontFamily: "Inter-SemiBold",
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.error,
    marginLeft: Theme.spacing.sm,
  },
  versionInfo: {
    alignItems: "center",
    marginTop: Theme.spacing.xl,
  },
  versionText: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.xs,
    color: Theme.colors.gray[500],
  },
  spacing: {
    height: 100,
  },
});
