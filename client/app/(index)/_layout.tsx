import React from "react";
import { useNetworkState } from "expo-network";
import { Redirect, router, Stack } from "expo-router";
import { Alert } from "react-native";
import { Provider as TinyBaseProvider } from "tinybase/ui-react";
import { Inspector } from "tinybase/ui-react-inspector";
import { HeaderTextButton } from "@/components/AppHeader";
import { appleBlue } from "@/constants/Colors";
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

  const stackScreenOptions = React.useMemo(
    () => ({
      headerShadowVisible: false,
      headerTintColor: appleBlue,
      headerTitleStyle: { fontWeight: "700" as const },
      ...(process.env.EXPO_OS !== "ios"
        ? {}
        : {
            headerLargeTitle: true,
            headerTransparent: true,
            headerBlurEffect: "systemChromeMaterial" as const,
            headerLargeTitleShadowVisible: false,
            headerLargeStyle: {
              // Make the large title transparent to match the background.
              backgroundColor: "transparent",
            },
          }),
    }),
    []
  );

  const scanHeaderLeft = React.useCallback(
    () => (
      <HeaderTextButton
        label={t("common.cancel")}
        onPress={() => router.back()}
      />
    ),
    [router, t]
  );

  const screenOptions = React.useMemo(
    () => ({
      carNew: {
        presentation: "formSheet" as const,
        sheetGrabberVisible: true,
        headerShown: false,
      },
      carEdit: {
        presentation: "formSheet" as const,
        sheetAllowedDetents: [0.5, 0.75, 1],
        sheetGrabberVisible: true,
        headerLargeTitle: false,
        headerTitle: t("car.detail.edit"),
      },
      entryNew: {
        headerLargeTitle: false,
        headerTitle: t("entry.new.title"),
      },
      scan: {
        presentation: "fullScreenModal" as const,
        headerLargeTitle: false,
        headerTitle: t("car.new.scan"),
        headerLeft: scanHeaderLeft,
      },
      entryEdit: {
        headerLargeTitle: false,
        headerTitle: t("entry.edit.title"),
      },
      share: {
        presentation: "formSheet" as const,
        sheetGrabberVisible: true,
        headerLargeTitle: false,
        headerTitle: t("share.title"),
      },
      profile: {
        presentation: "formSheet" as const,
        sheetAllowedDetents: [0.75, 1],
        sheetGrabberVisible: true,
        headerShown: false,
      },
      emojiPicker: {
        presentation: "formSheet" as const,
        headerLargeTitle: false,
        headerTitle: t("emojiPicker.title"),
        sheetAllowedDetents: [0.5, 0.75, 1],
        sheetGrabberVisible: true,
      },
      colorPicker: {
        presentation: "formSheet" as const,
        headerLargeTitle: false,
        headerTitle: t("colorPicker.title"),
        sheetAllowedDetents: [0.5, 0.75, 1],
        sheetGrabberVisible: true,
      },
    }),
    [t, scanHeaderLeft]
  );

  if (!user) {
    return <Redirect href="/(auth)" />;
  }

  return (
    <SignedIn>
      <TinyBaseProvider>
        <CarsStore />
        <CarCreationProvider>
          <Stack id="index-stack" screenOptions={stackScreenOptions}>
            <Stack.Screen name="car/new/index" options={screenOptions.carNew} />
            <Stack.Screen
              name="car/[carId]/edit"
              options={screenOptions.carEdit}
            />
            <Stack.Screen
              name="car/[carId]/entry/new"
              options={screenOptions.entryNew}
            />
            <Stack.Screen
              name="car/new/scan"
              options={screenOptions.scan}
            />
            <Stack.Screen
              name="car/[carId]/entry/[entryId]"
              options={screenOptions.entryEdit}
            />
            <Stack.Screen
              name="car/[carId]/share"
              options={screenOptions.share}
            />
            <Stack.Screen name="profile" options={screenOptions.profile} />
            <Stack.Screen
              name="emoji-picker"
              options={screenOptions.emojiPicker}
            />
            <Stack.Screen
              name="color-picker"
              options={screenOptions.colorPicker}
            />
          </Stack>
        </CarCreationProvider>

        {process.env.EXPO_OS === "web" ? <Inspector /> : null}
      </TinyBaseProvider>
    </SignedIn>
  );
}
