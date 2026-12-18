import React from "react";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import { FlatList, Platform, Pressable, StyleSheet } from "react-native";
// Components
import { IconCircle } from "@/components/IconCircle";
import CarListItem from "@/components/CarListItem";
import { ThemedText } from "@/components/ThemedText";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
import { IconSymbol } from "@/components/ui/IconSymbol";
// Constants & Hooks
import { backgroundColors } from "@/constants/Colors";
import { useCarIds } from "@/stores/CarsStore";
import { useLanguage } from "@/i18n/LanguageContext";

const ICON_COLOR = "#007AFF";

export default function HomeScreen() {
  const router = useRouter();
  const carIds = useCarIds();
  const { t } = useLanguage();

  const handleNewCarPress = () => {
    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push("/car/new" as any);
  };

  const handleProfilePress = () => {
    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push("/profile");
  };

  const renderEmptyList = () => (
    <BodyScrollView contentContainerStyle={styles.emptyStateContainer}>
      <IconCircle
        emoji="🚗"
        size={72}
        backgroundColor={
          backgroundColors[Math.floor(Math.random() * backgroundColors.length)]
        }
      />
      <ThemedText type="subtitle" style={styles.emptyTitle}>
        {t("home.emptyTitle")}
      </ThemedText>
      <ThemedText style={styles.emptySubtitle}>
        {t("home.emptySubtitle")}
      </ThemedText>
      <Button onPress={handleNewCarPress} variant="ghost">
        {t("home.createFirstCar")}
      </Button>
    </BodyScrollView>
  );

  const renderHeaderRight = () => (
    <Pressable onPress={handleNewCarPress} style={styles.headerButton}>
      <IconSymbol name="plus" color={ICON_COLOR} />
    </Pressable>
  );

  const renderHeaderLeft = () => (
    <Pressable
      onPress={handleProfilePress}
      style={[styles.headerButton, styles.headerButtonLeft]}
    >
      <IconSymbol
        name="gear"
        color={ICON_COLOR}
        style={{ marginRight: Platform.select({ default: 0, android: 8 }) }}
      />
    </Pressable>
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: t("home.title"),
          headerRight: renderHeaderRight,
          headerLeft: renderHeaderLeft,
        }}
      />
      <FlatList
        data={carIds}
        renderItem={({ item: carId }) => <CarListItem carId={carId} />}
        contentContainerStyle={styles.listContainer}
        contentInsetAdjustmentBehavior="automatic"
        ListEmptyComponent={renderEmptyList}
      />
    </>
  );
}

const styles = StyleSheet.create({
  listContainer: {
    paddingTop: 8,
  },
  emptyStateContainer: {
    alignItems: "center",
    gap: 10,
    paddingTop: 100,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    marginTop: 8,
    textAlign: "center",
  },
  emptySubtitle: {
    textAlign: "center",
    color: "gray",
    lineHeight: 22,
  },
  headerButton: {
    padding: 8,
    paddingRight: 0,
    marginHorizontal: Platform.select({ web: 16, default: 0 }),
  },
  headerButtonLeft: {
    paddingLeft: 0,
  },
});
