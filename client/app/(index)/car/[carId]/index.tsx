import React, { useCallback, useMemo, useState } from "react";
import * as Haptics from "expo-haptics";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { View } from "react-native";
import Animated from "react-native-reanimated";
import { HeaderActions, HeaderIconButton } from "@/components/AppHeader";
import CarEntryItem from "@/components/CarEntryItem";
import CarSummary from "@/components/CarSummary";
import { ThemedText } from "@/components/ThemedText";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
import {
  useCarEntries,
  useCarValue,
} from "@/stores/CarStore";
import { useLanguage } from "@/i18n/LanguageContext";
import {
  currentWeekFilter,
  DashboardFilter,
  filterEntriesByPeriod,
} from "@/lib/carMath";

export default function CarScreen() {
  const router = useRouter();
  const { carId } = useLocalSearchParams() as { carId: string };
  const { t } = useLanguage();

  const [name] = useCarValue(carId, "name");
  const [emoji] = useCarValue(carId, "emoji");
  const [description] = useCarValue(carId, "description");

  const [filter, setFilter] = useState<DashboardFilter>(() =>
    currentWeekFilter()
  );
  const entries = useCarEntries(carId);

  const entryIds = useMemo(() => {
    const filtered = filterEntriesByPeriod(entries, filter);
    return [...filtered]
      .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
      .map((entry) => entry.id);
  }, [entries, filter]);

  const newEntryHref = useMemo(
    () => ({
      pathname: "/car/[carId]/entry/new",
      params: { carId },
    }),
    [carId]
  );

  const goToNewEntry = useCallback(() => {
    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push(newEntryHref as any);
  }, [router, newEntryHref]);

  const headerRight = useCallback(
    () => (
      <HeaderActions>
        <HeaderIconButton
          icon="square.and.arrow.up"
          onPress={() => {
            if (process.env.EXPO_OS === "ios") {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }
            router.push({
              pathname: "/car/[carId]/share",
              params: { carId },
            } as any);
          }}
          accessibilityLabel={t("car.detail.share")}
        />
        <HeaderIconButton
          icon="pencil.and.list.clipboard"
          onPress={() => {
            if (process.env.EXPO_OS === "ios") {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }
            router.push({
              pathname: "/car/[carId]/edit",
              params: { carId },
            } as any);
          }}
          accessibilityLabel={t("car.detail.edit")}
        />
        <HeaderIconButton
          icon="plus"
          variant="primary"
          onPress={goToNewEntry}
          accessibilityLabel={t("car.detail.addEntry")}
        />
      </HeaderActions>
    ),
    [carId, router, goToNewEntry, t]
  );

  const screenOptions = useMemo(
    () => ({
      headerTitle: `${emoji || "🚗"} ${name || ""}`.trim(),
      headerRight,
    }),
    [emoji, name, headerRight]
  );

  return (
    <>
      <Stack.Screen options={screenOptions} />
      <Animated.FlatList
        data={entryIds}
        renderItem={({ item: entryId }) => (
          <CarEntryItem carId={carId} entryId={entryId} />
        )}
        contentContainerStyle={{
          paddingBottom: 100,
        }}
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={() => (
          <View>
            {description ? (
              <ThemedText
                style={{
                  paddingHorizontal: 16,
                  paddingTop: 8,
                  fontSize: 14,
                  color: "gray",
                }}
              >
                {description}
              </ThemedText>
            ) : null}
            <CarSummary
              carId={carId}
              filter={filter}
              onFilterChange={setFilter}
            />
          </View>
        )}
        ListEmptyComponent={() => (
          <BodyScrollView
            contentContainerStyle={{
              alignItems: "center",
              gap: 8,
              paddingTop: 80,
            }}
          >
            <ThemedText type="defaultSemiBold" style={{ color: "gray" }}>
              {t("car.detail.noEntries")}
            </ThemedText>
            <Button onPress={goToNewEntry} variant="ghost">
              {t("car.detail.addFirstEntry")}
            </Button>
          </BodyScrollView>
        )}
      />
    </>
  );
}
