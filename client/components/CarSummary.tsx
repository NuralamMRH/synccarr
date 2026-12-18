import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useColorScheme,
} from "react-native";
import {
  appleBlue,
  expenseRed,
  incomeGreen,
  zincColors,
} from "@/constants/Colors";
import { useCarMonths, useCarTotals } from "@/stores/CarStore";
import { useLanguage } from "@/i18n/LanguageContext";
import { formatAmount, formatMonth, formatTk } from "@/lib/carMath";
import { ThemedText } from "./ThemedText";

export default function CarSummary({
  carId,
  month,
  onMonthChange,
}: {
  carId: string;
  month?: string;
  onMonthChange: (month?: string) => void;
}) {
  const { t, language } = useLanguage();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const months = useCarMonths(carId);
  const totals = useCarTotals(carId, month);

  const cardBackground = isDark ? zincColors[900] : "white";
  const cardBorder = isDark ? zincColors[700] : zincColors[200];

  return (
    <View style={styles.container}>
      <View style={styles.cardsRow}>
        <View
          style={[
            styles.card,
            { backgroundColor: cardBackground, borderColor: cardBorder },
          ]}
        >
          <ThemedText style={styles.cardLabel}>
            {t("common.totalIncome")}
          </ThemedText>
          <ThemedText
            type="defaultSemiBold"
            style={[styles.cardValue, { color: incomeGreen }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatTk(totals.income, language)}
          </ThemedText>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: cardBackground, borderColor: cardBorder },
          ]}
        >
          <ThemedText style={styles.cardLabel}>
            {t("common.totalExpenses")}
          </ThemedText>
          <ThemedText
            type="defaultSemiBold"
            style={[styles.cardValue, { color: expenseRed }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatTk(totals.expenses, language)}
          </ThemedText>
        </View>
      </View>

      <View
        style={[
          styles.actualCard,
          { backgroundColor: cardBackground, borderColor: cardBorder },
        ]}
      >
        <View>
          <ThemedText style={styles.cardLabel}>
            {t("common.actualIncome")}
          </ThemedText>
          <ThemedText style={styles.actualHint}>
            {t("common.entriesCount", {
              count: formatAmount(totals.count, language, 0),
            })}
          </ThemedText>
        </View>
        <ThemedText
          type="title"
          style={[
            styles.actualValue,
            {
              color: totals.actualIncome >= 0 ? incomeGreen : expenseRed,
            },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {formatTk(totals.actualIncome, language)}
        </ThemedText>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        <Chip
          label={t("common.allTime")}
          active={!month}
          isDark={isDark}
          onPress={() => onMonthChange(undefined)}
        />
        {months.map((item) => (
          <Chip
            key={item}
            label={formatMonth(item, language)}
            active={month === item}
            isDark={isDark}
            onPress={() => onMonthChange(item)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function Chip({
  label,
  active,
  isDark,
  onPress,
}: {
  label: string;
  active: boolean;
  isDark: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active
            ? appleBlue
            : isDark
            ? zincColors[800]
            : zincColors[100],
        },
      ]}
    >
      <ThemedText
        style={[
          styles.chipText,
          active ? { color: "white" } : undefined,
        ]}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  cardsRow: {
    flexDirection: "row",
    gap: 10,
  },
  card: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  cardLabel: {
    fontSize: 12,
    color: "gray",
  },
  cardValue: {
    fontSize: 18,
  },
  actualCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  actualHint: {
    fontSize: 12,
    color: "gray",
    marginTop: 2,
  },
  actualValue: {
    fontSize: 24,
    flexShrink: 1,
    textAlign: "right",
  },
  chips: {
    gap: 8,
    paddingVertical: 4,
    paddingRight: 16,
  },
  chip: {
    borderRadius: 100,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
  },
});
