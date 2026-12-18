import React from "react";
import { useNetworkState } from "expo-network";
import { Redirect, router, Stack } from "expo-router";
import { Alert } from "react-native";
import { Provider as TinyBaseProvider } from "tinybase/ui-react";
import { Inspector } from "tinybase/ui-react-inspector";
import { Button } from "@/components/ui/button";
import { CarCreationProvider } from "@/context/CarCreationContext";
import CarsStore from "@/stores/CarsStore";
import { SignedIn, useUser } from "@clerk/clerk-expo";
import { useLanguage } from "@/i18n/LanguageContext";

export const unstable_settings = {
  initialRouteName: "index",
};

export default function AppIndexLayout() {
  const { user } = useUser();
  const networkState = useNetworkState();
  const { t } = useLanguage();

  React.useEffect(() => {
    if (
      !networkState.isConnected &&
      networkState.isInternetReachable === false
    ) {
      Alert.alert(t("offline.title"), t("offline.message"));
    }
  }, [networkState.isConnected, networkState.isInternetReachable, t]);

  if (!user) {
    return <Redirect href="/(auth)" />;
  }

  return (
    <SignedIn>
      <TinyBaseProvider>
        <CarsStore />
        <CarCreationProvider>
          <Stack
            id="index-stack"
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
                      // Make the large title transparent to match the background.
                      backgroundColor: "transparent",
                    },
                  }),
            }}
          >
            <Stack.Screen
              name="car/new/index"
              options={{
                presentation: "formSheet",
                sheetGrabberVisible: true,
                headerShown: false,
              }}
            />
            <Stack.Screen
              name="car/[carId]/edit"
              options={{
                presentation: "formSheet",
                sheetAllowedDetents: [0.5, 0.75, 1],
                sheetGrabberVisible: true,
                headerLargeTitle: false,
                headerTitle: t("car.detail.edit"),
              }}
            />
            <Stack.Screen
              name="car/[carId]/entry/new"
              options={{
                presentation: "formSheet",
                sheetAllowedDetents: [0.8, 1],
                sheetGrabberVisible: true,
                headerLargeTitle: false,
                headerTitle: t("entry.new.title"),
              }}
            />
            <Stack.Screen
              name="car/new/scan"
              options={{
                presentation: "fullScreenModal",
                headerLargeTitle: false,
                headerTitle: t("car.new.scan"),
                headerLeft: () => (
                  <Button variant="ghost" onPress={() => router.back()}>
                    {t("common.cancel")}
                  </Button>
                ),
              }}
            />
            <Stack.Screen
              name="car/[carId]/entry/[entryId]"
              options={{
                presentation: "formSheet",
                sheetAllowedDetents: [0.75, 1],
                sheetGrabberVisible: true,
                headerLargeTitle: false,
                headerTitle: t("entry.edit.title"),
              }}
            />
            <Stack.Screen
              name="car/[carId]/share"
              options={{
                presentation: "formSheet",
                sheetGrabberVisible: true,
                headerLargeTitle: false,
                headerTitle: t("share.title"),
              }}
            />
            <Stack.Screen
              name="profile"
              options={{
                presentation: "formSheet",
                sheetAllowedDetents: [0.75, 1],
                sheetGrabberVisible: true,
                headerShown: false,
              }}
            />
            <Stack.Screen
              name="emoji-picker"
              options={{
                presentation: "formSheet",
                headerLargeTitle: false,
                headerTitle: t("emojiPicker.title"),
                sheetAllowedDetents: [0.5, 0.75, 1],
                sheetGrabberVisible: true,
              }}
            />
            <Stack.Screen
              name="color-picker"
              options={{
                presentation: "formSheet",
                headerLargeTitle: false,
                headerTitle: t("colorPicker.title"),
                sheetAllowedDetents: [0.5, 0.75, 1],
                sheetGrabberVisible: true,
              }}
            />
          </Stack>
        </CarCreationProvider>

        {process.env.EXPO_OS === "web" ? <Inspector /> : null}
      </TinyBaseProvider>
    </SignedIn>
  );
}
