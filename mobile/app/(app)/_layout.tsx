import { useAuthContext } from '@/context/AuthContext'
import ScanContextProvider from '@/context/ScanContext'
import {
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
} from "@expo-google-fonts/inter"
import {
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
} from "@expo-google-fonts/poppins"
import { useFonts } from 'expo-font'
import { SplashScreen, Stack, useRouter } from 'expo-router'
import React, { useEffect } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

SplashScreen.preventAutoHideAsync();

export default function AppLayout() {
    const [fontsLoaded, fontError] = useFonts({
        "Inter-Regular": Inter_400Regular,
        "Inter-Medium": Inter_500Medium,
        "Inter-SemiBold": Inter_600SemiBold,
        "Inter-Bold": Inter_700Bold,
        "Poppins-Regular": Poppins_400Regular,
        "Poppins-Medium": Poppins_500Medium,
        "Poppins-SemiBold": Poppins_600SemiBold,
        "Poppins-Bold": Poppins_700Bold,
    });

    const router = useRouter();
    const { isLoading, user } = useAuthContext();

    const [isAppReady, setIsAppReady] = React.useState(false);

    // Handle Splash Screen
    useEffect(() => {
        if ((fontsLoaded || fontError) && !isLoading) {
            SplashScreen.hideAsync();
            setIsAppReady(true);
        }
    }, [fontsLoaded, fontError, isLoading]);

    // Navigation only after layout is mounted
    useEffect(() => {
        if (isAppReady && !user && !isLoading) {
            router.push("/auth/login");
        }
    }, [isAppReady, user, isLoading]);

    if (!fontsLoaded || isLoading) {
        return null;
    }

    return (
        <ScanContextProvider>
            <SafeAreaView style={{ flex: 1 }}>
                <Stack screenOptions={{ headerShown: false }} />
            </SafeAreaView>
        </ScanContextProvider>
    );
}
