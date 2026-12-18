import React from "react";
import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, View, useColorScheme } from "react-native";
import {
  appleBlue,
  expenseRed,
  incomeGreen,
  zincColors,
} from "@/constants/Colors";
import {
  CAR_CATEGORIES,
  CarCategoryId,
} from "@/constants/CarCategories";
import { useLanguage } from "@/i18n/LanguageContext";
import { ThemedText } from "./ThemedText";
import { IconSymbol } from "./ui/IconSymbol";

export default function CategoryPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (category: CarCategoryId) => void;
}) {
  const { t } = useLanguage();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View style={styles.container}>
      <ThemedText type="defaultSemiBold">{t("entry.category")}</ThemedText>
      <View style={styles.list}>
        {CAR_CATEGORIES.map((category) => {
          const active = category.id === value;
          const isIncome = category.direction === "income";
          return (
            <Pressable
              key={category.id}
              onPress={() => {
                if (process.env.EXPO_OS === "ios") {
                  Haptics.selectionAsync();
                }
                onChange(category.id);
              }}
              style={[
                styles.row,
                {
                  backgroundColor: active
                    ? isDark
                      ? zincColors[800]
                      : zincColors[100]
                    : "transparent",
                  borderColor: active
                    ? appleBlue
                    : isDark
                    ? zincColors[800]
                    : zincColors[200],
                },
              ]}
            >
              <View
                style={[
                  styles.emojiBadge,
                  {
                    backgroundColor: isDark
                      ? zincColors[700]
                      : isIncome
                      ? "#E9F9EE"
                      : "#FDECEC",
                  },
                ]}
              >
                <ThemedText style={styles.emoji}>{category.emoji}</ThemedText>
              </View>
              <View style={styles.text}>
                <ThemedText type="defaultSemiBold">
                  {t(category.labelKey)}
                </ThemedText>
                <ThemedText
                  style={[
                    styles.direction,
                    { color: isIncome ? incomeGreen : expenseRed },
                  ]}
                >
                  {t(isIncome ? "common.income" : "common.expense")}
                </ThemedText>
              </View>
              <IconSymbol
                name={active ? "checkmark.circle.fill" : "circle"}
                size={24}
                color={active ? appleBlue : "#A1A1AA"}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  list: {
    gap: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 10,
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
  text: {
    flex: 1,
    gap: 1,
  },
  direction: {
    fontSize: 12,
    fontWeight: "600",
  },
});
