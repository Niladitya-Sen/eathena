import { fetchWithToken } from "@/utils/fetch-with-token";
import { usePathname, useRouter } from "expo-router";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { ActivityIndicator, Alert, SafeAreaView, Text } from "react-native";
import * as SecureStore from "expo-secure-store";

type User = {
  id: number;
  name: string;
  email: string;
  imageURL?: string;
  age: number;
  gender: string;
  height: number;
  currentWeight: number;
  goalWeight: number;
  activityLevel?: string;
  dietaryPreference?: string[];
  allergies?: string[];
};

type AuthContextType = {
  user?: User;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: React.Dispatch<React.SetStateAction<User | undefined>>;
  logout: () => Promise<void>;
  redirectToLogin: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
};

type ProfileAPIResponse = {
  id: number;
  name: string;
  email: string;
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

export default function AuthContextProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [user, setUser] = useState<User>();
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        if (pathname.includes("/auth")) {
          return;
        }
        
        if (!user) {
          const response = await fetchWithToken("profile");
          setIsLoading(true);

          if (!response.ok) {
            const errorData = await response.json();
            Alert.alert("Authentication Error", errorData.message ?? "Error authenticating user. Please try again later.");
            redirectToLogin();
            return;
          }

          const data: ProfileAPIResponse = await response.json();
          setIsAuthenticated(true);
          setUser({
            id: data.id,
            name: data.name,
            email: data.email,
            imageURL: data.profile?.imageURL ?? undefined,
            age: data.profile?.age ?? 0,
            gender: data.profile?.gender ?? "Not specified",
            height: data.profile?.height ?? 0,
            currentWeight: data.profile?.currentWeight ?? 0,
            goalWeight: data.profile?.goalWeight ?? 0,
            activityLevel: data.profile?.activityLevel ?? undefined,
            dietaryPreference: data.profile?.dietaryPreference ? JSON.parse(data.profile.dietaryPreference) : [],
            allergies: data.profile?.allergies ? JSON.parse(data.profile.allergies) : [],
          });
        }
      } catch (error) {
        setIsAuthenticated(false);
        console.error("Error during authentication check:", error);
        Alert.alert("Authentication Error", "An error occurred while checking authentication. Please try again later.");
        redirectToLogin();
      } finally {
        setIsLoading(false);
      }
    })();
  }, [pathname]);

  const redirectToLogin = () => {
    router.push("/auth/login");
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync("token");
    setUser(undefined);
    redirectToLogin();
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      setUser,
      redirectToLogin,
      logout,
    }),
    [user, isAuthenticated, isLoading, setUser, redirectToLogin, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {
        isLoading && (
          <SafeAreaView style={{
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.75)",
            position: "absolute",
            inset: 0,
            zIndex: 2,
            alignItems: "center",
            justifyContent: "center",
          }}>
            <ActivityIndicator size={60} color={"white"} />
            <Text style={{
              color: "white",
              fontSize: 18,
              marginTop: 10,
            }}>
              Loading user data...
            </Text>
          </SafeAreaView>
        )
      }
      {children}
    </AuthContext.Provider>
  );
}
