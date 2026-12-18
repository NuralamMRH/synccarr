import { Redirect, Stack } from "expo-router";
import { useAuth } from "@clerk/clerk-expo";
import { useLanguage } from "@/i18n/LanguageContext";

export default function AuthRoutesLayout() {
  const { isLoaded, isSignedIn } = useAuth();
  const { t } = useLanguage();

  if (!isLoaded) return null;

  if (isSignedIn) return <Redirect href="/(index)" />;

  return (
    <Stack
      id="auth-stack"
      screenOptions={{
        ...(process.env.EXPO_OS !== "ios"
          ? {}
          : {
              headerLargeTitle: true,
              headerTransparent: true,
              headerBlurEffect: "systemChromeMaterial",
              headerLargeTitleShadowVisible: false,
              headerShadowVisible: true,
              headerLargeStyle: {
                // NEW: Make the large title transparent to match the background.
                backgroundColor: "transparent",
              },
            }),
      }}
    >
      <Stack.Screen name="index" options={{ headerTitle: t("auth.signIn") }} />
      <Stack.Screen name="sign-up" options={{ headerTitle: t("auth.signUp") }} />
      <Stack.Screen
        name="reset-password"
        options={{ headerTitle: t("auth.resetPassword") }}
      />
    </Stack>
  );
}
