import React, { useEffect, useMemo, useState } from "react";
import * as Haptics from "expo-haptics";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import Animated from "react-native-reanimated";
import CarEntryItem from "@/components/CarEntryItem";
import CarSummary from "@/components/CarSummary";
import { ThemedText } from "@/components/ThemedText";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
import { IconSymbol } from "@/components/ui/IconSymbol";
import {
  useCarEntries,
  useCarMonths,
  useCarValue,
} from "@/stores/CarStore";
import { useLanguage } from "@/i18n/LanguageContext";
import { monthKey } from "@/lib/carMath";

export default function CarScreen() {
  const router = useRouter();
  const { carId } = useLocalSearchParams() as { carId: string };
  const { t } = useLanguage();

  const [name] = useCarValue(carId, "name");
  const [emoji] = useCarValue(carId, "emoji");
  const [description] = useCarValue(carId, "description");

  const [month, setMonth] = useState<string | undefined>(undefined);
  const months = useCarMonths(carId);
  const entries = useCarEntries(carId);

  useEffect(() => {
    if (month && !months.includes(month)) {
      setMonth(undefined);
    }
  }, [month, months]);

  const entryIds = useMemo(() => {
    const filtered = month
      ? entries.filter((entry) => monthKey(entry.date) === month)
      : entries;
    return [...filtered]
      .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
      .map((entry) => entry.id);
  }, [entries, month]);

  const newEntryHref = {
    pathname: "/car/[carId]/entry/new",
    params: { carId },
  } as const;

  const goToNewEntry = () => {
    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push(newEntryHref as any);
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: `${emoji || "🚗"} ${name || ""}`.trim(),
          headerRight: () => (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Pressable
                onPress={() => {
                  if (process.env.EXPO_OS === "ios") {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }
                  router.push({
                    pathname: "/car/[carId]/share",
                    params: { carId },
                  } as any);
                }}
                style={{ padding: 8 }}
              >
                <IconSymbol name="square.and.arrow.up" color={"#007AFF"} />
              </Pressable>
              <Pressable
                onPress={() => {
                  if (process.env.EXPO_OS === "ios") {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }
                  router.push({
                    pathname: "/car/[carId]/edit",
                    params: { carId },
                  } as any);
                }}
                style={{ padding: 8 }}
              >
                <IconSymbol
                  name="pencil.and.list.clipboard"
                  color={"#007AFF"}
                />
              </Pressable>
              <Pressable onPress={goToNewEntry} style={{ paddingLeft: 8 }}>
                <IconSymbol name="plus" color={"#007AFF"} />
              </Pressable>
            </View>
          ),
        }}
      />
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
              month={month}
              onMonthChange={setMonth}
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
