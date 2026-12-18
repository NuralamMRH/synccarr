import React, { useMemo } from "react";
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
import { useCarMonths, useCarTotals, useCarWeeks } from "@/stores/CarStore";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUserType } from "@/context/UserTypeContext";
import {
  currentMonthFilter,
  currentTwoWeekFilter,
  currentWeekFilter,
  DashboardFilter,
  formatAmount,
  formatMonth,
  formatTk,
  formatTwoWeekRange,
  formatWeekRange,
  monthKey,
  todayISO,
} from "@/lib/carMath";
import { ThemedText } from "./ThemedText";

export default function CarSummary({
  carId,
  filter,
  onFilterChange,
}: {
  carId: string;
  filter: DashboardFilter;
  onFilterChange: (filter: DashboardFilter) => void;
}) {
  const { t, language } = useLanguage();
  const { userType } = useUserType();
  const isDriver = userType === "driver";
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const weeks = useCarWeeks(carId);
  const months = useCarMonths(carId);
  const totals = useCarTotals(carId, filter);

  const monthOptions = useMemo(() => {
    const currentMonth = monthKey(todayISO());
    const set = new Set<string>(months);
    if (currentMonth) set.add(currentMonth);
    return Array.from(set).sort().reverse();
  }, [months]);

  const cardBackground = isDark ? zincColors[900] : "white";
  const cardBorder = isDark ? zincColors[700] : zincColors[200];
  const isWeekPeriod =
    filter.period === "week" || filter.period === "twoWeeks";
  const isTwoWeekPeriod = filter.period === "twoWeeks";

  return (
    <View style={styles.container}>
      <View style={styles.cardsRow}>
        <SummaryCard
          label={t("common.totalIncome")}
          value={formatTk(totals.income, language)}
          color={incomeGreen}
          background={cardBackground}
          border={cardBorder}
        />
        <SummaryCard
          label={t("common.mainEarning")}
          value={formatTk(totals.mainEarning, language)}
          color={totals.mainEarning >= 0 ? incomeGreen : expenseRed}
          background={cardBackground}
          border={cardBorder}
        />
      </View>

      <View style={styles.cardsRow}>
        <SummaryCard
          label={t("common.driverIncome")}
          value={formatTk(totals.driverIncome, language)}
          color={incomeGreen}
          background={cardBackground}
          border={cardBorder}
        />
        <SummaryCard
          label={t("common.ownerIncome")}
          value={formatTk(totals.ownerIncome, language)}
          color={incomeGreen}
          background={cardBackground}
          border={cardBorder}
        />
      </View>

      {isDriver && (
        <View
          style={[
            styles.actualCard,
            { backgroundColor: cardBackground, borderColor: cardBorder },
          ]}
        >
          <View>
            <ThemedText style={styles.cardLabel}>
              {t("common.driverMainEarning")}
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
                color: totals.driverIncome >= 0 ? incomeGreen : expenseRed,
              },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatTk(totals.driverIncome, language)}
          </ThemedText>
        </View>
      )}

      <View
        style={[
          styles.actualCard,
          { backgroundColor: cardBackground, borderColor: cardBorder },
        ]}
      >
        <View>
          <ThemedText style={styles.cardLabel}>
            {t("common.ownerMainEarning")}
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
              color:
                totals.ownerMainEarning >= 0 ? incomeGreen : expenseRed,
            },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {formatTk(totals.ownerMainEarning, language)}
        </ThemedText>
      </View>

      <ThemedText style={styles.breakdown}>
        {t("common.breakdown", {
          fuel: formatTk(totals.fuel, language),
          fees: formatTk(totals.fees, language),
          maintenance: formatTk(totals.maintenance, language),
          oil: formatTk(totals.oil, language),
        })}
      </ThemedText>

      <View style={styles.modeRow}>
        <Chip
          label={t("common.weekly")}
          active={filter.period === "week"}
          isDark={isDark}
          onPress={() => onFilterChange(currentWeekFilter())}
        />
        <Chip
          label={t("common.twoWeeks")}
          active={isTwoWeekPeriod}
          isDark={isDark}
          onPress={() => onFilterChange(currentTwoWeekFilter())}
        />
        <Chip
          label={t("common.monthly")}
          active={filter.period === "month"}
          isDark={isDark}
          onPress={() => onFilterChange(currentMonthFilter())}
        />
        <Chip
          label={t("common.allTime")}
          active={filter.period === "all"}
          isDark={isDark}
          onPress={() => onFilterChange({ period: "all" })}
        />
      </View>

      {isWeekPeriod ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {weeks.map((weekStart) => (
            <Chip
              key={weekStart}
              label={
                isTwoWeekPeriod
                  ? formatTwoWeekRange(weekStart, language)
                  : formatWeekRange(weekStart, language)
              }
              active={filter.weekStart === weekStart}
              isDark={isDark}
              onPress={() =>
                onFilterChange(
                  isTwoWeekPeriod
                    ? { period: "twoWeeks", weekStart }
                    : { period: "week", weekStart }
                )
              }
            />
          ))}
        </ScrollView>
      ) : null}

      {filter.period === "month" ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {monthOptions.map((item) => (
            <Chip
              key={item}
              label={formatMonth(item, language)}
              active={filter.month === item}
              isDark={isDark}
              onPress={() => onFilterChange({ period: "month", month: item })}
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

function SummaryCard({
  label,
  value,
  color,
  background,
  border,
}: {
  label: string;
  value: string;
  color: string;
  background: string;
  border: string;
}) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: background, borderColor: border },
      ]}
    >
      <ThemedText style={styles.cardLabel}>{label}</ThemedText>
      <ThemedText
        type="defaultSemiBold"
        style={[styles.cardValue, { color }]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </ThemedText>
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
  breakdown: {
    fontSize: 11,
    color: "gray",
    lineHeight: 16,
  },
  modeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingTop: 2,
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
