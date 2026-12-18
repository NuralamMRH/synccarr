import React, { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View, useColorScheme } from "react-native";
import {
  appleBlue,
  appleRed,
  zincColors,
} from "@/constants/Colors";
import { DEFAULT_CAR_CATEGORY } from "@/constants/CarCategories";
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

export type CarEntryFormValues = {
  category: string;
  amount: number;
  date: string;
  note: string;
};

export default function CarEntryForm({
  initialCategory,
  initialAmount,
  initialDate,
  initialNote,
  submitLabel,
  onSubmit,
  onDelete,
  createdBy,
  createdAt,
}: {
  initialCategory?: string;
  initialAmount?: number | string;
  initialDate?: string;
  initialNote?: string;
  submitLabel: string;
  onSubmit: (values: CarEntryFormValues) => void;
  onDelete?: () => void;
  createdBy?: string;
  createdAt?: string;
}) {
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
  const [error, setError] = useState<string | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    if (initialCategory === undefined) return;
    setCategory(initialCategory);
    setAmount(initialAmount !== undefined ? String(initialAmount) : "");
    setDate(initialDate ?? todayISO());
    setNote(initialNote ?? "");
    initialized.current = true;
  }, [initialCategory, initialAmount, initialDate, initialNote]);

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
    });
  };

  const quickDateStyle = {
    backgroundColor: isDark ? zincColors[800] : zincColors[100],
  };

  return (
    <View style={styles.container}>
      <CategoryPicker value={category} onChange={setCategory} />

      <TextInput
        label={t("entry.amount")}
        placeholder={t("entry.amountPlaceholder")}
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
        autoFocus={initialCategory === undefined}
      />

      <View style={styles.field}>
        <ThemedText type="defaultSemiBold">{t("entry.date")}</ThemedText>
        <TextInput
          placeholder={t("entry.datePlaceholder")}
          value={date}
          onChangeText={setDate}
          autoCapitalize="none"
          containerStyle={{ marginBottom: 0 }}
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

const styles = StyleSheet.create({
  container: {
    gap: 16,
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
