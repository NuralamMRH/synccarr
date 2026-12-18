import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Pressable, StyleSheet, View, useColorScheme } from "react-native";
import {
  appleBlue,
  appleRed,
  expenseRed,
  incomeGreen,
  zincColors,
} from "@/constants/Colors";
import {
  DEFAULT_CAR_CATEGORY,
  getCarCategory,
} from "@/constants/CarCategories";
import { useLanguage } from "@/i18n/LanguageContext";
import {
  formatEntryDate,
  isValidDate,
  todayISO,
  yesterdayISO,
} from "@/lib/carMath";
import { ThemedText } from "./ThemedText";
import Button from "./ui/button";
import TextInput from "./ui/text-input";
import CategoryPicker from "./CategoryPicker";
import DatePickerField from "./DatePickerField";
import WeekPickerField from "./WeekPickerField";

export type CarEntryFormValues = {
  category: string;
  amount: number;
  date: string;
  note: string;
  splitWeeks: number;
  weekStart: string;
};

export type CarEntryFormStep = "category" | "details";

export type CarEntryFormHandle = {
  submit: () => void;
};

type CarEntryFormProps = {
  initialCategory?: string;
  initialAmount?: number | string;
  initialDate?: string;
  initialNote?: string;
  initialSplitWeeks?: number;
  initialWeekStart?: string;
  submitLabel: string;
  onSubmit: (values: CarEntryFormValues) => void;
  onDelete?: () => void;
  onStepChange?: (step: CarEntryFormStep) => void;
  createdBy?: string;
  createdAt?: string;
};

const CarEntryForm = forwardRef<CarEntryFormHandle, CarEntryFormProps>(
  function CarEntryForm(
    {
      initialCategory,
      initialAmount,
      initialDate,
      initialNote,
      initialSplitWeeks,
      initialWeekStart,
      submitLabel,
      onSubmit,
      onDelete,
      onStepChange,
      createdBy,
      createdAt,
    },
    ref
  ) {
  const { t, language } = useLanguage();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [category, setCategory] = useState<string>(
    initialCategory ?? DEFAULT_CAR_CATEGORY
  );
  const [amount, setAmount] = useState(
    initialAmount !== undefined ? String(initialAmount) : ""
  );
  const [date, setDate] = useState(initialDate ?? todayISO());
  const [note, setNote] = useState(initialNote ?? "");
  const [splitWeeks, setSplitWeeks] = useState(
    initialSplitWeeks === 2 ? 2 : 1
  );
  const [weekStart, setWeekStart] = useState(initialWeekStart ?? "");
  const [step, setStep] = useState<"category" | "details">("category");
  const [categoryChosen, setCategoryChosen] = useState(
    initialCategory !== undefined
  );
  const [error, setError] = useState<string | null>(null);
  const initialized = useRef(false);
  const selectedCategory = getCarCategory(category);
  const isIncome = selectedCategory.direction === "income";

  useEffect(() => {
    if (initialized.current) return;
    if (initialCategory === undefined) return;
    setCategory(initialCategory);
    setAmount(initialAmount !== undefined ? String(initialAmount) : "");
    setDate(initialDate ?? todayISO());
    setNote(initialNote ?? "");
    setSplitWeeks(initialSplitWeeks === 2 ? 2 : 1);
    setWeekStart(initialWeekStart ?? "");
    initialized.current = true;
  }, [
    initialCategory,
    initialAmount,
    initialDate,
    initialNote,
    initialSplitWeeks,
    initialWeekStart,
  ]);

  const handleSubmit = () => {
    const parsedAmount = Number(amount.replace(/,/g, "").trim());
    if (
      !amount.trim() ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0
    ) {
      setError(t("entry.invalidAmount"));
      return;
    }
    if (!isValidDate(date)) {
      setError(t("entry.invalidDate"));
      return;
    }
    setError(null);
    onSubmit({
      category,
      amount: parsedAmount,
      date,
      note: note.trim(),
      splitWeeks,
      weekStart,
    });
  };

  useImperativeHandle(ref, () => ({
    submit: handleSubmit,
  }));

  useEffect(() => {
    onStepChange?.(step);
  }, [onStepChange, step]);

  const quickDateStyle = {
    backgroundColor: isDark ? zincColors[800] : zincColors[100],
  };

  if (step === "category") {
    return (
      <View style={styles.container}>
        <ThemedText style={styles.stepLabel}>
          {t("entry.stepCategory")}
        </ThemedText>
        <CategoryPicker
          value={categoryChosen ? category : ""}
          onChange={(nextCategory) => {
            setCategory(nextCategory);
            setCategoryChosen(true);
            setError(null);
            setStep("details");
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ThemedText style={styles.stepLabel}>
        {t("entry.stepDetails")}
      </ThemedText>

      <View
        style={[
          styles.selectedCard,
          {
            backgroundColor: isDark ? zincColors[900] : "white",
            borderColor: isDark ? zincColors[800] : zincColors[200],
          },
        ]}
      >
        <View
          style={[
            styles.selectedEmojiBadge,
            {
              backgroundColor: isDark
                ? zincColors[700]
                : isIncome
                ? "#E9F9EE"
                : "#FDECEC",
            },
          ]}
        >
          <ThemedText style={styles.selectedEmoji}>
            {selectedCategory.emoji}
          </ThemedText>
        </View>
        <View style={styles.selectedText}>
          <ThemedText type="defaultSemiBold">
            {t(selectedCategory.labelKey)}
          </ThemedText>
          <ThemedText
            style={[
              styles.selectedDirection,
              { color: isIncome ? incomeGreen : expenseRed },
            ]}
          >
            {t(isIncome ? "common.income" : "common.expense")}
          </ThemedText>
        </View>
      </View>

      <TextInput
        label={t("entry.amount")}
        placeholder={t("entry.amountPlaceholder")}
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
        autoFocus={initialCategory === undefined}
      />

      <View style={styles.field}>
        <DatePickerField
          label={t("entry.date")}
          value={date}
          onChange={setDate}
        />
        <View style={styles.quickRow}>
          <Pressable
            onPress={() => setDate(todayISO())}
            style={[styles.quickChip, quickDateStyle]}
          >
            <ThemedText style={styles.quickText}>{t("common.today")}</ThemedText>
          </Pressable>
          <Pressable
            onPress={() => setDate(yesterdayISO())}
            style={[styles.quickChip, quickDateStyle]}
          >
            <ThemedText style={styles.quickText}>
              {t("common.yesterday")}
            </ThemedText>
          </Pressable>
        </View>
      </View>

      <View style={styles.field}>
        <WeekPickerField
          label={t("entry.week")}
          value={weekStart}
          onChange={setWeekStart}
        />
        <ThemedText style={styles.twoWeekHint}>
          {t("entry.weekHint")}
        </ThemedText>
      </View>

      <View style={styles.field}>
        <Pressable
          onPress={() => setSplitWeeks((current) => (current === 2 ? 1 : 2))}
          style={[
            styles.twoWeekRow,
            {
              backgroundColor: isDark ? zincColors[900] : zincColors[50],
              borderColor: isDark ? zincColors[800] : zincColors[200],
            },
          ]}
        >
          <View
            style={[
              styles.checkbox,
              {
                borderColor: splitWeeks === 2 ? appleBlue : zincColors[400],
                backgroundColor: splitWeeks === 2 ? appleBlue : "transparent",
              },
            ]}
          >
            {splitWeeks === 2 ? (
              <ThemedText style={styles.checkmark}>✓</ThemedText>
            ) : null}
          </View>
          <View style={styles.twoWeekText}>
            <ThemedText type="defaultSemiBold">
              {t("entry.twoWeeks")}
            </ThemedText>
            <ThemedText style={styles.twoWeekHint}>
              {t("entry.twoWeeksHint")}
            </ThemedText>
          </View>
        </Pressable>
      </View>

      <TextInput
        label={t("entry.note")}
        placeholder={t("entry.notePlaceholder")}
        textAlignVertical="top"
        value={note}
        multiline
        numberOfLines={4}
        inputStyle={{ height: 100 }}
        onChangeText={setNote}
      />

      {error ? (
        <ThemedText style={styles.error}>{error}</ThemedText>
      ) : null}

      {createdBy ? (
        <View style={styles.meta}>
          <View style={styles.metaRow}>
            <ThemedText style={styles.metaLabel}>
              {t("entry.createdBy")}
            </ThemedText>
            <ThemedText type="defaultSemiBold">{createdBy}</ThemedText>
          </View>
          {createdAt ? (
            <View style={styles.metaRow}>
              <ThemedText style={styles.metaLabel}>
                {t("entry.createdAt")}
              </ThemedText>
              <ThemedText type="defaultSemiBold">
                {formatEntryDate(createdAt.slice(0, 10), language)}
              </ThemedText>
            </View>
          ) : null}
        </View>
      ) : null}

      <Button variant="outline" onPress={() => setStep("category")}>
        {t("entry.previousStep")}
      </Button>

      <Button onPress={handleSubmit}>{submitLabel}</Button>

      {onDelete ? (
        <Button
          variant="ghost"
          onPress={onDelete}
          textStyle={{ color: appleRed }}
        >
          {t("entry.delete")}
        </Button>
      ) : null}
    </View>
  );
  }
);

export default CarEntryForm;

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  stepLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "gray",
  },
  selectedCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
  },
  selectedEmojiBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedEmoji: {
    fontSize: 22,
  },
  selectedText: {
    flex: 1,
    gap: 2,
  },
  selectedDirection: {
    fontSize: 12,
    fontWeight: "600",
  },
  field: {
    gap: 6,
  },
  quickRow: {
    flexDirection: "row",
    gap: 8,
  },
  quickChip: {
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  quickText: {
    fontSize: 13,
    color: appleBlue,
    fontWeight: "600",
  },
  twoWeekRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  checkmark: {
    color: "white",
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 16,
  },
  twoWeekText: {
    flex: 1,
    gap: 2,
  },
  twoWeekHint: {
    fontSize: 12,
    color: "gray",
    lineHeight: 16,
  },
  error: {
    color: appleRed,
    fontSize: 14,
  },
  meta: {
    gap: 4,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metaLabel: {
    color: "gray",
    fontSize: 14,
  },
});
