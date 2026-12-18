import React from "react";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View, useColorScheme } from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import Reanimated, {
  SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import {
  appleRed,
  borderColor,
  expenseRed,
  incomeGreen,
  zincColors,
} from "@/constants/Colors";
import {
  useCarEntryCell,
  useDelCarEntryCallback,
} from "@/stores/CarStore";
import { getCarCategory } from "@/constants/CarCategories";
import { useLanguage } from "@/i18n/LanguageContext";
import { formatEntryDate, formatTk, toAmount } from "@/lib/carMath";
import { ThemedText } from "./ThemedText";
import { IconSymbol } from "./ui/IconSymbol";

export default function CarEntryItem({
  carId,
  entryId,
}: {
  carId: string;
  entryId: string;
}) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [category] = useCarEntryCell(carId, entryId, "category");
  const [amount] = useCarEntryCell(carId, entryId, "amount");
  const [date] = useCarEntryCell(carId, entryId, "date");
  const [note] = useCarEntryCell(carId, entryId, "note");

  const categoryInfo = getCarCategory(category);
  const isIncome = categoryInfo.direction === "income";
  const numericAmount = toAmount(amount);

  const deleteCallback = useDelCarEntryCallback(carId, entryId);

  const RightAction = (
    prog: SharedValue<number>,
    drag: SharedValue<number>
  ) => {
    const styleAnimation = useAnimatedStyle(() => {
      return {
        transform: [{ translateX: drag.value + 80 }],
      };
    });

    return (
      <Pressable
        onPress={() => {
          if (process.env.EXPO_OS === "ios") {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          }
          deleteCallback();
        }}
      >
        <Reanimated.View style={[styleAnimation, styles.rightAction]}>
          <IconSymbol name="trash.fill" size={24} color="white" />
        </Reanimated.View>
      </Pressable>
    );
  };

  return (
    <ReanimatedSwipeable
      key={entryId}
      friction={2}
      enableTrackpadTwoFingerGesture
      rightThreshold={40}
      renderRightActions={RightAction}
      overshootRight={false}
      containerStyle={styles.container}
    >
      <Pressable
        onPress={() => {
          router.push({
            pathname: "/car/[carId]/entry/[entryId]",
            params: { carId, entryId },
          });
        }}
        style={styles.row}
      >
        <View
          style={[
            styles.emojiBadge,
            {
              backgroundColor: isDark
                ? zincColors[800]
                : isIncome
                ? "#E9F9EE"
                : "#FDECEC",
            },
          ]}
        >
          <ThemedText style={styles.emoji}>{categoryInfo.emoji}</ThemedText>
        </View>

        <View style={styles.info}>
          <ThemedText type="defaultSemiBold" numberOfLines={1}>
            {t(categoryInfo.labelKey)}
          </ThemedText>
          {note ? (
            <ThemedText style={styles.meta} numberOfLines={1}>
              {note}
            </ThemedText>
          ) : null}
          <ThemedText style={styles.meta} numberOfLines={1}>
            {formatEntryDate(date ?? "", language)}
          </ThemedText>
        </View>

        <ThemedText
          type="defaultSemiBold"
          style={[
            styles.amount,
            { color: isIncome ? incomeGreen : expenseRed },
          ]}
          numberOfLines={1}
        >
          {isIncome ? "+" : "−"}
          {formatTk(numericAmount, language)}
        </ThemedText>
      </Pressable>
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 10,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: borderColor,
    paddingVertical: 10,
  },
  emojiBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 20,
  },
  info: {
    flex: 1,
    gap: 1,
  },
  meta: {
    fontSize: 12,
    color: "gray",
  },
  amount: {
    fontSize: 15,
  },
  rightAction: {
    width: 80,
    height: 40,
    backgroundColor: appleRed,
    alignItems: "center",
    justifyContent: "center",
  },
});
