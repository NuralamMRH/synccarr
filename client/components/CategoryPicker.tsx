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
      <View style={styles.grid}>
        {CAR_CATEGORIES.map((category) => {
          const active = category.id === value;
          const isIncome = category.direction === "income";
          return (
            <Pressable
              key={category.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => {
                if (process.env.EXPO_OS === "ios") {
                  Haptics.selectionAsync();
                }
                onChange(category.id);
              }}
              style={[
                styles.card,
                {
                  backgroundColor: active
                    ? isDark
                      ? zincColors[800]
                      : "#EFF6FF"
                    : isDark
                    ? zincColors[900]
                    : "white",
                  borderColor: active
                    ? appleBlue
                    : isDark
                    ? zincColors[800]
                    : zincColors[200],
                },
              ]}
            >
              <View style={styles.cardTop}>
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
                  <ThemedText style={styles.emoji}>
                    {category.emoji}
                  </ThemedText>
                </View>
                <IconSymbol
                  name={active ? "checkmark.circle.fill" : "circle"}
                  size={20}
                  color={active ? appleBlue : "#A1A1AA"}
                />
              </View>
              <ThemedText
                type="defaultSemiBold"
                style={styles.label}
                numberOfLines={2}
              >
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  card: {
    width: "48%",
    minHeight: 118,
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  emojiBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 22,
  },
  label: {
    flex: 1,
  },
  direction: {
    fontSize: 12,
    fontWeight: "600",
  },
});
