import AuthContextProvider from "@/context/AuthContext";
import { useFrameworkReady } from "@/hooks/useFrameworkReady";
import { Slot } from "expo-router";

export default function RootLayout() {
  useFrameworkReady();

  return (
    <AuthContextProvider>
      <Slot />
    </AuthContextProvider>
  );
}

/* <SafeAreaView style={{ flex: 1 }}>
  {/* <Stack screenOptions={{ headerShown: false }}>
    <Stack.Screen name="(app)" options={{ headerShown: false }} />
    <Stack.Screen name="+not-found" />
  </Stack> 
  
  <StatusBar style="auto" />
</SafeAreaView> */