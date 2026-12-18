import React from "react";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import {
  FlatList,
  Pressable,
  StyleSheet,
  View,
  useColorScheme,
} from "react-native";
import { useUser } from "@clerk/clerk-expo";
import {
  HeaderAvatarButton,
  HeaderBrandTitle,
  HeaderIconButton,
} from "@/components/AppHeader";
import { IconCircle } from "@/components/IconCircle";
import CarListItem from "@/components/CarListItem";
import NativeAdCard from "@/components/NativeAdCard";
import { ThemedText } from "@/components/ThemedText";
import Button from "@/components/ui/button";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { appleBlue, zincColors } from "@/constants/Colors";
import { useCarIds } from "@/stores/CarsStore";
import { useLanguage } from "@/i18n/LanguageContext";
import { formatAmount } from "@/lib/carMath";

export default function HomeScreen() {
  const router = useRouter();
  const carIds = useCarIds();
  const { t, language } = useLanguage();
  const isDark = useColorScheme() === "dark";
  const { user } = useUser();

  const handleNewCarPress = React.useCallback(() => {
    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push("/car/new" as any);
  }, [router]);

  const handleProfilePress = React.useCallback(() => {
    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push("/profile");
  }, [router]);

  const carCountLabel =
    carIds.length === 1
      ? t("home.carCountOne")
      : t("home.carsCount", {
          count: formatAmount(carIds.length, language, 0),
        });

  const listHeader = (
    <View style={styles.headerContainer}>
      <LinearGradient
        colors={
          isDark
            ? (["#1D4ED8", "#0284C7"] as const)
            : (["#007AFF", "#0EA5E9"] as const)
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View pointerEvents="none" style={styles.heroGlow} />
        <View style={styles.heroTopRow}>
          <View style={styles.heroBadge}>
            <ThemedText style={styles.heroBadgeEmoji}>🚗</ThemedText>
          </View>
          <ThemedText style={styles.heroEyebrow}>
            {t("home.overviewEyebrow")}
          </ThemedText>
        </View>
        <ThemedText style={styles.heroTitle}>
          {t("home.overviewTitle")}
        </ThemedText>
        <ThemedText style={styles.heroSubtitle}>
          {t("home.overviewSubtitle")}
        </ThemedText>
        <View style={styles.heroFooter}>
          <View>
            <ThemedText style={styles.heroCount}>
              {formatAmount(carIds.length, language, 0)}
            </ThemedText>
            <ThemedText style={styles.heroCountLabel}>
              {carCountLabel}
            </ThemedText>
          </View>
          <Pressable
            onPress={handleNewCarPress}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.heroCta,
              pressed && styles.pressed,
            ]}
          >
            <IconSymbol name="plus" size={18} color={appleBlue} />
            <ThemedText style={styles.heroCtaText}>
              {t("home.addCar")}
            </ThemedText>
          </Pressable>
        </View>
      </LinearGradient>

      {carIds.length > 0 ? (
        <View style={styles.sectionHeader}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            {t("home.carsSection")}
          </ThemedText>
          <ThemedText style={styles.sectionCount}>{carCountLabel}</ThemedText>
        </View>
      ) : null}
    </View>
  );

  const renderEmptyList = () => (
    <View
      style={[
        styles.emptyCard,
        {
          backgroundColor: isDark ? zincColors[900] : "#FFFFFF",
          borderColor: isDark ? zincColors[800] : zincColors[200],
        },
      ]}
    >
      <IconCircle
        emoji="🚗"
        size={72}
        backgroundColor={isDark ? zincColors[800] : "#EFF6FF"}
        style={styles.emptyIcon}
      />
      <ThemedText type="subtitle" style={styles.emptyTitle}>
        {t("home.emptyTitle")}
      </ThemedText>
      <ThemedText
        style={[
          styles.emptySubtitle,
          { color: isDark ? zincColors[400] : zincColors[500] },
        ]}
      >
        {t("home.emptySubtitle")}
      </ThemedText>
      <Button
        onPress={handleNewCarPress}
        style={styles.emptyButton}
      >
        {t("home.createFirstCar")}
      </Button>
    </View>
  );

  const profileInitial = (
    user?.emailAddresses[0]?.emailAddress?.[0] ?? "?"
  ).toUpperCase();

  const renderHeaderRight = React.useCallback(
    () => (
      <HeaderIconButton
        icon="plus"
        variant="primary"
        onPress={handleNewCarPress}
        accessibilityLabel={t("home.addCar")}
      />
    ),
    [handleNewCarPress, t]
  );

  const renderHeaderLeft = React.useCallback(
    () => (
      <HeaderAvatarButton
        imageUrl={user?.imageUrl}
        initials={profileInitial}
        onPress={handleProfilePress}
        accessibilityLabel={t("profile.title")}
      />
    ),
    [handleProfilePress, profileInitial, t, user?.imageUrl]
  );

  const renderHeaderTitle = React.useCallback(
    () => <HeaderBrandTitle title={t("home.title")} />,
    [t]
  );

  const screenOptions = React.useMemo(
    () => ({
      title: t("home.title"),
      headerTitle: renderHeaderTitle,
      headerTitleAlign: "left" as const,
      headerLargeTitle: false,
      headerShadowVisible: false,
      headerRight: renderHeaderRight,
      headerLeft: renderHeaderLeft,
    }),
    [t, renderHeaderTitle, renderHeaderRight, renderHeaderLeft]
  );

  return (
    <>
      <Stack.Screen options={screenOptions} />
      <FlatList
        data={carIds}
        renderItem={({ item: carId }) => <CarListItem carId={carId} />}
        contentContainerStyle={styles.listContainer}
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={listHeader}
        ListEmptyComponent={renderEmptyList}
        ListFooterComponent={carIds.length > 0 ? <NativeAdCard /> : null}
        showsVerticalScrollIndicator={false}
      />
    </>
  );
}

const styles = StyleSheet.create({
  listContainer: {
    paddingTop: 12,
    paddingBottom: 40,
  },
  headerContainer: {
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  hero: {
    borderRadius: 24,
    padding: 20,
    overflow: "hidden",
    minHeight: 196,
    shadowColor: "#007AFF",
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
  heroGlow: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: "rgba(255,255,255,0.10)",
    top: -70,
    right: -50,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  heroBadge: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  heroBadgeEmoji: {
    fontSize: 20,
    lineHeight: 26,
  },
  heroEyebrow: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "800",
    marginTop: 14,
  },
  heroSubtitle: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
    maxWidth: 300,
  },
  heroFooter: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  heroCount: {
    color: "#FFFFFF",
    fontSize: 28,
    lineHeight: 32,
    fontWeight: "800",
  },
  heroCountLabel: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
  heroCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
  },
  heroCtaText: {
    color: appleBlue,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.82,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 22,
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 17,
    lineHeight: 22,
  },
  sectionCount: {
    fontSize: 13,
    lineHeight: 18,
    color: zincColors[500],
  },
  emptyCard: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    padding: 24,
    gap: 8,
  },
  emptyIcon: {
    borderRadius: 22,
    marginBottom: 6,
  },
  emptyTitle: {
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    maxWidth: 280,
  },
  emptyButton: {
    marginTop: 10,
    alignSelf: "stretch",
    borderRadius: 14,
    height: 48,
  },
});
