import "react-native-reanimated";
import { enableScreens } from "react-native-screens";

enableScreens();
import { useEffect } from "react";
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Slot, ThemeProvider, type Theme } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { tokenCache } from "@/cache";
import { useColorScheme } from "@/hooks/useColorScheme";
import { ClerkLoaded, ClerkProvider } from "@clerk/clerk-expo";
import { StatusBar } from "react-native";
import { LanguageProvider, useLanguage } from "@/i18n/LanguageContext";
import { UserTypeProvider, useUserType } from "@/context/UserTypeContext";
import LanguageSelectScreen from "@/components/LanguageSelectScreen";
import { ThemedView } from "@/components/ThemedView";
import { AdsProvider } from "@/components/AdsProvider";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const CustomDefaultTheme: Theme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    primary: "rgb(0, 122, 255)", // System Blue
    background: "rgb(242, 242, 247)", // Light mode background
    card: "rgb(255, 255, 255)", // White cards/surfaces
    text: "rgb(0, 0, 0)", // Black text for light mode
    border: "rgb(216, 216, 220)", // Light gray for separators/borders
    notification: "rgb(255, 59, 48)", // System Red
  },
};

const CustomDarkTheme: Theme = {
  ...DarkTheme,
  colors: {
    primary: "rgb(10, 132, 255)", // System Blue (Dark Mode)
    background: "rgb(1, 1, 1)", // True black background for OLED displays
    card: "rgb(28, 28, 30)", // Dark card/surface color
    text: "rgb(255, 255, 255)", // White text for dark mode
    border: "rgb(44, 44, 46)", // Dark gray for separators/borders
    notification: "rgb(255, 69, 58)", // System Red (Dark Mode)
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <LanguageProvider>
      <UserTypeProvider>
        <ThemeProvider
          value={colorScheme === "dark" ? CustomDarkTheme : CustomDefaultTheme}
        >
          <GestureHandlerRootView style={{ flex: 1 }}>
            <RootContent />
          </GestureHandlerRootView>
          <StatusBar
            barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
          />
        </ThemeProvider>
      </UserTypeProvider>
    </LanguageProvider>
  );
}

function RootContent() {
  const { isReady, language } = useLanguage();
  const { isReady: isUserTypeReady } = useUserType();

  if (!isReady || !isUserTypeReady) {
    return <ThemedView style={{ flex: 1 }} />;
  }

  if (!language) {
    return <LanguageSelectScreen />;
  }

  if (!publishableKey) {
    throw new Error("EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY is not set");
  }

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <ClerkLoaded>
        <AdsProvider>
          <Slot />
        </AdsProvider>
      </ClerkLoaded>
    </ClerkProvider>
  );
}
